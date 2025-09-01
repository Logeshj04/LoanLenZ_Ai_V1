export interface UploadedFile {
    id: string;
    name: string;
    type: string;
    size: number;
    file: File;
    preview?: string;
}

export interface DocumentType {
    id: string;
    title: string;
    description: string;
    icon: string;
    required: boolean;
}

export interface LoanResult {
    message: string;
    eligible: boolean;
    confidence: number;
    reason: string;
    details: {
        creditScore?: number;
        income?: number;
        debtToIncome?: number;
        propertyValue?: number;
    };
    recommendations?: string[];
    detailsArray?: string[]; // Backend details as array
    nextSteps?: string[]; // Backend next steps
}

export interface UploadProgress {
    [key: string]: number;
}

export interface ApiResponse {
    success: boolean;
    data?: LoanResult;
    error?: string;
    message?: string;
}