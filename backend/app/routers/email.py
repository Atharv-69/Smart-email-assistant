from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import json
import io
from typing import List, Dict, Any, Optional

from ..database import get_db
from .. import crud, schemas
from ..services.ollama import OllamaService
from ..services.prompt_builder import PromptBuilder
from ..services.metrics import EmailMetricsService
from ..services.exporter import DocumentExporter
from ..services.templates_config import TEMPLATES

router = APIRouter(prefix="/api/email", tags=["email"])

@router.post("/generate", response_model=schemas.EmailOutputResponse)
async def generate_email(request: schemas.EmailGenerateRequest, db: Session = Depends(get_db)):
    settings = crud.get_settings(db)
    system_prompt, user_prompt = PromptBuilder.get_email_generator_prompts(
        purpose=request.purpose,
        recipient=request.recipient,
        context=request.context,
        tone=request.tone,
        length=request.length
    )
    
    raw_response = await OllamaService.generate_chat(
        prompt=user_prompt,
        system_prompt=system_prompt,
        model=settings.selected_model,
        temperature=settings.temperature,
        max_tokens=settings.max_tokens
    )
    
    parsed = PromptBuilder.parse_subject_and_body(raw_response)
    
    # Save to history
    history_data = schemas.HistoryItemBase(
        feature="generator",
        prompt_input=json.dumps(request.model_dump()),
        output_content=parsed["content"],
        model_used=settings.selected_model,
        subject=parsed["subject"]
    )
    crud.create_history_item(db, history_data)
    
    return parsed

@router.post("/reply", response_model=schemas.EmailOutputResponse)
async def reply_email(request: schemas.EmailReplyRequest, db: Session = Depends(get_db)):
    settings = crud.get_settings(db)
    system_prompt, user_prompt = PromptBuilder.get_email_reply_prompts(
        original_email=request.original_email,
        response_context=request.response_context,
        tone=request.tone,
        length=request.length
    )
    
    raw_response = await OllamaService.generate_chat(
        prompt=user_prompt,
        system_prompt=system_prompt,
        model=settings.selected_model,
        temperature=settings.temperature,
        max_tokens=settings.max_tokens
    )
    
    parsed = PromptBuilder.parse_subject_and_body(raw_response)
    
    # Save to history
    history_data = schemas.HistoryItemBase(
        feature="reply",
        prompt_input=json.dumps(request.model_dump()),
        output_content=parsed["content"],
        model_used=settings.selected_model,
        subject=parsed["subject"]
    )
    crud.create_history_item(db, history_data)
    
    return parsed

@router.post("/rewrite", response_model=schemas.EmailOutputResponse)
async def rewrite_email(request: schemas.EmailRewriteRequest, db: Session = Depends(get_db)):
    settings = crud.get_settings(db)
    system_prompt, user_prompt = PromptBuilder.get_email_rewriter_prompts(
        email_content=request.email_content,
        style=request.style
    )
    
    raw_response = await OllamaService.generate_chat(
        prompt=user_prompt,
        system_prompt=system_prompt,
        model=settings.selected_model,
        temperature=settings.temperature,
        max_tokens=settings.max_tokens
    )
    
    parsed = PromptBuilder.parse_subject_and_body(raw_response)
    
    # Save to history
    history_data = schemas.HistoryItemBase(
        feature="rewriter",
        prompt_input=json.dumps(request.model_dump()),
        output_content=parsed["content"],
        model_used=settings.selected_model,
        subject=parsed["subject"]
    )
    crud.create_history_item(db, history_data)
    
    return parsed

@router.post("/grammar", response_model=schemas.EmailOutputResponse)
async def check_grammar(request: schemas.GrammarCheckRequest, db: Session = Depends(get_db)):
    settings = crud.get_settings(db)
    system_prompt, user_prompt = PromptBuilder.get_grammar_checker_prompts(
        email_content=request.email_content
    )
    
    raw_response = await OllamaService.generate_chat(
        prompt=user_prompt,
        system_prompt=system_prompt,
        model=settings.selected_model,
        temperature=settings.temperature,
        max_tokens=settings.max_tokens
    )
    
    parsed = PromptBuilder.parse_subject_and_body(raw_response)
    
    # Save to history
    history_data = schemas.HistoryItemBase(
        feature="grammar",
        prompt_input=json.dumps(request.model_dump()),
        output_content=parsed["content"],
        model_used=settings.selected_model,
        subject=parsed["subject"]
    )
    crud.create_history_item(db, history_data)
    
    return parsed

@router.post("/tone", response_model=schemas.EmailOutputResponse)
async def convert_tone(request: schemas.ToneConvertRequest, db: Session = Depends(get_db)):
    settings = crud.get_settings(db)
    system_prompt, user_prompt = PromptBuilder.get_tone_converter_prompts(
        email_content=request.email_content,
        tone=request.tone
    )
    
    raw_response = await OllamaService.generate_chat(
        prompt=user_prompt,
        system_prompt=system_prompt,
        model=settings.selected_model,
        temperature=settings.temperature,
        max_tokens=settings.max_tokens
    )
    
    parsed = PromptBuilder.parse_subject_and_body(raw_response)
    
    # Save to history
    history_data = schemas.HistoryItemBase(
        feature="tone",
        prompt_input=json.dumps(request.model_dump()),
        output_content=parsed["content"],
        model_used=settings.selected_model,
        subject=parsed["subject"]
    )
    crud.create_history_item(db, history_data)
    
    return parsed

