import OpenAI from 'openai';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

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

export class AiValidator {
  private openai: OpenAI;
  private model: string;

  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key is not configured');
    }
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.model = 'gpt-4-vision-preview';
  }

  /**
   * Validates UI implementation against design tokens using AI
   */
  public async validate(
    designTokens: any,
    screenshotPath: string
  ): Promise<ValidationResult> {
    try {
      // Read and encode the screenshot
      const imageBuffer = fs.readFileSync(screenshotPath);
      const base64Image = imageBuffer.toString('base64');

      // Prepare the prompt
      const prompt = this.buildValidationPrompt(designTokens);

      // Call the OpenAI API
      const response = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/png;base64,${base64Image}`,
                },
              },
            ],
          },
        ],
        max_tokens: 2000,
      });

      // Parse and return the validation result
      return this.parseAiResponse(response.choices[0]?.message?.content || '{}');
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('AI validation error:', message);
      throw new Error(`AI validation failed: ${message}`);
    }
  }

  private buildValidationPrompt(designTokens: any): string {
    return `You are a UI/UX expert. Analyze the provided screenshot and compare it with the following design tokens:
    
Design Tokens:
${JSON.stringify(designTokens, null, 2)}

Analyze the following aspects and provide a structured JSON response with the following schema:
1. Check layout structure and positioning of elements
2. Verify spacing between elements
3. Validate color usage and consistency
4. Check typography (font families, sizes, weights)
5. Evaluate visual hierarchy

For any issues found, provide:
- Type of issue (layout, spacing, colors, typography, hierarchy)
- Severity (low, medium, high)
- Clear description of the issue
- Reference to the specific element (if possible)
- Expected vs actual values (when applicable)

Return only valid JSON in this exact structure:
{
  "isValid": boolean,
  "score": number (0-100),
  "issues": [
    {
      "type": "layout|spacing|colors|typography|hierarchy",
      "severity": "low|medium|high",
      "message": "Detailed description of the issue",
      "element": "Optional: element identifier",
      "expected": "Optional: expected value",
      "actual": "Optional: actual value"
    }
  ],
  "summary": {
    "totalIssues": number,
    "byType": {
      "layout": number,
      "spacing": number,
      "colors": number,
      "typography": number,
      "hierarchy": number
    },
    "bySeverity": {
      "low": number,
      "medium": number,
      "high": number
    }
  }
}`;
  }

  private parseAiResponse(response: string): ValidationResult {
    try {
      // Clean the response to ensure it's valid JSON
      const jsonStart = response.indexOf('{');
      const jsonEnd = response.lastIndexOf('}') + 1;
      const jsonString = response.substring(jsonStart, jsonEnd);
      
      const result = JSON.parse(jsonString) as ValidationResult;
      
      // Validate the structure
      if (typeof result.isValid !== 'boolean' || !result.issues || !result.summary) {
        throw new Error('Invalid response structure from AI');
      }
      
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('Failed to parse AI response:', message);
      return {
        isValid: false,
        score: 0,
        issues: [{
          type: 'layout',
          severity: 'high',
          message: `Failed to parse AI response: ${message}`
        }],
        summary: {
          totalIssues: 1,
          byType: { layout: 1, spacing: 0, colors: 0, typography: 0, hierarchy: 0 },
          bySeverity: { low: 0, medium: 0, high: 1 }
        }
      };
    }
  }
}
