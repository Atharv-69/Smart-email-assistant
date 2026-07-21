from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import Optional
from . import models, schemas
from datetime import datetime, timezone

def get_settings(db: Session) -> models.SettingsModel:
    settings = db.query(models.SettingsModel).filter(models.SettingsModel.id == 1).first()
    if not settings:
        settings = models.SettingsModel(
            id=1,
            selected_model="llama3.2:3b",
            temperature=0.7,
            max_tokens=2048,
            theme="dark",
            default_tone="professional"
        )
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings

def update_settings(db: Session, settings_update: schemas.SettingsUpdate) -> models.SettingsModel:
    settings = get_settings(db)
    for key, value in settings_update.model_dump().items():
        setattr(settings, key, value)
    db.commit()
    db.refresh(settings)
    return settings

def create_history_item(db: Session, item: schemas.HistoryItemBase) -> models.HistoryItem:
    db_item = models.HistoryItem(
        feature=item.feature,
        prompt_input=item.prompt_input,
        output_content=item.output_content,
        model_used=item.model_used,
        subject=item.subject,
        created_at=datetime.now(timezone.utc)
    )
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

def get_history(
    db: Session,
    search: Optional[str] = None,
    is_favorite: Optional[bool] = None,
    limit: int = 50,
    offset: int = 0
) -> list[models.HistoryItem]:
    query = db.query(models.HistoryItem)
    if is_favorite is not None:
        query = query.filter(models.HistoryItem.is_favorite == is_favorite)
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            or_(
                models.HistoryItem.output_content.like(search_filter),
                models.HistoryItem.subject.like(search_filter),
                models.HistoryItem.feature.like(search_filter)
            )
        )
    return query.order_by(models.HistoryItem.created_at.desc()).offset(offset).limit(limit).all()

def get_history_item(db: Session, item_id: int) -> Optional[models.HistoryItem]:
    return db.query(models.HistoryItem).filter(models.HistoryItem.id == item_id).first()

def update_history_item(
    db: Session, item_id: int, update: schemas.HistoryItemUpdate
) -> Optional[models.HistoryItem]:
    db_item = get_history_item(db, item_id)
    if db_item:
        if update.is_favorite is not None:
            db_item.is_favorite = update.is_favorite
        db.commit()
        db.refresh(db_item)
    return db_item

def delete_history_item(db: Session, item_id: int) -> bool:
    db_item = get_history_item(db, item_id)
    if db_item:
        db.delete(db_item)
        db.commit()
        return True
    return False
