import React, { useState } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import {
  CheckCircle,
  XCircle,
  ArrowRight,
  RefreshCw,
  ChevronDown,
  Home,
  Receipt,
  DollarSign,
  Shield,
  TrendingUp,
  CreditCard,
  Clock,
  Info,
  AlertTriangle,
  Download,
} from "lucide-react";

import type { LoanResult } from "../types";

// Use the LoanResult directly since it now has all needed properties
type ExtendedLoanResult = LoanResult & {
  // Optional financial details object for future use
  financialDetails?: {
    creditScore?: number;
    income?: number;
    debtToIncome?: number;
    propertyValue?: number;
    loanAmount?: number;
    interestRate?: number;
  };
}

interface Props {
  result: ExtendedLoanResult;
  onRetry: () => void;
}

interface Condition {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  status: boolean;
  description: string;
  details?: string;
}

// Parse conditions from actual LLM result
const parseConditions = (result: ExtendedLoanResult): Condition[] => {
  const conditions: Condition[] = [];

  // Use the backend detailsArray directly and filter out technical content
  const detailsArray: string[] = (result.detailsArray || []).filter(detail => {
    const lowerDetail = detail.toLowerCase();
    // Filter out technical/coding patterns and programming logic explanations
    return !lowerDetail.includes("if (") && 
           !lowerDetail.includes(") and (") && 
           !lowerDetail.includes(") or (") &&
           !lowerDetail.includes("&&") &&
           !lowerDetail.includes("||") &&
           !detail.includes("==") &&
           !detail.includes("!=") &&
           !lowerDetail.includes("because the condition") &&
           !lowerDetail.includes("evaluates to") &&
           !lowerDetail.includes("and statement") &&
           !lowerDetail.includes("or statement") &&
           !lowerDetail.includes("if condition") &&
           !lowerDetail.includes("else branch") &&
           !lowerDetail.includes("then branch") &&
           !lowerDetail.includes("the rule is executed") &&
           !lowerDetail.includes("becomes false") &&
           !lowerDetail.includes("becomes true") &&
           !lowerDetail.includes("criteria for the if") &&
           !lowerDetail.includes("therefore, the") &&
           !lowerDetail.includes("the entire and") &&
           !lowerDetail.includes("the entire or");
  });

  const allText = [result.message, ...detailsArray, ...(result.nextSteps || [])]
    .join(" ")
    .toLowerCase();

  // Define condition patterns to look for in the LLM response
  const conditionPatterns = [
    {
      id: "ownership",
      title: "Property Ownership Verification",
      icon: Home,
      keywords: ["ownership", "property owner", "deed", "title"],
      positiveKeywords: ["verified", "confirmed", "valid", "clear title"],
      negativeKeywords: ["not verified", "unclear", "disputed", "invalid"],
      description: "Verification of legal property ownership through deed analysis",
      elaboration: "This assessment verifies that you have clear legal ownership of the property through examination of property deeds, title documents, and ownership records. A clear title is essential for securing a property tax loan as it ensures the lender has proper collateral security.",
      approvedText: "Property ownership has been successfully verified. Your deed shows clear title with no ownership disputes, providing strong collateral security for the loan.",
      deniedText: "Property ownership verification has encountered issues. There may be title disputes, unclear ownership records, or missing documentation that needs to be resolved before loan approval.",
      reviewText: "Property ownership documentation is under review. Additional verification may be required to confirm clear title and resolve any potential ownership concerns."
    },
    {
      id: "taxes",
      title: "Property Tax Assessment",
      icon: Receipt,
      keywords: ["tax", "taxes", "property tax"],
      positiveKeywords: ["current", "up to date", "paid", "no outstanding"],
      negativeKeywords: ["outstanding", "behind", "unpaid", "delinquent"],
      description: "Analysis of property tax payment history and current status",
      elaboration: "This evaluation examines your property tax payment history, current tax obligations, and any outstanding balances. Current tax status is crucial as delinquent property taxes can create liens that affect loan eligibility and may indicate financial stress.",
      approvedText: "Property taxes are current and up-to-date. Your payment history shows consistent compliance with tax obligations, indicating strong financial responsibility and reducing loan risk.",
      deniedText: "Outstanding property tax obligations have been identified. Delinquent taxes create liens on the property and must be addressed before loan approval can proceed.",
      reviewText: "Property tax status requires further verification. We're reviewing payment records and current obligations to determine any outstanding balances or compliance issues."
    },
    {
      id: "affordability",
      title: "Payment Affordability Analysis",
      icon: DollarSign,
      keywords: ["affordability", "dti", "debt-to-income", "income"],
      positiveKeywords: ["affordable", "within limit", "acceptable"],
      negativeKeywords: ["exceeds", "too high", "unaffordable", "beyond limit"],
      description: "Comprehensive analysis of income capacity and debt-to-income ratios",
      elaboration: "This assessment analyzes your monthly income, existing debt obligations, and calculates your debt-to-income ratio to determine loan affordability. We evaluate whether the proposed loan payments fit comfortably within your budget while maintaining financial stability.",
      approvedText: "Monthly loan payments are well within your financial capacity. Your debt-to-income ratio is at acceptable levels, demonstrating strong ability to manage the additional loan obligation.",
      deniedText: "Current debt-to-income ratio exceeds acceptable lending limits. The proposed loan payments would create financial strain and increase default risk beyond acceptable parameters.",
      reviewText: "Affordability analysis is in progress. We're reviewing income documentation and calculating debt ratios to determine optimal loan terms within your financial capacity."
    },
    {
      id: "lien",
      title: "Lien Placement Eligibility",
      icon: Shield,
      keywords: ["lien", "liens", "encumbrance"],
      positiveKeywords: ["no liens", "clear", "free and clear"],
      negativeKeywords: ["liens found", "encumbered", "outstanding lien"],
      description: "Assessment of existing liens and lien placement viability",
      elaboration: "This evaluation examines existing liens, encumbrances, and the legal ability to place a new lien on the property. Clear lien status ensures the lender can secure proper legal claim to the property as collateral for the loan.",
      approvedText: "Property is free and clear of problematic liens. Lien placement for the loan is legally viable and will provide adequate security for the lending institution.",
      deniedText: "Existing liens or encumbrances prevent proper lien placement. Outstanding liens must be resolved or may conflict with new lien priority, creating unacceptable risk.",
      reviewText: "Lien status is under legal review. We're examining existing encumbrances and determining the feasibility of placing a new lien with appropriate priority."
    },
  ];

  conditionPatterns.forEach((pattern) => {
    const hasKeyword = pattern.keywords.some((keyword) =>
      allText.includes(keyword)
    );

    if (hasKeyword) {
      const hasPositive = pattern.positiveKeywords.some((keyword) =>
        allText.includes(keyword)
      );
      const hasNegative = pattern.negativeKeywords.some((keyword) =>
        allText.includes(keyword)
      );

      let status = false;
      let description = "Under review";
      let detailedContent = "";

      if (hasPositive && !hasNegative) {
        status = true;
        description = "Approved";
        detailedContent = `**${pattern.elaboration}**\n\n${pattern.approvedText}`;
      } else if (hasNegative) {
        status = false;
        description = "Needs attention";
        detailedContent = `**${pattern.elaboration}**\n\n${pattern.deniedText}`;
      } else {
        detailedContent = `**${pattern.elaboration}**\n\n${pattern.reviewText}`;
      }

      // Extract relevant details from the result and append to detailed content
      const relevantDetails = detailsArray.filter((detail: string) =>
        pattern.keywords.some((keyword) =>
          detail.toLowerCase().includes(keyword)
        )
      );

      if (relevantDetails.length > 0) {
        detailedContent += `\n\n**Analysis Details:**\n${relevantDetails.join("\n\n")}`;
      }

      conditions.push({
        id: pattern.id,
        title: pattern.title,
        icon: pattern.icon,
        status,
        description,
        details: detailedContent,
      });
    }
  });

  return conditions;
};

