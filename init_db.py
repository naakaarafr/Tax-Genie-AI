import asyncio
from backend.core.database import engine, Base
from backend.models.user import User
from backend.models.profile import TaxProfile
from backend.models.chat import ChatSession, ChatMessage

async def init():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

if __name__ == "__main__":
    asyncio.run(init())
    print("Database initialized successfully.")
