from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from backend.core.database import get_db
from backend.models.user import User
from backend.models.profile import TaxProfile
from backend.schemas.profile import ProfileOut, ProfileUpdate
from backend.routers.auth import get_current_active_user

router = APIRouter()

@router.get("/", response_model=dict)
async def get_profile(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve the authenticated user's tax profile."""
    result = await db.execute(select(TaxProfile).where(TaxProfile.user_id == current_user.id))
    profile = result.scalars().first()
    
    if not profile:
        return {"profile": {}}
        
    return {
        "profile": {
            "employment_type": profile.employment_type,
            "gross_salary": profile.gross_salary,
            "basic_salary": profile.basic_salary,
            "is_metro": profile.is_metro,
            "rent_paid": profile.rent_paid,
            "hra_received": profile.hra_received,
            "deductions": profile.deductions or {}
        }
    }

@router.post("/")
async def update_profile(
    update_data: ProfileUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create or update the authenticated user's tax profile."""
    result = await db.execute(select(TaxProfile).where(TaxProfile.user_id == current_user.id))
    profile = result.scalars().first()
    
    update_dict = update_data.model_dump(exclude_unset=True)
    
    if not profile:
        profile = TaxProfile(user_id=current_user.id, **update_dict)
        db.add(profile)
    else:
        for key, value in update_dict.items():
            setattr(profile, key, value)
            
    await db.commit()
    await db.refresh(profile)
    
    return {
        "status": "success", 
        "profile": {
            "employment_type": profile.employment_type,
            "gross_salary": profile.gross_salary,
            "basic_salary": profile.basic_salary,
            "is_metro": profile.is_metro,
            "rent_paid": profile.rent_paid,
            "hra_received": profile.hra_received,
            "deductions": profile.deductions or {}
        }
    }
