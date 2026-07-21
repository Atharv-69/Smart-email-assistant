from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# Settings Schemas
class SettingsBase(BaseModel):
    selected_model: str = Field(default="llama3.2:3b")
    temperature: float = Field(default=0.7, ge=0.0, le=2.0)
    max_tokens: int = Field(default=2048, ge=64, le=8192)
    theme: str = Field(default="dark")
    default_tone: str = Field(default="professional")

class SettingsUpdate(SettingsBase):
    pass

class SettingsResponse(SettingsBase):
    id: int

    class Config:
        from_attributes = True

# History Schemas
class HistoryItemBase(BaseModel):
    feature: str
    prompt_input: str
    output_content: str
    model_used: str
    subject: Optional[str] = None

class HistoryItemResponse(HistoryItemBase):
    id: int
    created_at: datetime
    is_favorite: bool

    class Config:
        from_attributes = True

class HistoryItemUpdate(BaseModel):
    is_favorite: Optional[bool] = None

# Feature Request Schemas
class EmailGenerateRequest(BaseModel):
    purpose: str
    recipient: str
    context: str
    tone: str
    length: str  # Short, Medium, Long

class EmailReplyRequest(BaseModel):
    original_email: str
    response_context: str
    tone: str
    length: str

class EmailRewriteRequest(BaseModel):
    email_content: str
    style: str  # Professional, Friendly, Executive, Polite, Persuasive, Concise

class GrammarCheckRequest(BaseModel):
    email_content: str

class ToneConvertRequest(BaseModel):
    email_content: str
    tone: str  # Formal, Friendly, Confident, Apologetic, Professional, Executive

class EmailSummarizeRequest(BaseModel):
    email_content: str

class SubjectLineRequest(BaseModel):
    email_content: str

class FollowUpRequest(BaseModel):
    follow_up_type: str  # Interview, Internship, Client, Sales, Reminder, Thank-you
    context: str
    recipient: str
    sender: str

class TranslationRequest(BaseModel):
    email_content: str
    target_language: str

class AnalysisRequest(BaseModel):
    email_content: str

class ExportRequest(BaseModel):
    email_content: str
    subject: Optional[str] = "email"
    export_format: str  # txt, pdf, docx

# Feature Response Schemas
class EmailOutputResponse(BaseModel):
    subject: str
    content: str

class SummarizeResponse(BaseModel):
    summary: str
    key_points: List[str]
    action_items: List[str]
    deadlines: List[str]

class SubjectLineSuggestion(BaseModel):
    subject: str
    effectiveness: int  # 1 to 100
    reason: str

class SubjectLinesResponse(BaseModel):
    suggestions: List[SubjectLineSuggestion]

class AnalysisResponse(BaseModel):
    readability_score: int  # 0 to 100
    readability_label: str
    estimated_reading_time: str  # e.g. "1m 30s"
    character_count: int
    word_count: int
    spam_words_detected: List[str]
    spam_score: int  # 0 to 100
    suggestions: List[str]
