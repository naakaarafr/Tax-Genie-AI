import asyncio
from typing import List, Dict, Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import desc

from backend.services.llm_base import call_llm
from backend.models.chat import ChatSession, ChatMessage
from backend.core.database import AsyncSessionLocal

# Configuration
WINDOW_SIZE = 12  # Max messages to keep in active memory context
THRESHOLD = 15     # Trigger summarization when total messages reach this count

async def summarize_history(session_id: str):
    """
    Compresses older messages from the database into a factual summary to keep LLM context clean.
    This runs asynchronously.
    """
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(ChatSession).where(ChatSession.id == session_id))
        session = result.scalars().first()
        
        if not session:
            return

        msg_result = await db.execute(
            select(ChatMessage)
            .where(ChatMessage.session_id == session_id)
            .order_by(ChatMessage.created_at)
        )
        messages = msg_result.scalars().all()

        if len(messages) < THRESHOLD:
            return

        # Compress all but the last 4 messages
        messages_to_compress = messages[:-4]
        
        dialogue = "\n".join([f"{m.role.upper()}: {m.content}" for m in messages_to_compress])
        
        summary_prompt = f"""
        ### TASK: UPDATE CONVERSATION SUMMARY
        Summarize the dialogue below into a high-density factual digest.
        
        ### PREVIOUS SUMMARY:
        {session.summary if session.summary else "None"}
        
        ### NEW DIALOGUE TO INCORPORATE:
        {dialogue}
        
        ### RULES:
        1. Focus ONLY on user financial data (salary, rent, deductions, business type).
        2. Note what the user has already been asked.
        3. Keep it under 100 words.
        4. NO conversational filler.
        
        Return ONLY the new consolidated summary.
        """
        
        try:
            new_summary = await call_llm([
                {"role": "system", "content": "You are a factual data extractor for tax profiles."},
                {"role": "user", "content": summary_prompt}
            ])
            
            if new_summary and "Error" not in new_summary:
                session.summary = new_summary.strip()
                
                # Delete compressed messages to save DB space and context
                for m in messages_to_compress:
                    await db.delete(m)
                    
                await db.commit()
                print(f"[Memory] Session {session_id} compressed successfully.")
        except Exception as e:
            print(f"[Memory] Summarization failed for {session_id}: {e}")

async def add_message(session_id: str, role: str, content: str, db: AsyncSession):
    """
    Add a message to the database and trigger summarization if threshold is hit.
    """
    new_msg = ChatMessage(session_id=session_id, role=role, content=content)
    db.add(new_msg)
    await db.commit()
    
    # Check if we need to summarize
    result = await db.execute(select(ChatMessage).where(ChatMessage.session_id == session_id))
    message_count = len(result.scalars().all())
    
    if message_count >= THRESHOLD:
        asyncio.create_task(summarize_history(session_id))

async def get_messages(session_id: str, db: AsyncSession) -> List[Dict[str, str]]:
    """
    Construct the context window for the LLM from the database.
    Returns: [System Summary] + [Recent Messages]
    """
    context = []
    
    # Get session summary
    result = await db.execute(select(ChatSession).where(ChatSession.id == session_id))
    session = result.scalars().first()
    
    if session and session.summary:
        context.append({
            "role": "system",
            "content": f"BACKGROUND CONTEXT (Already discussed):\n{session.summary}"
        })
        
    # Get recent messages
    msg_result = await db.execute(
        select(ChatMessage)
        .where(ChatMessage.session_id == session_id)
        .order_by(desc(ChatMessage.created_at))
        .limit(WINDOW_SIZE)
    )
    db_messages = msg_result.scalars().all()
    
    # Reverse to chronological order
    db_messages.reverse()
    
    for msg in db_messages:
        context.append({"role": msg.role, "content": msg.content})
        
    return context

# Note: get_profile and set_profile were removed as profile logic is now fully DB-backed in chat.py
