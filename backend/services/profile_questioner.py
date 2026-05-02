from typing import Dict, Any, Optional

class ProfileQuestioner:
    """
    Deterministic Question Engine for TaxGenie.
    Ensures a consistent user journey without relying on LLM decision-making.
    
    PRIORITY ORDER:
    1. Employment Type
    2. Income
    3. City
    4. Adaptive (HRA/Expenses)
    5. Deductions
    """

    @classmethod
    def get_next_question(cls, profile: Dict[str, Any]) -> str:
        """
        Analyze the current user profile and return exactly ONE next question.
        Returns a finalization message if all core data is present.
        """
        
        # 1. PRIORITY: Employment Type
        emp_type = profile.get("employment_type")
        if not emp_type:
            return "To help you accurately, could you tell me if you are salaried, a freelancer, or running a business?"

        # 2. PRIORITY: Income
        if not profile.get("gross_salary"):
            income_label = "Gross Annual Salary" if emp_type.lower() == "salaried" else "Annual Gross Receipts/Revenue"
            return f"Understood. What is your approximate {income_label} for this financial year (FY 2024-25)?"

        # 3. PRIORITY: City
        if profile.get("is_metro") is None:
            return "Do you live in a metro city (Delhi, Mumbai, Kolkata, or Chennai)? This affects your HRA tax exemption."

        # 4. ADAPTIVE: Employment-specific context
        if emp_type.lower() == "salaried":
            if not profile.get("basic_salary"):
                return "What is your annual Basic Salary? This is required to calculate the exact HRA exemption you're eligible for."
            
            if profile.get("hra_received") is None:
                return "Do you receive a House Rent Allowance (HRA) as part of your salary components?"
            
            # If they receive HRA, we must ask about rent paid
            if profile.get("hra_received", 0) > 0 and profile.get("rent_paid") is None:
                return "Since you receive HRA, how much total rent do you pay annually? (Enter 0 if you live in your own house)"

        elif emp_type.lower() in ["business", "freelancer", "professional"]:
            if profile.get("business_expenses") is None:
                return "Got it. Do you track your actual business expenses, or would you like to use the Presumptive Taxation Scheme (like Section 44ADA)?"

        # 5. PRIORITY: Standard Deductions (Universal)
        deductions = profile.get("deductions", {})
        
        if deductions.get("80C") is None:
            return "Have you made any investments under Section 80C (like PPF, ELSS, or LIC)? If so, what's the total amount?"
        
        if deductions.get("80D") is None:
            return "Do you pay any premiums for health insurance for yourself or your family (Section 80D)?"
        
        if deductions.get("24B") is None:
            return "One last thing—do you have a home loan where you're paying interest (Section 24b)?"

        # FINALIZATION
        return "I have all the core details needed! Would you like me to generate your tax comparison and saving recommendations now?"

    @classmethod
    def get_missing_fields(cls, profile: Dict[str, Any]) -> list:
        """Helper to identify what's still missing for backend processing."""
        # This can be used by the agent to see progress
        all_fields = ["employment_type", "gross_salary", "is_metro", "basic_salary", "deductions"]
        return [f for f in all_fields if profile.get(f) is None]
