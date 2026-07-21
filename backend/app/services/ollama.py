import httpx
from fastapi import HTTPException
from ..config import settings
import logging

logger = logging.getLogger(__name__)

class OllamaService:
    @staticmethod
    async def generate_chat(
        prompt: str,
        system_prompt: str,
        model: str = "llama3.2:3b",
        temperature: float = 0.7,
        max_tokens: int = 2048
    ) -> str:
        url = f"{settings.OLLAMA_BASE_URL}/api/chat"
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            "options": {
                "temperature": temperature,
                "num_predict": max_tokens
            },
            "stream": False
        }
        
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(url, json=payload)
                
                if response.status_code == 404:
                    # Model might not be downloaded yet
                    raise HTTPException(
                        status_code=404,
                        detail=f"Model '{model}' not found in your Ollama installation. Please pull the model using 'ollama pull {model}' in your terminal."
                    )
                
                response.raise_for_status()
                result = response.json()
                return result["message"]["content"].strip()
                
        except httpx.ConnectError:
            raise HTTPException(
                status_code=503,
                detail=f"Unable to connect to Ollama at {settings.OLLAMA_BASE_URL}. Please ensure Ollama is installed and running locally on your computer."
            )
        except httpx.HTTPStatusError as e:
            logger.error(f"Ollama HTTP error: {e}")
            raise HTTPException(
                status_code=e.response.status_code,
                detail=f"Ollama returned an error: {e.response.text}"
            )
        except Exception as e:
            logger.error(f"Unexpected Ollama service error: {e}")
            raise HTTPException(
                status_code=500,
                detail=f"An unexpected error occurred while communicating with Ollama: {str(e)}"
            )

    @staticmethod
    async def get_downloaded_models() -> list[str]:
        url = f"{settings.OLLAMA_BASE_URL}/api/tags"
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(url)
                response.raise_for_status()
                data = response.json()
                return [m["name"] for m in data.get("models", [])]
        except Exception as e:
            logger.error(f"Failed to fetch models from Ollama: {e}")
            # Return empty list if Ollama is not running, so settings can degrade gracefully
            return []
