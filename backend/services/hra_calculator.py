def calculate_hra_exemption(
    basic_salary: float,
    hra_received: float,
    rent_paid: float,
    is_metro: bool = False
) -> float:
    """
    Calculate HRA Exemption based on Indian Income Tax rules.
    Min of:
    1. Actual HRA received
    2. Rent paid - 10% of basic salary
    3. 50% of basic salary (metro) or 40% (non-metro)
    """
    if basic_salary <= 0:
        return 0.0

    option1 = hra_received
    option2 = max(0, rent_paid - (0.1 * basic_salary))
    percentage = 0.5 if is_metro else 0.4
    option3 = percentage * basic_salary

    return min(option1, option2, option3)
