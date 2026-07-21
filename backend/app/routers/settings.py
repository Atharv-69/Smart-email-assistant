from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any
from ..database import get_db
from .. import crud, schemas
from ..services.ollama import OllamaService

router = APIRouter(prefix="/api/settings", tags=["settings"])

@router.get("", response_model=Dict[str, Any])
def read_settings(db: Session = Depends(get_db)):
    db_settings = crud.get_settings(db)
    # Fetch models running in local Ollama
    downloaded = []
    try:
        import asyncio
        # We can call the helper. Since read_settings is sync, we run the async method.
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        downloaded = loop.run_until_complete(OllamaService.get_downloaded_models())
        loop.close()
    except Exception:
        pass
        
    available_models = [
        {"id": "llama3.2:3b", "name": "Llama 3.2 (3B)", "downloaded": any("llama3.2:3b" in m or "llama3.2" in m for m in downloaded)},
        {"id": "qwen2.5:3b", "name": "Qwen 2.5 (3B)", "downloaded": any("qwen2.5:3b" in m or "qwen2.5" in m for m in downloaded)},
        {"id": "phi3:mini", "name": "Phi 3 Mini", "downloaded": any("phi3:mini" in m or "phi3" in m for m in downloaded)}
    ]
    
    return {
        "settings": schemas.SettingsResponse.model_validate(db_settings),
        "available_models": available_models,
        "ollama_connected": len(downloaded) > 0 or any(m.get("downloaded") for m in available_models)
    }

@router.put("", response_model=schemas.SettingsResponse)
def update_settings(settings_update: schemas.SettingsUpdate, db: Session = Depends(get_db)):
    return crud.update_settings(db, settings_update)
