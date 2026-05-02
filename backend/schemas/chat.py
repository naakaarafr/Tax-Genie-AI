from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class MessageCreate(BaseModel):
    session_id: str
    message: str

class MessageOut(BaseModel):
    id: int
    session_id: str
    role: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}

class SessionCreate(BaseModel):
    title: Optional[str] = "New Chat"

class SessionOut(BaseModel):
    id: str
    user_id: int
    title: str
    created_at: datetime

    model_config = {"from_attributes": True}

class SessionWithMessagesOut(SessionOut):
    messages: List[MessageOut] = []
