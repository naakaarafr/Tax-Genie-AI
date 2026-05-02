import json
import asyncio
from typing import List, Dict, Any, Optional

from backend.services.llm_base import call_llm
from backend.services.tax_calculator import calculate_total_tax
from backend.services.recommendation_engine import generate_recommendations
from backend.services.rag_engine import retrieve_context
from backend.services.profile_questioner import ProfileQuestioner
from backend.services.memory import add_message, get_messages
from backend.core.prompts import TAX_GENIE_SYSTEM_PROMPT

async def extract_profile_data(user_input: str, current_profile: Dict[str, Any]) -> Dict[str, Any]:
    """
    Use LLM to extract structured tax profile data from natural language.
    Includes a deterministic fallback for core fields.
    """
    import re
    
    # 0. Deterministic Fallback
    fallback_updates = {}
    norm = user_input.lower()
    
    # Employment Type Fallback
    if "salaried" in norm or "salary" in norm: fallback_updates["employment_type"] = "salaried"
    elif "business" in norm: fallback_updates["employment_type"] = "business"
    elif "freelancer" in norm or "freelance" in norm: fallback_updates["employment_type"] = "freelancer"
    
    # Metro Status Fallback
    if "metro" in norm and "non" not in norm: fallback_updates["is_metro"] = True
    elif "non-metro" in norm or "non metro" in norm: fallback_updates["is_metro"] = False
        
    # Numeric Fallback (find the first number between 1 and 12 digits)
    numbers = re.findall(r'\b\d{1,12}\b', user_input.replace(",", ""))
    if numbers:
        val = float(numbers[0])
        if not current_profile.get("gross_salary"): fallback_updates["gross_salary"] = val
        elif not current_profile.get("basic_salary") and current_profile.get("employment_type") == "salaried": fallback_updates["basic_salary"] = val
        elif not current_profile.get("rent_paid") and (current_profile.get("hra_received") or 0) > 0: fallback_updates["rent_paid"] = val
        elif not current_profile.get("deductions", {}).get("80C"): fallback_updates["deductions"] = {"80C": val}
        elif not (current_profile.get("deductions", {}) or {}).get("80D"): fallback_updates["deductions"] = {**(current_profile.get("deductions") or {}), "80D": val}
        elif not (current_profile.get("deductions", {}) or {}).get("24B"): fallback_updates["deductions"] = {**(current_profile.get("deductions") or {}), "24B": val}

    # Boolean / Contextual Fallback
    if "yes" in norm or "yeah" in norm or "yup" in norm:
        if current_profile.get("is_metro") is None and current_profile.get("gross_salary"): fallback_updates["is_metro"] = True
        elif current_profile.get("hra_received") is None and current_profile.get("basic_salary"): fallback_updates["hra_received"] = 1.0
        elif current_profile.get("business_expenses") is None and current_profile.get("employment_type") in ["business", "freelancer"]: fallback_updates["business_expenses"] = False # Default to false (presumptive) if they say yes to the "scheme"
        elif not current_profile.get("deductions", {}).get("24B"): fallback_updates["deductions"] = {**current_profile.get("deductions", {}), "24B": 0} 

    if "no" in norm or "nope" in norm or "nah" in norm:
        if current_profile.get("is_metro") is None and current_profile.get("gross_salary"): fallback_updates["is_metro"] = False
        elif current_profile.get("hra_received") is None and current_profile.get("basic_salary"): fallback_updates["hra_received"] = 0.0
        elif current_profile.get("business_expenses") is None and current_profile.get("employment_type") in ["business", "freelancer"]: fallback_updates["business_expenses"] = True # No to "scheme" means they track actuals
        elif current_profile.get("deductions", {}).get("80C") is None: fallback_updates["deductions"] = {"80C": 0}
        elif current_profile.get("deductions", {}).get("80D") is None: fallback_updates["deductions"] = {**current_profile.get("deductions", {}), "80D": 0}
        elif current_profile.get("deductions", {}).get("24B") is None: fallback_updates["deductions"] = {**current_profile.get("deductions", {}), "24B": 0}

    # Keyword specific fallback for business expenses
    if "scheme" in norm or "presumptive" in norm or "ada" in norm:
        fallback_updates["business_expenses"] = False
    if "track" in norm or "actual" in norm or "expense" in norm:
        if "don't" in norm or "no" in norm: fallback_updates["business_expenses"] = False
        else: fallback_updates["business_expenses"] = True
    extraction_prompt = f"""
    ### TASK: EXTRACT TAX DATA
    Extract tax-related entities from the user's message. 
    Return ONLY a valid JSON object. Do not explain.
    
    ### CURRENT PROFILE: 
    {json.dumps(current_profile)}
    
    ### USER MESSAGE: 
    "{user_input}"
    
    ### FIELDS TO EXTRACT:
    - gross_salary (float)
    - employment_type (salaried, business, freelancer)
    - is_metro (boolean)
    - basic_salary (float)
    - hra_received (float)
    - rent_paid (float)
    - business_expenses (boolean - true if tracking actual expenses, false if using presumptive scheme)
    - deductions: {{ "80C": float, "80D": float, "24B": float }}

    ### RULES:
    - If a value is mentioned but uncertain, ignore it.
    - If a user says "I live in Delhi/Mumbai/Kolkata/Chennai", set is_metro to true.
    - Do not invent data.

    Example Output: {{ "gross_salary": 1200000, "employment_type": "salaried", "is_metro": true }}
    """
    
    try:
        response = await call_llm([{"role": "user", "content": extraction_prompt}])
        # Advanced cleanup for Ollama markdown issues
        clean_json = response.strip()
        if clean_json.startswith("```json"):
            clean_json = clean_json[7:]
        if clean_json.endswith("```"):
            clean_json = clean_json[:-3]
        clean_json = clean_json.strip()
        
        llm_updates = json.loads(clean_json)
        return {**llm_updates, **fallback_updates}
    except Exception as e:
        print(f"[Extraction Error] LLM parsing failed: {e}")
        if 'response' in locals() and response:
            print(f"[Extraction Error] Raw Response: {response}")
        return fallback_updates

