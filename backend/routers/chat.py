from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import desc

from backend.services import memory
from backend.services.llm_agent import process_agent_turn
from backend.services.llm_base import call_llm
from backend.core.database import get_db
from backend.models.user import User
from backend.models.profile import TaxProfile
from backend.models.chat import ChatSession, ChatMessage
from backend.routers.auth import get_current_active_user, get_current_user_optional
from backend.schemas.chat import SessionOut, SessionCreate, MessageCreate, MessageOut

router = APIRouter()

@router.post("/session", response_model=SessionOut)
async def create_chat_session(
    session_data: SessionCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new chat session."""
    session = ChatSession(user_id=current_user.id, title=session_data.title)
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return session

@router.get("/sessions", response_model=List[SessionOut])
async def list_chat_sessions(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List all chat sessions for the current user."""
    result = await db.execute(
        select(ChatSession)
        .where(ChatSession.user_id == current_user.id)
        .order_by(desc(ChatSession.created_at))
    )
    return result.scalars().all()

@router.get("/session/{session_id}", response_model=List[MessageOut])
async def get_session_messages(
    session_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get all messages for a specific session."""
    # Verify ownership
    result = await db.execute(select(ChatSession).where(ChatSession.id == session_id, ChatSession.user_id == current_user.id))
    session = result.scalars().first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
        
    msg_result = await db.execute(
        select(ChatMessage)
        .where(ChatMessage.session_id == session_id)
        .order_by(ChatMessage.created_at)
    )
    return msg_result.scalars().all()

@router.patch("/session/{session_id}", response_model=SessionOut)
async def rename_chat_session(
    session_id: str,
    session_data: SessionCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Rename a specific chat session."""
    result = await db.execute(select(ChatSession).where(ChatSession.id == session_id, ChatSession.user_id == current_user.id))
    session = result.scalars().first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session.title = session_data.title
    await db.commit()
    await db.refresh(session)
    return session

@router.delete("/session/{session_id}")
async def delete_chat_session(
    session_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete a specific chat session."""
    result = await db.execute(select(ChatSession).where(ChatSession.id == session_id, ChatSession.user_id == current_user.id))
    session = result.scalars().first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    await db.delete(session)
    await db.commit()
    return {"status": "success", "message": "Session deleted"}

@router.post("/message")
async def send_message(
    request: MessageCreate,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    """
    Send a message to a session. 
    Persists to DB via the memory service.
    """
    session_id = request.session_id
    user_message = request.message
    
    db_session = None
    
    if current_user:
        # Verify session
        result = await db.execute(select(ChatSession).where(ChatSession.id == session_id, ChatSession.user_id == current_user.id))
        db_session = result.scalars().first()
        if not db_session:
            raise HTTPException(status_code=404, detail="Session not found")
            
        # Get message count to determine if we need to generate a title
        count_result = await db.execute(select(ChatMessage).where(ChatMessage.session_id == session_id))
        message_count = len(count_result.scalars().all())
        
        # Auto-generate title if this is the first message
        if message_count == 0:
            try:
                title_prompt = f"Generate a short (max 4 words) descriptive title for a tax consultation starting with: '{user_message}'. Return ONLY the title, no quotes."
                title = await call_llm([{"role": "user", "content": title_prompt}])
                if title:
                    db_session.title = title.strip()
            except Exception as e:
                print(f"Failed to generate title: {e}")
                
        # Save user message via memory service
        await memory.add_message(session_id, "user", user_message, db)
    else:
        # Unauthenticated users not supported for history yet, but we'll keep the signature
        raise HTTPException(status_code=401, detail="Authentication required for chat history")

    # Get context history from memory service (database-backed)
    chat_history = await memory.get_messages(session_id, db)

    # Get profile from DB
    current_profile = {}
    p_result = await db.execute(select(TaxProfile).where(TaxProfile.user_id == current_user.id))
    db_profile = p_result.scalars().first()
    if db_profile:
        current_profile = {
            "employment_type": db_profile.employment_type,
            "gross_salary": db_profile.gross_salary,
            "basic_salary": db_profile.basic_salary,
            "is_metro": db_profile.is_metro,
            "rent_paid": db_profile.rent_paid,
            "hra_received": db_profile.hra_received,
            "deductions": db_profile.deductions or {}
        }

    try:
        # Call the orchestrator
        agent_result = await process_agent_turn(user_message, current_profile, chat_history)
        
        updated_profile = agent_result["profile"]
        response_text = agent_result["response"]
        
        # Save AI response via memory service
        await memory.add_message(session_id, "assistant", response_text, db)
        
        # Sync Profile to DB
        if not db_profile:
            db_profile = TaxProfile(user_id=current_user.id, **updated_profile)
            db.add(db_profile)
        else:
            for key, value in updated_profile.items():
                if hasattr(db_profile, key) and key != "id" and key != "user_id":
                    setattr(db_profile, key, value)
        
        await db.commit()

        return {
            "response": response_text,
            "profile": updated_profile,
            "complete": agent_result.get("complete", False),
            "tax_results": agent_result.get("results"),
            "recommendations": agent_result.get("recommendations"),
            "session_title": db_session.title if db_session else None
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Agent Error: {str(e)}")
