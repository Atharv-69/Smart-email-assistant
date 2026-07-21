import re
from typing import Dict, Any

class PromptBuilder:
    @staticmethod
    def get_email_generator_prompts(purpose: str, recipient: str, context: str, tone: str, length: str) -> tuple[str, str]:
        system_prompt = (
            "You are an expert executive assistant and professional copywriter.\n"
            "Your task is to write a high-quality email based on the user's instructions.\n"
            "You MUST format your output exactly as follows with no conversational filler or preambles:\n"
            "[SUBJECT]Subject line goes here[/SUBJECT]\n"
            "[BODY]\n"
            "Dear [Name],\n\n"
            "Email body content goes here.\n\n"
            "Best regards,\n"
            "[Sender]\n"
            "[/BODY]\n"
            "Do not include any words outside the tags. Do not write 'Here is your email' or anything similar."
        )
        
        user_prompt = (
            f"Write an email with the following details:\n"
            f"- Purpose: {purpose}\n"
            f"- Recipient: {recipient}\n"
            f"- Context/Key details: {context}\n"
            f"- Tone: {tone}\n"
            f"- Length: {length}\n"
        )
        return system_prompt, user_prompt

    @staticmethod
    def get_email_reply_prompts(original_email: str, response_context: str, tone: str, length: str) -> tuple[str, str]:
        system_prompt = (
            "You are an expert executive assistant. Your task is to write a reply to an email based on the original email and the user's response context.\n"
            "You MUST format your output exactly as follows with no conversational filler:\n"
            "[SUBJECT]Re: Subject line goes here[/SUBJECT]\n"
            "[BODY]\n"
            "Reply body content goes here.\n"
            "[/BODY]\n"
            "Do not write any introductory or concluding pleasantries outside the tags."
        )
        
        user_prompt = (
            f"Original Email:\n\"\"\"\n{original_email}\n\"\"\"\n\n"
            f"Response Context/Points to cover:\n{response_context}\n\n"
            f"Desired Tone: {tone}\n"
            f"Length: {length}\n"
            f"Please generate the reply."
        )
        return system_prompt, user_prompt

    @staticmethod
    def get_email_rewriter_prompts(email_content: str, style: str) -> tuple[str, str]:
        system_prompt = (
            f"You are an expert copywriter. Your task is to rewrite the provided email in a {style} style.\n"
            "Keep the original core message and details intact, but adjust the phrasing, tone, and formatting to suit a {style} style.\n"
            "You MUST format your output with tags. If the original email has a subject, include it inside [SUBJECT]...[/SUBJECT].\n"
            "Include the email body inside [BODY]...[/BODY].\n"
            "Output ONLY the tags and content. No preambles."
        )
        
        user_prompt = (
            f"Rewrite this email in a {style} style:\n\n"
            f"\"\"\"\n{email_content}\n\"\"\""
        )
        return system_prompt, user_prompt

    @staticmethod
    def get_grammar_checker_prompts(email_content: str) -> tuple[str, str]:
        system_prompt = (
            "You are a professional editor. Correct grammar, spelling, punctuation, and style errors in the provided email text.\n"
            "Improve readability while maintaining the original tone and details.\n"
            "You MUST format your output with tags. Keep the subject line (if present) in [SUBJECT]...[/SUBJECT] and the corrected body in [BODY]...[/BODY].\n"
            "If no subject is provided, omit [SUBJECT] tags and only use [BODY]...[/BODY].\n"
            "Do not write any introductory or concluding comments."
        )
        
        user_prompt = (
            f"Correct and improve this email:\n\n"
            f"\"\"\"\n{email_content}\n\"\"\""
        )
        return system_prompt, user_prompt

    @staticmethod
    def get_tone_converter_prompts(email_content: str, tone: str) -> tuple[str, str]:
        system_prompt = (
            f"You are a communications specialist. Convert the tone of the provided email to a {tone} tone.\n"
            "Retain the original key information, names, and contexts, but change the vocabulary and phrasing to sound {tone}.\n"
            "You MUST format your output with tags. Keep the subject in [SUBJECT]...[/SUBJECT] and the body in [BODY]...[/BODY].\n"
            "Output ONLY the tags and content. No preambles."
        )
        
        user_prompt = (
            f"Convert this email's tone to {tone}:\n\n"
            f"\"\"\"\n{email_content}\n\"\"\""
        )
        return system_prompt, user_prompt

    @staticmethod
    def get_email_summarizer_prompts(email_content: str) -> tuple[str, str]:
        system_prompt = (
            "You are an assistant trained to summarize business communications.\n"
            "You must parse the provided email and output four distinct sections with tags exactly as shown:\n"
            "[SUMMARY]A concise 2-3 sentence overview of the email[/SUMMARY]\n"
            "[KEY_POINTS]\n"
            "- Bullet point key information 1\n"
            "- Bullet point key information 2\n"
            "[/KEY_POINTS]\n"
            "[ACTION_ITEMS]\n"
            "- Bullet point action item for sender/recipient 1\n"
            "[/ACTION_ITEMS]\n"
            "[DEADLINES]\n"
            "- Bullet point deadline or timeline 1\n"
            "[/DEADLINES]\n"
            "If there are no action items or deadlines, state 'None' inside those tags. Do not output anything outside the tags."
        )
        
        user_prompt = (
            f"Summarize this email:\n\n"
            f"\"\"\"\n{email_content}\n\"\"\""
        )
        return system_prompt, user_prompt

    @staticmethod
    def get_subject_line_prompts(email_content: str) -> tuple[str, str]:
        system_prompt = (
            "You are a marketing and copywriting expert.\n"
            "Analyze the email content below and suggest 4 different high-converting subject lines.\n"
            "For each suggestion, provide the subject line, an effectiveness score from 1 to 100, and a brief explanation of why it works.\n"
            "Format your output exactly like the following block, with a [SUGGESTION]...[/SUGGESTION] tag for each option:\n"
            "[SUGGESTION]\n"
            "Subject: [Subject Line]\n"
            "Score: [Score out of 100]\n"
            "Reason: [Brief explanation]\n"
            "[/SUGGESTION]\n"
            "Output exactly 4 suggestions and absolutely nothing else."
        )
        
        user_prompt = (
            f"Generate subject lines for this email:\n\n"
            f"\"\"\"\n{email_content}\n\"\"\""
        )
        return system_prompt, user_prompt

    @staticmethod
    def get_follow_up_prompts(follow_up_type: str, context: str, recipient: str, sender: str) -> tuple[str, str]:
        system_prompt = (
            f"You are an expert in professional follow-up communication.\n"
            f"Write a {follow_up_type} follow-up email based on the context provided.\n"
            "Format your response using tags:\n"
            "[SUBJECT]Subject line here[/SUBJECT]\n"
            "[BODY]Body of the email here[/BODY]\n"
            "Output ONLY the tags and content. No preambles."
        )
        
        user_prompt = (
            f"Write a {follow_up_type} follow-up email with the following details:\n"
            f"- Recipient: {recipient}\n"
            f"- Sender: {sender}\n"
            f"- Context/Interaction: {context}\n"
        )
        return system_prompt, user_prompt

    @staticmethod
    def get_translation_prompts(email_content: str, target_language: str) -> tuple[str, str]:
        system_prompt = (
            f"You are an expert translator. Translate the provided email into {target_language}.\n"
            "Maintain the tone, style, formatting, and layout (including greetings and sign-offs) precisely.\n"
            "Do not add any explanations or notes. Output ONLY the translated content inside [BODY]...[/BODY] tags.\n"
            "If the email includes a subject, translate it and put it in [SUBJECT]...[/SUBJECT] tags."
        )
        
        user_prompt = (
            f"Translate this email to {target_language}:\n\n"
            f"\"\"\"\n{email_content}\n\"\"\""
        )
        return system_prompt, user_prompt

    # Parsers for model output
    @staticmethod
    def parse_subject_and_body(text: str) -> dict[str, str]:
        subject_match = re.search(r"\[SUBJECT\](.*?)\[/SUBJECT\]", text, re.DOTALL | re.IGNORECASE)
        body_match = re.search(r"\[BODY\](.*?)\[/BODY\]", text, re.DOTALL | re.IGNORECASE)
        
        subject = subject_match.group(1).strip() if subject_match else ""
        body = body_match.group(1).strip() if body_match else ""
        
        # Fallback if model fails to output tags
        if not subject and not body:
            # Let's check if the text starts with Subject: or similar
            lines = text.split("\n")
            if lines and (lines[0].lower().startswith("subject:") or lines[0].lower().startswith("re:")):
                subject = lines[0].replace("Subject:", "").replace("subject:", "").strip()
                body = "\n".join(lines[1:]).strip()
            else:
                body = text.strip()
                
        return {"subject": subject, "content": body}

    @staticmethod
    def parse_summary(text: str) -> dict[str, Any]:
        summary_match = re.search(r"\[SUMMARY\](.*?)\[/SUMMARY\]", text, re.DOTALL | re.IGNORECASE)
        key_points_match = re.search(r"\[KEY_POINTS\](.*?)\[/KEY_POINTS\]", text, re.DOTALL | re.IGNORECASE)
        action_items_match = re.search(r"\[ACTION_ITEMS\](.*?)\[/ACTION_ITEMS\]", text, re.DOTALL | re.IGNORECASE)
        deadlines_match = re.search(r"\[DEADLINES\](.*?)\[/DEADLINES\]", text, re.DOTALL | re.IGNORECASE)
        
        summary = summary_match.group(1).strip() if summary_match else "No summary available."
        
        def parse_bullets(block: str) -> list[str]:
            if not block:
                return []
            lines = block.strip().split("\n")
            points = []
            for line in lines:
                line_clean = line.strip().lstrip("-*•").strip()
                if line_clean and line_clean.lower() != "none":
                    points.append(line_clean)
            return points

        key_points = parse_bullets(key_points_match.group(1)) if key_points_match else []
        action_items = parse_bullets(action_items_match.group(1)) if action_items_match else []
        deadlines = parse_bullets(deadlines_match.group(1)) if deadlines_match else []
        
        return {
            "summary": summary,
            "key_points": key_points,
            "action_items": action_items,
            "deadlines": deadlines
        }

    @staticmethod
    def parse_subject_lines(text: str) -> list[dict[str, Any]]:
        suggestions = []
        # Find all [SUGGESTION] ... [/SUGGESTION] blocks
        blocks = re.findall(r"\[SUGGESTION\](.*?)\[/SUGGESTION\]", text, re.DOTALL | re.IGNORECASE)
        
        for block in blocks:
            sub_lines = block.strip().split("\n")
            subject = ""
            score = 70
            reason = ""
            
            for line in sub_lines:
                line = line.strip()
                if line.lower().startswith("subject:"):
                    subject = line[len("subject:"):].strip()
                elif line.lower().startswith("score:"):
                    score_str = re.sub(r"\D", "", line)
                    if score_str:
                        score = int(score_str)
                elif line.lower().startswith("reason:"):
                    reason = line[len("reason:"):].strip()
            
            if subject:
                suggestions.append({
                    "subject": subject,
                    "effectiveness": score,
                    "reason": reason
                })
        
        # Fallback parser if tags are missing
        if not suggestions:
            # Look for numbered lists or key-value pairs in raw text
            raw_blocks = re.split(r"\n\s*\n", text.strip())
            for r_block in raw_blocks:
                sub_lines = r_block.strip().split("\n")
                subject = ""
                score = 70
                reason = ""
                for line in sub_lines:
                    line = line.strip()
                    if "subject" in line.lower() or line.startswith("-") or line.startswith("1") or line.startswith("2") or line.startswith("3") or line.startswith("4"):
                        parts = re.split(r"subject:|subject\s*line:", line, flags=re.IGNORECASE)
                        if len(parts) > 1:
                            subject = parts[1].strip()
                        else:
                            subject = line.lstrip("- 1234. \t").strip()
                    elif "score" in line.lower():
                        score_str = re.sub(r"\D", "", line)
                        if score_str:
                            score = int(score_str)
                    elif "reason" in line.lower():
                        reason = line.split(":", 1)[-1].strip()
                if subject and len(subject) > 2:
                    suggestions.append({
                        "subject": subject,
                        "effectiveness": score,
                        "reason": reason or "Good option based on content."
                    })
                    
        return suggestions[:4] # Keep top 4