// Generate HTML report for PDF download
const generateHTMLReport = (data: {
  result: ExtendedLoanResult;
  conditions: Condition[];
  conditionsMet: number;
  totalConditions: number;
  dtiRatio: number;
  riskLevel: string;
  isLoanAvailable: boolean;
}) => {
  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Loan Assessment Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            line-height: 1.6; 
            color: #334155;
            background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
            padding: 20px;
        }
        .report-container { 
            max-width: 800px; 
            margin: 0 auto; 
            background: white; 
            border-radius: 20px; 
            box-shadow: 0 25px 50px -12px rgba(59, 130, 246, 0.15);
            overflow: hidden;
        }
        .header { 
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); 
            color: white; 
            padding: 40px; 
            text-align: center; 
            position: relative;
        }
        .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"/></pattern></defs><rect width="100" height="100" fill="url(%23grid)"/></svg>');
        }
        .header-content { position: relative; z-index: 1; }
        .company-logo { 
            font-size: 24px; 
            font-weight: bold; 
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }
        .report-title { 
            font-size: 32px; 
            font-weight: bold; 
            margin-bottom: 10px; 
        }
        .report-date { 
            opacity: 0.9; 
            font-size: 16px; 
        }
        .status-banner { 
            padding: 30px; 
            text-align: center; 
            border-bottom: 1px solid #e2e8f0;
        }
        .status-icon { 
            width: 80px; 
            height: 80px; 
            margin: 0 auto 20px; 
            border-radius: 50%; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            font-size: 40px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        }
        .status-approved { background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; }
        .status-denied { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; }
        .status-title { 
            font-size: 28px; 
            font-weight: bold; 
            margin-bottom: 15px; 
        }
        .status-approved .status-title { color: #1d4ed8; }
        .status-denied .status-title { color: #dc2626; }
        .summary-badges { 
            display: flex; 
            justify-content: center; 
            gap: 15px; 
            flex-wrap: wrap; 
            margin-top: 20px; 
        }
        .badge { 
            padding: 8px 16px; 
            background: #dbeafe; 
            border-radius: 25px; 
            font-weight: 600; 
            font-size: 14px;
            color: #1e40af;
        }
        .content { padding: 40px; }
        .section { margin-bottom: 40px; }
        .section-title { 
            font-size: 24px; 
            font-weight: bold; 
            margin-bottom: 20px; 
            color: #1e293b;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .conditions-grid { display: grid; gap: 20px; }
        .condition-card { 
            border: 2px solid #e2e8f0; 
            border-radius: 15px; 
            padding: 25px; 
            background: #fafafa;
            position: relative;
        }
        .condition-approved { border-left: 6px solid #3b82f6; background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); }
        .condition-denied { border-left: 6px solid #ef4444; background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%); }
        .condition-header { 
            display: flex; 
            align-items: center; 
            gap: 15px; 
            margin-bottom: 15px; 
        }
        .condition-icon { 
            width: 50px; 
            height: 50px; 
            border-radius: 12px; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            font-size: 24px; 
            color: white;
        }
        .condition-approved .condition-icon { background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); }
        .condition-denied .condition-icon { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); }
        .condition-title { font-size: 18px; font-weight: bold; color: #1e293b; }
        .condition-status { 
            display: inline-block; 
            padding: 4px 12px; 
            border-radius: 20px; 
            font-size: 12px; 
            font-weight: 600; 
            margin-top: 5px;
        }
        .status-approved { background: #dbeafe; color: #1e40af; }
        .status-denied { background: #fee2e2; color: #991b1b; }
        .metrics-section { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
            gap: 25px; 
            margin-bottom: 30px; 
        }
        .metric-card { 
            background: white; 
            border: 2px solid #e2e8f0; 
            border-radius: 15px; 
            padding: 25px; 
            text-align: center;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
        }
        .metric-value { 
            font-size: 36px; 
            font-weight: bold; 
            margin-bottom: 10px; 
        }
        .metric-label { 
            color: #64748b; 
            font-size: 14px; 
            font-weight: 500; 
        }
        .recommendations { 
            background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); 
            border: 2px solid #bfdbfe; 
            border-radius: 15px; 
            padding: 30px; 
        }
        .recommendation-item { 
            background: white; 
            border: 1px solid #bfdbfe; 
            border-radius: 10px; 
            padding: 20px; 
            margin-bottom: 15px; 
            display: flex; 
            align-items: flex-start; 
            gap: 15px;
        }
        .recommendation-icon { 
            width: 40px; 
            height: 40px; 
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); 
            border-radius: 10px; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            color: white; 
            font-size: 18px;
            flex-shrink: 0;
        }
        .footer { 
            background: #f8fafc; 
            padding: 30px; 
            text-align: center; 
            border-top: 1px solid #e2e8f0;
            color: #64748b;
        }
        .watermark { 
            position: fixed; 
            bottom: 20px; 
            right: 20px; 
            opacity: 0.1; 
            font-size: 12px; 
            color: #64748b;
        }
        @media print {
            body { background: white !important; padding: 0 !important; }
            .report-container { box-shadow: none !important; margin: 0 !important; }
            .watermark { display: none; }
        }
        .prose p { margin-bottom: 12px; line-height: 1.7; }
        .prose ul { margin-bottom: 15px; padding-left: 20px; }
        .prose li { margin-bottom: 5px; }
        .prose strong { font-weight: 600; color: #1e293b; }
        .prose em { font-style: italic; color: #475569; }
        .prose code { 
            background: #f1f5f9; 
            padding: 2px 6px; 
            border-radius: 4px; 
            font-family: 'Monaco', 'Consolas', monospace; 
            font-size: 13px;
        }
    </style>
</head>
<body>
    <div class="report-container">
        <!-- Header -->
        <div class="header">
            <div class="header-content">
                <div class="company-logo">
                    🏠 HomeLoan Financial Services
                </div>
                <h1 class="report-title">Loan Assessment Report</h1>
                <p class="report-date">Generated on ${currentDate}</p>
            </div>
        </div>

        <!-- Status Banner -->
        <div class="status-banner">
            <div class="status-icon ${
              data.isLoanAvailable ? "status-approved" : "status-denied"
            }">
                ${data.isLoanAvailable ? "✅" : "❌"}
            </div>
            <h2 class="status-title">${data.result.message}</h2>
            <div class="summary-badges">
                ${
                  data.totalConditions > 0
                    ? `<span class="badge">Conditions: ${data.conditionsMet}/${data.totalConditions}</span>`
                    : ""
                }
                ${
                  data.dtiRatio > 0
                    ? `<span class="badge">DTI: ${data.dtiRatio}%</span>`
                    : ""
                }
                ${
                  data.dtiRatio > 0
                    ? `<span class="badge">Risk: ${data.riskLevel}</span>`
                    : ""
                }
            </div>
        </div>

        <div class="content">
            <!-- Key Metrics -->
            ${
              data.dtiRatio > 0 || data.totalConditions > 0
                ? `
            <div class="section">
                <h2 class="section-title">📊 Key Metrics</h2>
                <div class="metrics-section">
                    ${
                      data.dtiRatio > 0
                        ? `
                    <div class="metric-card">
                        <div class="metric-value" style="color: ${
                          data.dtiRatio <= 43 ? "#1d4ed8" : "#dc2626"
                        }">
                            ${data.dtiRatio}%
                        </div>
                        <div class="metric-label">Debt-to-Income Ratio</div>
                        <div style="margin-top: 10px; font-size: 12px; color: #64748b;">
                            Threshold: 43%
                        </div>
                    </div>
                    `
                        : ""
                    }
                    ${
                      data.totalConditions > 0
                        ? `
                    <div class="metric-card">
                        <div class="metric-value" style="color: ${
                          data.conditionsMet === data.totalConditions
                            ? "#1d4ed8"
                            : "#dc2626"
                        }">
                            ${data.conditionsMet}/${data.totalConditions}
                        </div>
                        <div class="metric-label">Conditions Met</div>
                    </div>
                    `
                        : ""
                    }
                    ${
                      data.dtiRatio > 0
                        ? `
                    <div class="metric-card">
                        <div class="metric-value" style="color: ${
                          data.riskLevel === "Low"
                            ? "#1d4ed8"
                            : data.riskLevel === "Medium"
                            ? "#d97706"
                            : "#dc2626"
                        }">
                            ${data.riskLevel}
                        </div>
                        <div class="metric-label">Risk Assessment</div>
                    </div>
                    `
                        : ""
                    }
                </div>
            </div>
            `
                : ""
            }

            <!-- Assessment Details -->
            <div class="section">
                <h2 class="section-title">📋 Assessment Details</h2>
                ${
                  data.conditions.length > 0
                    ? `
                <div class="conditions-grid">
                    ${data.conditions
                      .map(
                        (condition) => `
                    <div class="condition-card ${
                      condition.status
                        ? "condition-approved"
                        : "condition-denied"
                    }">
                        <div class="condition-header">
                            <div class="condition-icon">
                                ${condition.status ? "✅" : "❌"}
                            </div>
                            <div>
                                <div class="condition-title">${
                                  condition.title
                                }</div>
                                <span class="condition-status ${
                                  condition.status
                                    ? "status-approved"
                                    : "status-denied"
                                }">
                                    ${condition.description}
                                </span>
                            </div>
                        </div>
                        ${
                          condition.details
                            ? `<div class="prose">${condition.details}</div>`
                            : ""
                        }
                    </div>
                    `
                      )
                      .join("")}
                </div>
                `
                    : `
                <div class="condition-card">
                    <div class="prose">
                        ${data.result.detailsArray ? 
                          data.result.detailsArray
                            .filter(detail => {
                              const lowerDetail = detail.toLowerCase();
                              return !lowerDetail.includes("if (") && 
                                     !lowerDetail.includes(") and (") && 
                                     !lowerDetail.includes(") or (") &&
                                     !lowerDetail.includes("&&") &&
                                     !lowerDetail.includes("||") &&
                                     !detail.includes("==") &&
                                     !detail.includes("!=") &&
                                     !lowerDetail.includes("because the condition") &&
                                     !lowerDetail.includes("evaluates to") &&
                                     !lowerDetail.includes("and statement") &&
                                     !lowerDetail.includes("or statement") &&
                                     !lowerDetail.includes("if condition") &&
                                     !lowerDetail.includes("else branch") &&
                                     !lowerDetail.includes("then branch") &&
                                     !lowerDetail.includes("the rule is executed") &&
                                     !lowerDetail.includes("becomes false") &&
                                     !lowerDetail.includes("becomes true") &&
                                     !lowerDetail.includes("criteria for the if") &&
                                     !lowerDetail.includes("therefore, the") &&
                                     !lowerDetail.includes("the entire and") &&
                                     !lowerDetail.includes("the entire or");
                            })
                            .map(detail => `<p>${detail}</p>`)
                            .join("") 
                          : ""}
                    </div>
                </div>
                `
                }
            </div>

            <!-- Recommendations -->
            ${
              data.result.nextSteps && data.result.nextSteps.length > 0
                ? `
            <div class="section">
                <h2 class="section-title">💡 Recommendations</h2>
                <div class="recommendations">
                    ${data.result.nextSteps
                      .map(
                        (step, index) => `
                    <div class="recommendation-item">
                        <div class="recommendation-icon">
                            ${index + 1}
                        </div>
                        <div class="prose">
                            ${step}
                        </div>
                    </div>
                    `
                      )
                      .join("")}
                </div>
            </div>
            `
                : ""
            }

            <!-- Additional Information -->
            <div class="section">
                <h2 class="section-title">ℹ️ Important Notes</h2>
                <div style="background: #eff6ff; border: 2px solid #bfdbfe; border-radius: 15px; padding: 25px;">
                    <ul style="margin: 0; padding-left: 20px;">
                        <li>This assessment is based on the documents provided and current lending criteria.</li>
                        <li>Loan terms and conditions may vary based on final underwriting review.</li>
                        <li>This report is valid for 30 days from the generation date.</li>
                        <li>For questions or to proceed with your application, contact our loan specialists.</li>
                    </ul>
                </div>
            </div>
        </div>

        <!-- Footer -->
        <div class="footer">
            <p><strong>HomeLoan Financial Services</strong></p>
            <p>📧 info@homeloan.com | 📞 1-800-HOME-LOAN | 🌐 www.homeloan.com</p>
            <p style="margin-top: 15px; font-size: 12px;">
                This report was generated automatically. For assistance, please contact our support team.
            </p>
        </div>
    </div>

    <div class="watermark">
        Generated by HomeLoan AI System
    </div>

    <script>
        // Auto-focus for print dialog
        window.onload = function() {
            document.title = 'Loan Assessment Report - ${currentDate}';
        };
    </script>
