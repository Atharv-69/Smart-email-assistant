import re
from typing import Dict, Any, List

class EmailMetricsService:
    SPAM_KEYWORDS = [
        "100% free", "act now", "as seen on", "bargain", "beneficiary", "billing", 
        "bonus", "buy direct", "cash", "casino", "click here", "clearance", 
        "congratulations", "credit card", "dear friend", "double your", "earn money", 
        "eliminate debt", "expire", "financial freedom", "free gift", "free investment", 
        "get paid", "guaranteed", "hidden assets", "increase sales", "lose weight", 
        "lowest price", "make money", "million dollars", "miracle", "no catch", 
        "no fees", "no strings attached", "offer expires", "once in a lifetime", 
        "one time", "online pharmacy", "opportunity", "outstanding", "pre-approved", 
        "prize", "pure profit", "risk free", "satisfaction guaranteed", "save big", 
        "subject to credit", "unsecured debt", "urgent", "winner", "work from home"
    ]

    @classmethod
    def count_syllables(cls, word: str) -> int:
        word = word.lower()
        if len(word) <= 3:
            return 1
        word = re.sub(r'es$|ed$|e$', '', word)
        vowels = re.findall(r'[aeiouy]+', word)
        return max(1, len(vowels))

    @classmethod
    def calculate_readability(cls, text: str) -> tuple[int, str]:
        # Strip code blocks or markup if any
        clean_text = re.sub(r'\[.*?\]', '', text).strip()
        if not clean_text:
            return 100, "Very Easy"
            
        sentences = re.split(r'[.!?]+', clean_text)
        sentences = [s.strip() for s in sentences if s.strip()]
        sentence_count = max(1, len(sentences))
        
        words = re.findall(r'\b\w+\b', clean_text.lower())
        word_count = max(1, len(words))
        
        syllable_count = sum(cls.count_syllables(w) for w in words)
        
        # Flesch Reading Ease formula
        # FRE = 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words)
        fre = 206.835 - 1.015 * (word_count / sentence_count) - 84.6 * (syllable_count / word_count)
        score = max(0, min(100, int(round(fre))))
        
        if score >= 90:
            label = "Very Easy (5th grade level)"
        elif score >= 80:
            label = "Easy (6th grade level)"
        elif score >= 70:
            label = "Fairly Easy (7th grade level)"
        elif score >= 60:
            label = "Standard (8th-9th grade level)"
        elif score >= 50:
            label = "Fairly Difficult (High School)"
        elif score >= 30:
            label = "Difficult (College level)"
        else:
            label = "Very Difficult (Post-Graduate level)"
            
        return score, label

    @classmethod
    def detect_spam_words(cls, text: str) -> tuple[List[str], int]:
        text_lower = text.lower()
        detected = []
        for keyword in cls.SPAM_KEYWORDS:
            if re.search(r'\b' + re.escape(keyword) + r'\b', text_lower):
                detected.append(keyword)
        
        # Calculate a spam rating score based on detected words and email length
        word_count = len(re.findall(r'\b\w+\b', text_lower))
        if word_count == 0:
            return [], 0
            
        # 1 keyword in short email is more spammy than in a long email
        spam_intensity = (len(detected) / (word_count / 100)) * 15 # factor
        score = min(100, int(round(spam_intensity)))
        return detected, score

    @classmethod
    def get_reading_time(cls, text: str) -> str:
        words = re.findall(r'\b\w+\b', text)
        word_count = len(words)
        # Average reading speed is 200 WPM
        total_seconds = int((word_count / 200) * 60)
        
        if total_seconds < 10:
            return "5s"
        
        minutes = total_seconds // 60
        seconds = total_seconds % 60
        if minutes == 0:
            return f"{seconds}s"
        return f"{minutes}m {seconds}s"

    @classmethod
    def generate_suggestions(cls, text: str) -> List[str]:
        suggestions = []
        words = re.findall(r'\b\w+\b', text)
        word_count = len(words)
        
        sentences = re.split(r'[.!?]+', text)
        sentences = [s.strip() for s in sentences if s.strip()]
        sentence_count = len(sentences)
        
        # Rule 1: Paragraph/Sentence length
        if sentence_count > 0:
            avg_sentence_len = word_count / sentence_count
            if avg_sentence_len > 20:
                suggestions.append("Some sentences are very long. Consider breaking them up for better clarity.")
                
        # Rule 2: Active Voice/Clarity
        if re.search(r'\b(was|were|been|be|is|are)\s+\w+ed\b', text.lower()):
            suggestions.append("Passive voice detected. Try switching to active voice for stronger impact.")
            
        # Rule 3: Call to Action
        if not re.search(r'\b(let me know|please|reply|call|schedule|rsvp|review|contact|meeting|link|attached)\b', text.lower()):
            suggestions.append("Missing clear call-to-action (CTA). Ensure the recipient knows what the next step is.")

        # Rule 4: Opening greeting check
        if not re.search(r'\b(hi|hello|dear|hey|good morning|good afternoon)\b', text.lower()):
            suggestions.append("Ensure your email begins with a professional greeting.")
            
        # Default fallback suggestion
        if not suggestions:
            suggestions.append("Your email looks well-structured and easy to read!")
            
        return suggestions

    @classmethod
    def analyze_email(cls, text: str) -> Dict[str, Any]:
        word_count = len(re.findall(r'\b\w+\b', text))
        char_count = len(text)
        readability_score, readability_label = cls.calculate_readability(text)
        spam_words, spam_score = cls.detect_spam_words(text)
        reading_time = cls.get_reading_time(text)
        suggestions = cls.generate_suggestions(text)
        
        return {
            "readability_score": readability_score,
            "readability_label": readability_label,
            "estimated_reading_time": reading_time,
            "character_count": char_count,
            "word_count": word_count,
            "spam_words_detected": spam_words,
            "spam_score": spam_score,
            "suggestions": suggestions
        }
