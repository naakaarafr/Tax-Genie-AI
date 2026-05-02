import asyncio
import json
from backend.services.llm_agent import process_agent_turn

async def integration_test():
    session_id = "test_integration_001"
    profile = {}
    
    print("--- STEP 1: Starting conversation ---")
    user_input = "Hi, I am salaried and earn 15 LPA."
    print(f"User: {user_input}")
    
    result = await process_agent_turn(session_id, user_input, profile)
    print(f"Agent: {result['response']}")
    print(f"Current Profile: {result['profile']}")
    print("\n")
    
    print("--- STEP 2: Providing more info ---")
    user_input = "I live in Delhi and my basic is 6L."
    print(f"User: {user_input}")
    
    profile = result["profile"]
    result = await process_agent_turn(session_id, user_input, profile)
    print(f"Agent: {result['response']}")
    print(f"Current Profile: {result['profile']}")
    print("\n")

if __name__ == "__main__":
    asyncio.run(integration_test())