@router.post("/summarize", response_model=schemas.SummarizeResponse)
async def summarize_email(request: schemas.EmailSummarizeRequest, db: Session = Depends(get_db)):
    settings = crud.get_settings(db)
    system_prompt, user_prompt = PromptBuilder.get_email_summarizer_prompts(
        email_content=request.email_content
    )
    
    raw_response = await OllamaService.generate_chat(
        prompt=user_prompt,
        system_prompt=system_prompt,
        model=settings.selected_model,
        temperature=settings.temperature,
        max_tokens=settings.max_tokens
    )
    
    parsed = PromptBuilder.parse_summary(raw_response)
    
    # Save to history
    history_data = schemas.HistoryItemBase(
        feature="summarizer",
        prompt_input=json.dumps(request.model_dump()),
        output_content=raw_response,
        model_used=settings.selected_model,
        subject="Summary of Email"
    )
    crud.create_history_item(db, history_data)
    
    return parsed

@router.post("/subject-lines", response_model=schemas.SubjectLinesResponse)
async def generate_subject_lines(request: schemas.SubjectLineRequest, db: Session = Depends(get_db)):
    settings = crud.get_settings(db)
    system_prompt, user_prompt = PromptBuilder.get_subject_line_prompts(
        email_content=request.email_content
    )
    
    raw_response = await OllamaService.generate_chat(
        prompt=user_prompt,
        system_prompt=system_prompt,
        model=settings.selected_model,
        temperature=settings.temperature,
        max_tokens=settings.max_tokens
    )
    
    parsed_list = PromptBuilder.parse_subject_lines(raw_response)
    
    # Save to history
    history_data = schemas.HistoryItemBase(
        feature="subject_lines",
        prompt_input=json.dumps(request.model_dump()),
        output_content=raw_response,
        model_used=settings.selected_model,
        subject="Subject Line Suggestions"
    )
    crud.create_history_item(db, history_data)
    
    return {"suggestions": parsed_list}

@router.post("/follow-up", response_model=schemas.EmailOutputResponse)
async def generate_follow_up(request: schemas.FollowUpRequest, db: Session = Depends(get_db)):
    settings = crud.get_settings(db)
    system_prompt, user_prompt = PromptBuilder.get_follow_up_prompts(
        follow_up_type=request.follow_up_type,
        context=request.context,
        recipient=request.recipient,
        sender=request.sender
    )
    
    raw_response = await OllamaService.generate_chat(
        prompt=user_prompt,
        system_prompt=system_prompt,
        model=settings.selected_model,
        temperature=settings.temperature,
        max_tokens=settings.max_tokens
    )
    
    parsed = PromptBuilder.parse_subject_and_body(raw_response)
    
    # Save to history
    history_data = schemas.HistoryItemBase(
        feature="follow_up",
        prompt_input=json.dumps(request.model_dump()),
        output_content=parsed["content"],
        model_used=settings.selected_model,
        subject=parsed["subject"]
    )
    crud.create_history_item(db, history_data)
    
    return parsed

@router.post("/translate", response_model=schemas.EmailOutputResponse)
async def translate_email(request: schemas.TranslationRequest, db: Session = Depends(get_db)):
    settings = crud.get_settings(db)
    system_prompt, user_prompt = PromptBuilder.get_translation_prompts(
        email_content=request.email_content,
        target_language=request.target_language
    )
    
    raw_response = await OllamaService.generate_chat(
        prompt=user_prompt,
        system_prompt=system_prompt,
        model=settings.selected_model,
        temperature=settings.temperature,
        max_tokens=settings.max_tokens
    )
    
    parsed = PromptBuilder.parse_subject_and_body(raw_response)
    
    # Save to history
    history_data = schemas.HistoryItemBase(
        feature="translator",
        prompt_input=json.dumps(request.model_dump()),
        output_content=parsed["content"],
        model_used=settings.selected_model,
        subject=parsed["subject"]
    )
    crud.create_history_item(db, history_data)
    
    return parsed

@router.post("/analyze", response_model=schemas.AnalysisResponse)
def analyze_email(request: schemas.AnalysisRequest):
    return EmailMetricsService.analyze_email(request.email_content)

@router.get("/templates")
def get_templates():
    return TEMPLATES

@router.post("/export")
def export_document(request: schemas.ExportRequest):
    fmt = request.export_format.lower()
    content = request.email_content
    subject = request.subject or "email"
    
    if fmt == "txt":
        file_bytes = DocumentExporter.export_txt(content, subject)
        media_type = "text/plain"
        filename = f"{subject.replace(' ', '_')}.txt"
    elif fmt == "docx":
        file_bytes = DocumentExporter.export_docx(content, subject)
        media_type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        filename = f"{subject.replace(' ', '_')}.docx"
    elif fmt == "pdf":
        file_bytes = DocumentExporter.export_pdf(content, subject)
        media_type = "application/pdf"
        filename = f"{subject.replace(' ', '_')}.pdf"
    else:
        raise HTTPException(status_code=400, detail="Invalid export format. Must be txt, pdf, or docx.")
        
    return StreamingResponse(
        io.BytesIO(file_bytes),
        media_type=media_type,
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
