
import { useState } from 'react';
import type { LoanResult, UploadedFile } from '../types';
import { checkLoanEligibilityAPI } from '../services';

export const useLoanChecker = () => {
  const [result, setResult] = useState<LoanResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkLoanEligibility = async (files: UploadedFile[]) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Map files by document type
      const fileMap: Record<string, File> = {};
      files.forEach(f => {
        // Try to infer type from name or id (should match backend field names)
        const lower = f.name.toLowerCase();
        if (lower.includes('mortgage')) fileMap.mortgage = f.file;
        else if (lower.includes('ownership')) fileMap.ownership = f.file;
        else if (lower.includes('pay')) fileMap.paystub = f.file;
        else if (lower.includes('tax')) fileMap.property_tax = f.file;
      });
      // Fallback: if not all present, try by order
      const docTypes = ['mortgage', 'ownership', 'paystub', 'property_tax'];
      docTypes.forEach((type, idx) => {
        if (!fileMap[type] && files[idx]) fileMap[type] = files[idx].file;
      });

      const apiResult = await checkLoanEligibilityAPI({
        mortgage: fileMap.mortgage,
        ownership: fileMap.ownership,
        paystub: fileMap.paystub,
        property_tax: fileMap.property_tax,
      });

      // Map backend result to LoanResult type
      setResult({
        message: apiResult.message,
        eligible: apiResult.approved,
        confidence: apiResult.confidence || 0, // Use backend confidence or 0 if not provided
        reason: apiResult.message,
        details: {}, // Keep empty for now since backend returns details as array
        recommendations: apiResult.nextSteps || [],
        // Add the details array and nextSteps for the extended interface
        detailsArray: apiResult.details || [], // Store the actual details from backend
        nextSteps: apiResult.nextSteps || [],
      });
    } catch {
      setError('Failed to analyze documents. Please try again or contact support.');
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError(null);
    setIsLoading(false);
  };

  return {
    result,
    isLoading,
    error,
    checkLoanEligibility,
    reset,
  };
};