</body>
</html>
  `;
};

const AssessmentCard: React.FC<{ condition: Condition; index: number }> = ({
  condition,
  index,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const IconComponent = condition.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group"
    >
      <div
        className={`
          relative overflow-hidden rounded-2xl border-2 transition-all duration-300 cursor-pointer
          ${
            condition.status
              ? "border-blue-200 bg-gradient-to-br from-blue-50 via-blue-25 to-white hover:border-blue-300 hover:shadow-blue-100"
              : "border-red-200 bg-gradient-to-br from-red-50 via-red-25 to-white hover:border-red-300 hover:shadow-red-100"
          }
          hover:shadow-xl hover:-translate-y-1
        `}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {/* Status Stripe */}
        <div
          className={`
            absolute top-0 left-0 right-0 h-1
            ${
              condition.status
                ? "bg-gradient-to-r from-blue-400 to-blue-600"
                : "bg-gradient-to-r from-red-400 to-red-600"
            }
          `}
        />

        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* Icon Container */}
              <div
                className={`
                  relative w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg
                  ${
                    condition.status
                      ? "bg-gradient-to-br from-blue-400 to-blue-600"
                      : "bg-gradient-to-br from-red-400 to-red-600"
                  }
                `}
              >
                <IconComponent className="w-7 h-7 text-white" />
                <div
                  className={`
                    absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center
                    ${condition.status ? "bg-blue-500" : "bg-red-500"}
                  `}
                >
                  {condition.status ? (
                    <CheckCircle className="w-4 h-4 text-white" />
                  ) : (
                    <XCircle className="w-4 h-4 text-white" />
                  )}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-800 mb-1">
                  {condition.title}
                </h3>
                <div className="flex items-center space-x-2">
                  <span
                    className={`
                      inline-flex px-3 py-1 rounded-full text-sm font-semibold
                      ${
                        condition.status
                          ? "bg-blue-100 text-blue-800"
                          : "bg-red-100 text-red-800"
                      }
                    `}
                  >
                    {condition.description}
                  </span>
                </div>
              </div>
            </div>

            {/* Expand Button */}
            {condition.details && (
              <motion.div
                animate={{ rotate: isExpanded ? 180 : 0 }}
                transition={{ duration: 0.3 }}
                className="p-2 rounded-full hover:bg-slate-100 transition-colors"
              >
                <ChevronDown className="w-5 h-5 text-slate-400" />
              </motion.div>
            )}
          </div>

          {/* Expanded Details */}
          {isExpanded && condition.details && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="mt-6 pt-6 border-t border-slate-200"
            >
              <div className="prose prose-slate max-w-none prose-sm">
                <ReactMarkdown
                  components={{
                    p: ({ children }) => (
                      <p className="mb-4 text-slate-700 leading-relaxed last:mb-0">
                        {children}
                      </p>
                    ),
                    ul: ({ children }) => (
                      <ul className="mb-4 space-y-2 last:mb-0">{children}</ul>
                    ),
                    li: ({ children }) => (
                      <li className="text-slate-700 flex items-start">
                        <span className="w-2 h-2 bg-slate-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        <span className="flex-1">{children}</span>
                      </li>
                    ),
                    strong: ({ children }) => (
                      <strong className="font-semibold text-slate-800">
                        {children}
                      </strong>
                    ),
                    em: ({ children }) => (
                      <em className="italic text-slate-600">{children}</em>
                    ),
                    code: ({ children }) => (
                      <code className="bg-slate-100 px-2 py-1 rounded text-sm font-mono text-slate-700">
                        {children}
                      </code>
                    ),
                  }}
                >
                  {condition.details}
                </ReactMarkdown>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const MetricsCard: React.FC<{ dti: number }> = ({ dti }) => {
  const getColor = (value: number) => {
    if (value <= 30) return { text: "text-blue-600", bg: "bg-blue-500" };
    if (value <= 43) return { text: "text-yellow-600", bg: "bg-yellow-500" };
    return { text: "text-red-600", bg: "bg-red-500" };
  };

  const colors = getColor(dti);

  return (
    <div className="bg-white/70 backdrop-blur-xl border border-white/30 rounded-3xl p-8 shadow-2xl shadow-blue-100/30">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-slate-800 mb-6">
          Debt-to-Income Ratio
        </h3>

        {/* Circular Progress */}
        <div className="relative w-32 h-32 mx-auto mb-6">
          <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-slate-200"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={`${(dti / 100) * 251.2} 251.2`}
              className={colors.bg.replace("bg-", "text-")}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-bold ${colors.text}`}>{dti}%</span>
            <span className="text-xs text-slate-500 mt-1">DTI</span>
          </div>
        </div>

        {/* Threshold Info */}
        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 px-4 bg-slate-50 rounded-lg">
            <span className="text-sm text-slate-600">Threshold:</span>
            <span className="font-semibold text-slate-800">43%</span>
          </div>
          <div
            className={`
              inline-flex px-4 py-2 rounded-full text-sm font-semibold
              ${
                dti <= 43
                  ? "bg-blue-100 text-blue-800"
                  : "bg-red-100 text-red-800"
              }
            `}
          >
            {dti <= 43 ? "✓ Within Limit" : "⚠ Exceeds Limit"}
          </div>
        </div>
      </div>
    </div>
  );
};

