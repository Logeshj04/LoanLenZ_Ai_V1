
import os
import shutil
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from services.pdf_processor import process_pdf
from services.loan_checker import check_property_tax_loan_conditions
import re

app = FastAPI(title="Property Tax Loan Checker")

# Allow CORS for frontend (adjust origins as needed)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def parse_loan_decision(response_text: str):
    # Determine approval
    approved = "✅" in response_text or "available for borrower" in response_text
    # Extract main message (first line with checkmark or X)
    message_match = re.search(r"(✅|❌).*", response_text)
    message = message_match.group(0).strip() if message_match else "Loan decision returned."
    # Extract details (lines after the first, before 'How can make the loan available' or similar)
    details = []
    next_steps = []
    # Split by lines, look for sections
    lines = response_text.splitlines()
    details_section = False
    next_steps_section = False
    for line in lines:
        if "how can make the loan available" in line.lower() or "how to make the loan available" in line.lower():
            details_section = False
            next_steps_section = True
            continue
        if message in line:
            details_section = True
            continue
        if details_section and line.strip():
            details.append(line.strip())
        if next_steps_section and line.strip():
            next_steps.append(line.strip())
    return {
        "approved": approved,
        "message": message,
        "details": details,
        "nextSteps": next_steps
    }

@app.post("/check-loan/")
async def check_loan(
    mortgage: UploadFile = File(...),
    ownership: UploadFile = File(...),
    paystub: UploadFile = File(...),
    property_tax: UploadFile = File(...)
):
    # Save uploaded files temporarily
    file_paths = {}
    for doc, file in {
        "mortgage": mortgage,
        "ownership": ownership,
        "paystub": paystub,
        "property_tax": property_tax,
    }.items():
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        file_paths[doc] = file_path

    # Extract text from PDFs
    mortgage_text = process_pdf(file_paths["mortgage"])
    ownership_text = process_pdf(file_paths["ownership"])
    paystub_text = process_pdf(file_paths["paystub"])
    property_tax_text = process_pdf(file_paths["property_tax"])

    # Run loan eligibility check
    result_text = check_property_tax_loan_conditions(
        mortgage_text, ownership_text, paystub_text, property_tax_text
    )

    # Parse and return structured result
    result = parse_loan_decision(result_text)
    return result
