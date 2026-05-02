from backend.services.profile_questioner import ProfileQuestioner

def test_questioner():
    profiles = [
        {}, # Empty
        {"gross_salary": 1200000}, # Income only
        {"gross_salary": 1200000, "employment_type": "salaried"}, # Income + Type
        {"gross_salary": 1200000, "employment_type": "salaried", "basic_salary": 500000, "hra_received": 200000, "rent_paid": 150000}, # Mostly done
    ]

    for i, p in enumerate(profiles):
        print(f"--- Scenario {i+1} ---")
        print(f"Profile: {p}")
        print(f"Next Question: {ProfileQuestioner.get_next_question(p)}\n")

if __name__ == "__main__":
    test_questioner()
