from sqlalchemy import Column, Integer, String, Float, Boolean, JSON, ForeignKey
from sqlalchemy.orm import relationship
from backend.core.database import Base

class TaxProfile(Base):
    __tablename__ = "tax_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, index=True, nullable=False)
    
    employment_type = Column(String, nullable=True)
    gross_salary = Column(Float, nullable=True)
    basic_salary = Column(Float, nullable=True)
    is_metro = Column(Boolean, nullable=True)
    rent_paid = Column(Float, nullable=True)
    hra_received = Column(Float, nullable=True)
    
    # Store dynamic deductions as JSON, e.g. {"80C": 150000, "80D": 25000}
    deductions = Column(JSON, nullable=True, default=dict)
    
    # Relationship back to User
    user = relationship("User", back_populates="profile")
