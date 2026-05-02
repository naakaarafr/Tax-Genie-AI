import asyncio
from sqlalchemy import text
from backend.core.database import engine

async def add_col():
    async with engine.begin() as conn:
        try:
            await conn.execute(text('ALTER TABLE chat_sessions ADD COLUMN summary TEXT'))
            print("Column 'summary' added successfully to 'chat_sessions'.")
        except Exception as e:
            print(f"Skipping column addition (likely already exists): {e}")

if __name__ == "__main__":
    asyncio.run(add_col())
