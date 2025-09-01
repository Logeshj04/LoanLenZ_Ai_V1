import os
from pdf2image import convert_from_path
from PyPDF2 import PdfReader
import google.generativeai as genai
from dotenv import load_dotenv
from typing import Optional
from PIL import Image

# Load API Key
load_dotenv()
api_key = os.getenv("GOOGLE_API_KEY")
genai.configure(api_key=api_key)

# Initialize Gemini
model = genai.GenerativeModel("gemini-2.5-flash")
chat = model.start_chat(history=[])

def process_pdf(file_path: str, poppler_path: str =r"E:\Visual Studio\Home Tax\LoanLenz AI\backend\poppler-25.07.0\Library\bin") -> str:
    """
    Extract text from PDF.
    First try PyPDF2 (for digital/printed PDFs).
    If not enough text, fallback to Gemini OCR (scanned PDFs).
    """
    extracted_text = ""

    # Step 1: Try PyPDF2
    try:
        reader = PdfReader(file_path)
        for page in reader.pages:
            extracted_text += page.extract_text() or ""

        if len(extracted_text.strip()) > 50:
            return extracted_text.strip()
    except Exception as e:
        print(f"PyPDF2 extraction failed: {e}")

    # Step 2: Fallback to Gemini OCR
    print(f"OCR mode for {file_path}")
    pages = convert_from_path(file_path, poppler_path=poppler_path)
    extracted_text = ""

    for i, page in enumerate(pages):
        response = chat.send_message(
            ["Extract the text from this scanned page", page],
            stream=False
        )
        extracted_text += f"\n--- Page {i+1} ---\n{response.text}"

    return extracted_text.strip()
