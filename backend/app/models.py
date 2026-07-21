from sqlalchemy import Column, Integer, String, Float, Boolean, Text, DateTime
from datetime import datetime, timezone
from .database import Base

class SettingsModel(Base):
    __tablename__ = "settings"

    id = Column(Integer, primary_key=True, index=True, default=1)
    selected_model = Column(String, default="llama3.2:3b")
    temperature = Column(Float, default=0.7)
    max_tokens = Column(Integer, default=2048)
    theme = Column(String, default="dark")
    default_tone = Column(String, default="professional")

class HistoryItem(Base):
    __tablename__ = "history"

    id = Column(Integer, primary_key=True, index=True)
    feature = Column(String, index=True)  # e.g., generator, reply, rewrite, etc.
    prompt_input = Column(Text)           # JSON representation of inputs
    output_content = Column(Text)         # The generated email content
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    is_favorite = Column(Boolean, default=False)
    model_used = Column(String)
    subject = Column(String, nullable=True) # Optional cached subject
