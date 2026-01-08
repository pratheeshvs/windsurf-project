export interface ValidationResult {
    isValid: boolean;
    score: number;
    issues: Array<{
        type: 'layout' | 'spacing' | 'colors' | 'typography' | 'hierarchy';
        severity: 'low' | 'medium' | 'high';
        message: string;
        element?: string;
        expected?: any;
        actual?: any;
    }>;
    summary: {
        totalIssues: number;
        byType: Record<string, number>;
        bySeverity: Record<string, number>;
    };
}
export declare class AiValidator {
    private openai;
    private model;
    constructor();
    /**
     * Validates UI implementation against design tokens using AI
     */
    validate(designTokens: any, screenshotPath: string): Promise<ValidationResult>;
    private buildValidationPrompt;
    private parseAiResponse;
}
