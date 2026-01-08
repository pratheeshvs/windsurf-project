#!/usr/bin/env node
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
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const figmaMcpService_1 = require("./services/figmaMcpService");
const aiValidator_1 = require("./services/aiValidator");
const screenshotService_1 = require("./services/screenshotService");
const fileUtils_1 = require("./utils/fileUtils");
const path = __importStar(require("path"));
class DesignValidatorApp {
    constructor() {
        this.figmaService = new figmaMcpService_1.FigmaMcpService();
        this.aiValidator = new aiValidator_1.AiValidator();
        this.screenshotService = new screenshotService_1.ScreenshotService();
        this.outputPath = process.env.OUTPUT_PATH || './src/output/result.json';
    }
    /**
     * Main entry point for the application
     */
    async run() {
        console.log('🚀 Starting AI Design UI Validator\n');
        try {
            // 1. Validate screenshot exists
            if (!this.screenshotService.validateScreenshot()) {
                throw new Error(`Screenshot not found at: ${this.screenshotService.getScreenshotPath()}. ` +
                    'Please ensure the screenshot exists at the specified path.');
            }
            console.log('🔍 Fetching design tokens from Figma...');
            // 2. Fetch design tokens from Figma
            const designTokens = await this.figmaService.extractDesignTokens('0:0'); // Root node
            console.log('🤖 Analyzing UI with AI...');
            // 3. Validate UI against design tokens using AI
            const validationResult = await this.aiValidator.validate(designTokens, this.screenshotService.getScreenshotPath());
            // 4. Save results
            this.saveResults(validationResult);
            // 5. Display summary
            this.displayResults(validationResult);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            console.error('\n❌ Error:', message);
            process.exit(1);
        }
    }
    /**
     * Saves the validation results to a JSON file
     */
    saveResults(results) {
        try {
            const absolutePath = path.resolve(process.cwd(), this.outputPath);
            fileUtils_1.FileUtils.writeJsonToFile(absolutePath, results);
            console.log(`\n✅ Results saved to: ${absolutePath}`);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            console.error('\n⚠️  Failed to save results:', message);
            // Continue execution even if saving fails
        }
    }
    /**
     * Displays a summary of the validation results
     */
    displayResults(results) {
        console.log('\n📊 Validation Results:');
        console.log('---------------------');
        console.log(`Overall Status: ${results.isValid ? '✅ Valid' : '❌ Invalid'}`);
        console.log(`Score: ${results.score.toFixed(1)}/100`);
        console.log(`Total Issues: ${results.summary.totalIssues}`);
        if (results.issues.length > 0) {
            console.log('\n🔍 Issues Found:');
            results.issues.forEach((issue, index) => {
                const emoji = {
                    low: 'ℹ️',
                    medium: '⚠️',
                    high: '❌'
                }[issue.severity];
                console.log(`\n${index + 1}. ${emoji} [${issue.type.toUpperCase()}] ${issue.severity.toUpperCase()}`);
                console.log(`   ${issue.message}`);
                if (issue.element) {
                    console.log(`   Element: ${issue.element}`);
                }
                if (issue.expected || issue.actual) {
                    console.log(`   Expected: ${issue.expected || 'N/A'}`);
                    console.log(`   Actual: ${issue.actual || 'N/A'}`);
                }
            });
        }
        console.log('\n✨ Validation complete!');
    }
}
// Run the application
const app = new DesignValidatorApp();
app.run().catch(error => {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Unhandled error:', message);
    process.exit(1);
});
//# sourceMappingURL=index.js.map