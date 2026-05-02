from pydantic import BaseModel
from typing import Optional, Dict, Any

class ProfileBase(BaseModel):
    employment_type: Optional[str] = None
    gross_salary: Optional[float] = None
    basic_salary: Optional[float] = None
    is_metro: Optional[bool] = None
    rent_paid: Optional[float] = None
    hra_received: Optional[float] = None
    deductions: Optional[Dict[str, float]] = None

class ProfileCreate(ProfileBase):
    pass

class ProfileUpdate(ProfileBase):
    pass

class ProfileOut(ProfileBase):
    id: int
    user_id: int

    model_config = {"from_attributes": True}
