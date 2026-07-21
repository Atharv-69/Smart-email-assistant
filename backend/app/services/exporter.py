import io
from docx import Document
from docx.shared import Pt, Inches
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT

class DocumentExporter:
    @staticmethod
    def export_txt(content: str, subject: str = "") -> bytes:
        output = io.StringIO()
        if subject:
            output.write(f"Subject: {subject}\n")
            output.write("=" * 40 + "\n\n")
        output.write(content)
        return output.getvalue().encode("utf-8")

    @staticmethod
    def export_docx(content: str, subject: str = "") -> bytes:
        doc = Document()
        
        # Style setup
        style = doc.styles['Normal']
        font = style.font
        font.name = 'Arial'
        font.size = Pt(11)
        
        if subject:
            title_p = doc.add_paragraph()
            title_run = title_p.add_run(subject)
            title_run.bold = True
            title_run.font.size = Pt(16)
            doc.add_paragraph("=" * 30)
            
        paragraphs = content.split('\n')
        for p in paragraphs:
            p_text = p.strip()
            if p_text:
                doc.add_paragraph(p_text)
            else:
                # empty line translates to spacer in word
                doc.add_paragraph()
                
        file_stream = io.BytesIO()
        doc.save(file_stream)
        file_stream.seek(0)
        return file_stream.getvalue()

    @staticmethod
    def export_pdf(content: str, subject: str = "") -> bytes:
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            rightMargin=54,
            leftMargin=54,
            topMargin=54,
            bottomMargin=54
        )
        
        styles = getSampleStyleSheet()
        
        # Custom styles to look elegant
        title_style = ParagraphStyle(
            'PDFTitle',
            parent=styles['Heading1'],
            fontName='Helvetica-Bold',
            fontSize=16,
            leading=20,
            textColor='#1e293b', # Slate 800
            spaceAfter=15,
            alignment=TA_LEFT
        )
        
        body_style = ParagraphStyle(
            'PDFBody',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=11,
            leading=16,
            textColor='#334155', # Slate 700
            spaceAfter=8
        )
        
        story = []
        
        if subject:
            story.append(Paragraph(subject, title_style))
            story.append(Spacer(1, 10))
            
        paragraphs = content.split('\n')
        for p in paragraphs:
            p_text = p.strip()
            # Escape HTML characters for ReportLab Paragraph compatibility
            p_text = p_text.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
            if p_text:
                story.append(Paragraph(p_text, body_style))
            else:
                story.append(Spacer(1, 8))
                
        doc.build(story)
        buffer.seek(0)
        return buffer.getvalue()
