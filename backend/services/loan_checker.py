import google.generativeai as genai

# Reuse the same chat session
model = genai.GenerativeModel("gemini-2.5-flash")
chat = model.start_chat(history=[])

def check_property_tax_loan_conditions(mortgage_text: str, ownership_text: str,
                                       paystub_text: str, property_tax_text: str) -> str:
    """
    Apply property tax loan conditions using Gemini.
    """
    loan_prompt = f"""
You are a loan eligibility checker. 
We have four documents:

📑 Mortgage Statement:
{mortgage_text}

🏠 Property Ownership Proof:
{ownership_text}

💰 Pay Stub:
{paystub_text}

🏢 Property Tax Document:
{property_tax_text}

Now, apply this decision rule:

If property ownership verified AND
   delinquent taxes exist (from property tax document) AND
   monthly payment affordable (based on pay stub) AND
   lien placement allowed
Then
   Loan is available for borrower
Else
   Loan cannot be offered

Respond ONLY with one of:
- "✅ Loan is available for borrower"
- "❌ Loan cannot be offered"

Also, explain the reasons for the decision based on the documents in detail with proper spacing and formatting.
Also mention how can make the loan available if currently not eligible with proper spacing and formatting.
Make it more detailed and elaborate and add even spacing and correct formatting.
"""
    response = chat.send_message(loan_prompt, stream=False)
    return response.text.strip()
