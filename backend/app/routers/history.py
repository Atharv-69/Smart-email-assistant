from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from .. import crud, schemas

router = APIRouter(prefix="/api/history", tags=["history"])

@router.get("", response_model=List[schemas.HistoryItemResponse])
def read_history(
    search: Optional[str] = None,
    is_favorite: Optional[bool] = None,
    limit: int = 50,
    offset: int = 0,
    db: Session = Depends(get_db)
):
    return crud.get_history(db, search=search, is_favorite=is_favorite, limit=limit, offset=offset)

@router.put("/{item_id}", response_model=schemas.HistoryItemResponse)
def update_history_item(
    item_id: int,
    item_update: schemas.HistoryItemUpdate,
    db: Session = Depends(get_db)
):
    db_item = crud.update_history_item(db, item_id, item_update)
    if not db_item:
        raise HTTPException(status_code=404, detail="History item not found")
    return db_item

@router.delete("/{item_id}")
def delete_history_item(item_id: int, db: Session = Depends(get_db)):
    success = crud.delete_history_item(db, item_id)
    if not success:
        raise HTTPException(status_code=404, detail="History item not found")
    return {"status": "success", "message": "History item deleted"}
