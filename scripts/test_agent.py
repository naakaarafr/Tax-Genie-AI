import asyncio
import uuid
import json
from backend.services.llm_agent import process_agent_turn

async def run_cli_bot():
    print("========================================")
    print("      TaxGenie India - CLI Tester       ")
    print("========================================\n")
    
    session_id = str(uuid.uuid4())
    profile = {
        "deductions": {}
    }
    
    print(f"Session started: {session_id}")
    print("Type 'exit' or 'quit' to stop.\n")

    while True:
        try:
            user_input = input("You: ")
            if user_input.lower() in ['exit', 'quit']:
                break
            
            print("\nGenie is thinking...")
            
            result = await process_agent_turn(session_id, user_input, profile)
            
            # Update local profile with the one returned by the agent
            profile = result["profile"]
            
            print("\n----------------------------------------")
            print(f"TaxGenie: {result['response']}")
            print("----------------------------------------\n")
            
            if result.get("complete"):
                print("!!! Tax Calculation Complete !!!")
                print(f"Recommended Regime: {result['results']['recommended_regime']}")
                print(f"Potential Savings: Rs. {result['results']['savings']}")
                print("\n[Current Profile Data]:")
                print(json.dumps(profile, indent=2))
                print("\nWould you like to ask something else or update any details?")

        except KeyboardInterrupt:
            break
        except Exception as e:
            print(f"\nError: {e}")

if __name__ == "__main__":
    try:
        asyncio.run(run_cli_bot())
    except EOFError:
        pass
