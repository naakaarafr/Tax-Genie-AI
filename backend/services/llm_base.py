import httpx
from typing import List, Dict

from backend.core.config import settings

# Configuration from Pydantic Settings
OLLAMA_URL = settings.OLLAMA_URL
PRIMARY_MODEL = settings.OLLAMA_MODEL
FALLBACK_MODEL = settings.OLLAMA_FALLBACK_MODEL
TIMEOUT = 60.0

async def _call_model(client: httpx.AsyncClient, model: str, messages: List[Dict[str, str]]) -> str:
    """Internal: call a specific model. Returns None on failure."""
    payload = {"model": model, "messages": messages, "stream": False}
    response = await client.post(OLLAMA_URL, json=payload)
    if response.status_code == 200:
        return response.json().get("message", {}).get("content", "")
    print(f"[LLM] Error from [{model}]: Status {response.status_code} | {response.text[:300]}")
    return None

async def call_llm(messages: List[Dict[str, str]]) -> str:
    """
    Call Ollama with automatic fallback.
    Tries PRIMARY_MODEL first, falls back to FALLBACK_MODEL on any error.
    """
    print(f"[LLM] Calling [{PRIMARY_MODEL}] with {len(messages)} messages...")
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            # Attempt 1: Primary model
            result = await _call_model(client, PRIMARY_MODEL, messages)
            if result is not None:
                print(f"[LLM] Response from [{PRIMARY_MODEL}] ({len(result)} chars)")
                return result

            # Attempt 2: Fallback model
            print(f"[LLM] Primary failed. Falling back to [{FALLBACK_MODEL}]...")
            result = await _call_model(client, FALLBACK_MODEL, messages)
            if result is not None:
                print(f"[LLM] Response from [{FALLBACK_MODEL}] ({len(result)} chars)")
                return result

            return "Error: Both primary and fallback models failed."

    except httpx.ConnectError:
        msg = f"Could not connect to Ollama at {OLLAMA_URL}. Run 'ollama serve' in a terminal."
        print(f"[LLM] {msg}")
        return f"LLM Connection Error: {msg}"
    except httpx.TimeoutException:
        msg = f"Ollama timed out after {TIMEOUT}s. Model may be too large for your hardware."
        print(f"[LLM] {msg}")
        return f"LLM Timeout Error: {msg}"
    except Exception as e:
        print(f"[LLM] Unexpected Error: {type(e).__name__}: {e}")
        return f"LLM Error: {str(e)}"