const ProgressSummary: React.FC<{
  conditionsMet: number;
  totalConditions: number;
  riskLevel: string;
}> = ({ conditionsMet, totalConditions, riskLevel }) => {
  const percentage =
    totalConditions > 0 ? (conditionsMet / totalConditions) * 100 : 0;

  return (
    <div className="bg-white/70 backdrop-blur-xl border border-white/30 rounded-3xl p-8 shadow-2xl shadow-blue-100/30">
      <h3 className="text-lg font-semibold text-slate-800 mb-6 text-center">
        Assessment Progress
      </h3>

      {/* Progress Ring */}
      <div className="relative w-24 h-24 mx-auto mb-6">
        <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="35"
            stroke="currentColor"
            strokeWidth="10"
            fill="transparent"
            className="text-slate-200"
          />
          <circle
            cx="50"
            cy="50"
            r="35"
            stroke="currentColor"
            strokeWidth="10"
            fill="transparent"
            strokeDasharray={`${(percentage / 100) * 219.8} 219.8`}
            className={percentage === 100 ? "text-blue-500" : "text-red-500"}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-slate-800">
            {conditionsMet}
          </span>
          <span className="text-xs text-slate-500">of {totalConditions}</span>
        </div>
      </div>

      {/* Risk Level */}
      <div className="text-center">
        <div
          className={`
            inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold mb-2
            ${
              riskLevel === "Low"
                ? "bg-blue-100 text-blue-800"
                : riskLevel === "Medium"
                ? "bg-yellow-100 text-yellow-800"
                : "bg-red-100 text-red-800"
            }
          `}
        >
          {riskLevel === "Low" ? (
            <Shield className="w-4 h-4 mr-2" />
          ) : riskLevel === "Medium" ? (
            <AlertTriangle className="w-4 h-4 mr-2" />
          ) : (
            <XCircle className="w-4 h-4 mr-2" />
          )}
          {riskLevel} Risk
        </div>
        <p className="text-xs text-slate-500">Overall Assessment</p>
      </div>
    </div>
  );
};

