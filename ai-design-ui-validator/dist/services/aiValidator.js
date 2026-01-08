"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiValidator = void 0;
const openai_1 = __importDefault(require("openai"));
const fs = __importStar(require("fs"));
const dotenv = __importStar(require("dotenv"));
dotenv.config();
class AiValidator {
    constructor() {
        if (!process.env.OPENAI_API_KEY) {
            throw new Error('OpenAI API key is not configured');
        }
        this.openai = new openai_1.default({
            apiKey: process.env.OPENAI_API_KEY,
        });
        this.model = 'gpt-4-vision-preview';
    }
    /**
     * Validates UI implementation against design tokens using AI
     */
    async validate(designTokens, screenshotPath) {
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
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            console.error('AI validation error:', message);
            throw new Error(`AI validation failed: ${message}`);
        }
    }
    buildValidationPrompt(designTokens) {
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
    parseAiResponse(response) {
        try {
            // Clean the response to ensure it's valid JSON
            const jsonStart = response.indexOf('{');
            const jsonEnd = response.lastIndexOf('}') + 1;
            const jsonString = response.substring(jsonStart, jsonEnd);
            const result = JSON.parse(jsonString);
            // Validate the structure
            if (typeof result.isValid !== 'boolean' || !result.issues || !result.summary) {
                throw new Error('Invalid response structure from AI');
            }
            return result;
        }
        catch (error) {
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
exports.AiValidator = AiValidator;
//# sourceMappingURL=aiValidator.js.map