async def process_agent_turn(user_input: str, profile: Dict[str, Any], history: List[Dict[str, str]]) -> Dict[str, Any]:
    """
    Integrated Agent Orchestrator.
    - Uses LLM for data extraction.
    - Uses DETERMINISTIC logic for questioning (saves tokens/time).
    - Uses LLM for final expert advice.
    """
    
    # 1. Update Profile (LLM Extraction)
    updates = await extract_profile_data(user_input, profile)
    if updates:
        profile.update(updates)
        # Handle nested deductions update
        if "deductions" in updates:
            if "deductions" not in profile: profile["deductions"] = {}
            profile["deductions"].update(updates["deductions"])

    # 2. Check Completeness (Deterministic Questioner)
    next_question = ProfileQuestioner.get_next_question(profile)
    
    # 3. IF incomplete: Ask Question (NO LLM for response generation)
    is_complete = "generate your tax comparison" in next_question.lower()
    
    if not is_complete:
        return {
            "response": next_question, 
            "profile": profile, 
            "complete": False
        }

    # 4. ELSE: Complete - Run Engines
    
    # Run deterministic calculations
    tax_results = calculate_total_tax(profile)
    recommendations = generate_recommendations(profile, tax_results)
    
    # Run RAG knowledge retrieval
    context_chunks = retrieve_context(user_input, top_k=2)
    context_str = "\n".join(context_chunks)

    # 5. LLM ROLE: Explain and Advise
    
    results_json = json.dumps(tax_results, indent=2)
    recs_json = json.dumps(recommendations, indent=2)
    
    final_prompt = f"""
    {TAX_GENIE_SYSTEM_PROMPT}
    
    ### THE PROFILE IS COMPLETE. 
    ### DETERMINISTIC TAX RESULTS:
    {results_json}
    
    ### OPTIMIZATION RECOMMENDATIONS:
    {recs_json}
    
    ### LEGAL CONTEXT (RAG):
    {context_str}
    
    ### INSTRUCTIONS:
    - Explain the tax results clearly.
    - Highlight why the recommended regime is better.
    - Summarize the top 2-3 recommendations.
    - Address any specific questions the user had in their last message.
    - DO NOT calculate anything. Use the results provided.
    """
    
    # history already includes the user's latest message
    messages = [{"role": "system", "content": final_prompt}] + history
    final_response = await call_llm(messages)

    return {
        "response": final_response,
        "profile": profile,
        "results": tax_results,
        "recommendations": recommendations,
        "complete": True
    }