const NextStepsPanel: React.FC<{ nextSteps: string[] }> = ({ nextSteps }) => {
  const getRecommendationIcon = (step: string) => {
    if (step.toLowerCase().includes("income")) return TrendingUp;
    if (step.toLowerCase().includes("debt")) return CreditCard;
    if (step.toLowerCase().includes("time")) return Clock;
    return Info;
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border-2 border-blue-200 shadow-xl">
      <div className="p-8">
        <div className="flex items-center mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mr-4">
            <Info className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-xl font-bold text-slate-800">Recommendations</h3>
        </div>

        <div className="space-y-4">
          {nextSteps.map((step: string, index: number) => {
            const IconComponent = getRecommendationIcon(step);
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-blue-200/50 hover:bg-white hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center flex-shrink-0">
                    <IconComponent className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="prose prose-slate prose-sm max-w-none">
                      <ReactMarkdown
                        components={{
                          p: ({ children }) => (
                            <p className="mb-3 text-slate-700 leading-relaxed last:mb-0">
                              {children}
                            </p>
                          ),
                          ul: ({ children }) => (
                            <ul className="mb-4 space-y-2 last:mb-0">
                              {children}
                            </ul>
                          ),
                          li: ({ children }) => (
                            <li className="text-slate-700 flex items-start">
                              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                              <span className="flex-1">{children}</span>
                            </li>
                          ),
                          strong: ({ children }) => (
                            <strong className="font-semibold text-slate-800">
                              {children}
                            </strong>
                          ),
                          em: ({ children }) => (
                            <em className="italic text-slate-600">
                              {children}
                            </em>
                          ),
                          code: ({ children }) => (
                            <code className="bg-slate-100 px-2 py-1 rounded text-sm font-mono text-slate-700">
                              {children}
                            </code>
                          ),
                          h3: ({ children }) => (
                            <h3 className="text-lg font-semibold text-slate-800 mt-4 mb-2 first:mt-0">
                              {children}
                            </h3>
                          ),
                          h4: ({ children }) => (
                            <h4 className="text-base font-semibold text-slate-800 mt-3 mb-2 first:mt-0">
                              {children}
                            </h4>
                          ),
                        }}
                      >
                        {step}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const ResultsDisplay: React.FC<Props> = ({ result, onRetry }) => {
  const isLoanAvailable =
    result.message.toLowerCase().includes("available") ||
    result.message.toLowerCase().includes("approved");
  const conditions = parseConditions(result);
  const conditionsMet = conditions.filter((c) => c.status).length;
  const totalConditions = conditions.length;

  // Extract DTI from result details if available
  const extractDTI = (): number => {
    // Filter out technical content before processing
    const filteredDetails = (result.detailsArray || []).filter(detail => {
      const lowerDetail = detail.toLowerCase();
      return !lowerDetail.includes("if (") && 
             !lowerDetail.includes(") and (") && 
             !lowerDetail.includes(") or (") &&
             !lowerDetail.includes("&&") &&
             !lowerDetail.includes("||") &&
             !detail.includes("==") &&
             !detail.includes("!=") &&
             !lowerDetail.includes("because the condition") &&
             !lowerDetail.includes("evaluates to") &&
             !lowerDetail.includes("and statement") &&
             !lowerDetail.includes("or statement") &&
             !lowerDetail.includes("if condition") &&
             !lowerDetail.includes("else branch") &&
             !lowerDetail.includes("then branch") &&
             !lowerDetail.includes("the rule is executed") &&
             !lowerDetail.includes("becomes false") &&
             !lowerDetail.includes("becomes true") &&
             !lowerDetail.includes("criteria for the if") &&
             !lowerDetail.includes("therefore, the") &&
             !lowerDetail.includes("the entire and") &&
             !lowerDetail.includes("the entire or");
    });
    const detailsText = filteredDetails.join(" ");
    const allText = [result.message, detailsText].join(" ");
    const dtiMatch = allText.match(
      /(\d+)%?\s*(?:dti|debt-to-income|debt to income)/i
    );
    return dtiMatch ? parseInt(dtiMatch[1]) : 0;
  };

  const dtiRatio = extractDTI();
  const riskLevel = dtiRatio > 50 ? "High" : dtiRatio > 30 ? "Medium" : "Low";

  // Generate and download PDF report
  const generateReport = () => {
    const reportContent = generateHTMLReport({
      result,
      conditions,
      conditionsMet,
      totalConditions,
      dtiRatio,
      riskLevel,
      isLoanAvailable,
    });

    // Create a new window with the report
    const reportWindow = window.open("", "_blank");
    if (reportWindow) {
      reportWindow.document.write(reportContent);
      reportWindow.document.close();

      // Auto-print after a short delay to allow content to load
      setTimeout(() => {
        reportWindow.print();
      }, 1000);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 p-4">
      {/* Hero Status Section */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="text-center"
      >
        <div className="bg-white/70 backdrop-blur-xl border border-white/30 rounded-3xl p-12 shadow-2xl shadow-blue-100/30">
          {/* Animated Status Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              duration: 0.6,
              delay: 0.2,
              type: "spring",
              bounce: 0.4,
            }}
            className="flex justify-center mb-8"
          >
            <motion.div
              animate={{
                boxShadow: isLoanAvailable
                  ? [
                      "0 0 0 0 rgba(59, 130, 246, 0.3)",
                      "0 0 0 30px rgba(59, 130, 246, 0)",
                    ]
                  : [
                      "0 0 0 0 rgba(239, 68, 68, 0.3)",
                      "0 0 0 30px rgba(239, 68, 68, 0)",
                    ],
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className={`
                w-28 h-28 rounded-full flex items-center justify-center shadow-2xl
                ${
                  isLoanAvailable
                    ? "bg-gradient-to-br from-blue-400 to-blue-600"
                    : "bg-gradient-to-br from-red-400 to-red-600"
                }
              `}
            >
              {isLoanAvailable ? (
                <CheckCircle className="w-14 h-14 text-white" />
              ) : (
                <XCircle className="w-14 h-14 text-white" />
              )}
            </motion.div>
          </motion.div>

          {/* Status Message */}
          <h1 className="text-4xl font-bold mb-8 text-slate-800">
            {result.message}
          </h1>

          {/* Summary Badges */}
          <div className="flex flex-wrap justify-center gap-4">
            {totalConditions > 0 && (
              <div className="bg-blue-100 px-6 py-3 rounded-full shadow-sm">
                <span className="text-blue-600">Conditions: </span>
                <span
                  className={`font-bold ${
                    conditionsMet === totalConditions
                      ? "text-blue-600"
                      : "text-red-600"
                  }`}
                >
                  {conditionsMet}/{totalConditions}
                </span>
              </div>
            )}
            {dtiRatio > 0 && (
              <div className="bg-blue-100 px-6 py-3 rounded-full shadow-sm">
                <span className="text-blue-600">DTI: </span>
                <span
                  className={`font-bold ${
                    dtiRatio <= 43 ? "text-blue-600" : "text-red-600"
                  }`}
                >
                  {dtiRatio}%
                </span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Main Content Layout */}
      <div className="grid lg:grid-cols-4 gap-8">
        {/* Assessment Details - Takes 3 columns */}
        <div className="lg:col-span-3">
          {conditions.length > 0 ? (
            <div>
              <h2 className="text-2xl font-bold text-slate-800 mb-6">
                Assessment Breakdown
              </h2>
              <div className="space-y-4">
                {conditions.map((condition, index) => (
                  <AssessmentCard
                    key={condition.id}
                    condition={condition}
                    index={index}
                  />
                ))}
              </div>
            </div>
          ) : (
            // Fallback for when no structured conditions are found
            <div>
              <h2 className="text-2xl font-bold text-slate-800 mb-6">
                Assessment Details
              </h2>
              <div className="bg-white/70 backdrop-blur-xl border border-white/30 rounded-2xl p-8 shadow-xl shadow-blue-100/30">
                <div className="prose prose-slate max-w-none">
                  <ReactMarkdown
                    components={{
                      p: ({ children }) => (
                        <p className="mb-4 text-slate-700 leading-relaxed last:mb-0">
                          {children}
                        </p>
                      ),
                      ul: ({ children }) => (
                        <ul className="mb-6 space-y-2 last:mb-0">{children}</ul>
                      ),
                      li: ({ children }) => (
                        <li className="text-slate-700 flex items-start">
                          <span className="w-2 h-2 bg-slate-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                          <span className="flex-1">{children}</span>
                        </li>
                      ),
                      strong: ({ children }) => (
                        <strong className="font-semibold text-slate-800">
                          {children}
                        </strong>
                      ),
                      em: ({ children }) => (
                        <em className="italic text-slate-600">{children}</em>
                      ),
                      h3: ({ children }) => (
                        <h3 className="text-lg font-semibold text-slate-800 mt-6 mb-3 first:mt-0">
                          {children}
                        </h3>
                      ),
                      h4: ({ children }) => (
                        <h4 className="text-base font-semibold text-slate-800 mt-4 mb-2 first:mt-0">
                          {children}
                        </h4>
                      ),
                      code: ({ children }) => (
                        <code className="bg-slate-100 px-2 py-1 rounded text-sm font-mono text-slate-700">
                          {children}
                        </code>
                      ),
                    }}
                  >
                    {result.detailsArray ? 
                      result.detailsArray
                        .filter(detail => {
                          const lowerDetail = detail.toLowerCase();
                          return !lowerDetail.includes("if (") && 
                                 !lowerDetail.includes(") and (") && 
                                 !lowerDetail.includes(") or (") &&
                                 !lowerDetail.includes("&&") &&
                                 !lowerDetail.includes("||") &&
                                 !detail.includes("==") &&
                                 !detail.includes("!=") &&
                                 !lowerDetail.includes("because the condition") &&
                                 !lowerDetail.includes("evaluates to") &&
                                 !lowerDetail.includes("and statement") &&
                                 !lowerDetail.includes("or statement") &&
                                 !lowerDetail.includes("if condition") &&
                                 !lowerDetail.includes("else branch") &&
                                 !lowerDetail.includes("then branch") &&
                                 !lowerDetail.includes("the rule is executed") &&
                                 !lowerDetail.includes("becomes false") &&
                                 !lowerDetail.includes("becomes true") &&
                                 !lowerDetail.includes("criteria for the if") &&
                                 !lowerDetail.includes("therefore, the") &&
                                 !lowerDetail.includes("the entire and") &&
                                 !lowerDetail.includes("the entire or");
                        })
                        .join("\n\n")
                      : ""}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Metrics - Takes 1 column */}
        <div className="lg:col-span-1 space-y-6">
          {dtiRatio > 0 && <MetricsCard dti={dtiRatio} />}
          {totalConditions > 0 && (
            <ProgressSummary
              conditionsMet={conditionsMet}
              totalConditions={totalConditions}
              riskLevel={riskLevel}
            />
          )}
        </div>
      </div>

      {/* Next Steps Panel */}
      {result.nextSteps && result.nextSteps.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <NextStepsPanel nextSteps={result.nextSteps} />
        </motion.div>
      )}

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="flex flex-col sm:flex-row gap-4 justify-center pt-8"
      >
        {isLoanAvailable ? (
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-10 py-4 rounded-2xl font-semibold flex items-center justify-center space-x-3 shadow-xl hover:shadow-2xl transition-all duration-300"
          >
            <span className="text-lg">Contact Our Team</span>
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={onRetry}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-10 py-4 rounded-2xl font-semibold flex items-center justify-center space-x-3 shadow-xl hover:shadow-2xl transition-all duration-300"
          >
            <RefreshCw className="w-5 h-5" />
            <span className="text-lg">Try Different Documents</span>
          </motion.button>
        )}

        <motion.button
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={generateReport}
          className="bg-white text-slate-700 border-2 border-slate-300 px-10 py-4 rounded-2xl font-semibold hover:bg-slate-50 hover:border-slate-400 transition-all duration-300 shadow-lg flex items-center justify-center space-x-3"
        >
          <Download className="w-5 h-5" />
          <span className="text-lg">Download Report</span>
        </motion.button>
      </motion.div>
    </div>
  );
};
