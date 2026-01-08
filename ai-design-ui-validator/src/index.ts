#!/usr/bin/env node
import 'dotenv/config';
import { FigmaMcpService } from './services/figmaMcpService';
import { AiValidator, ValidationResult } from './services/aiValidator';
import { ScreenshotService } from './services/screenshotService';
import { FileUtils } from './utils/fileUtils';
import * as path from 'path';

class DesignValidatorApp {
  private figmaService: FigmaMcpService;
  private aiValidator: AiValidator;
  private screenshotService: ScreenshotService;
  private outputPath: string;

  constructor() {
    this.figmaService = new FigmaMcpService();
    this.aiValidator = new AiValidator();
    this.screenshotService = new ScreenshotService();
    this.outputPath = process.env.OUTPUT_PATH || './src/output/result.json';
  }

  /**
   * Main entry point for the application
   */
  public async run(): Promise<void> {
    console.log('🚀 Starting AI Design UI Validator\n');

    try {
      // 1. Validate screenshot exists
      if (!this.screenshotService.validateScreenshot()) {
        throw new Error(
          `Screenshot not found at: ${this.screenshotService.getScreenshotPath()}. ` +
          'Please ensure the screenshot exists at the specified path.'
        );
      }

      console.log('🔍 Fetching design tokens from Figma...');
      // 2. Fetch design tokens from Figma
      const designTokens = await this.figmaService.extractDesignTokens('0:0'); // Root node
      
      console.log('🤖 Analyzing UI with AI...');
      // 3. Validate UI against design tokens using AI
      const validationResult = await this.aiValidator.validate(
        designTokens,
        this.screenshotService.getScreenshotPath()
      );

      // 4. Save results
      this.saveResults(validationResult);

      // 5. Display summary
      this.displayResults(validationResult);

    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('\n❌ Error:', message);
      process.exit(1);
    }
  }

  /**
   * Saves the validation results to a JSON file
   */
  private saveResults(results: ValidationResult): void {
    try {
      const absolutePath = path.resolve(process.cwd(), this.outputPath);
      FileUtils.writeJsonToFile(absolutePath, results);
      console.log(`\n✅ Results saved to: ${absolutePath}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('\n⚠️  Failed to save results:', message);
      // Continue execution even if saving fails
    }
  }

  /**
   * Displays a summary of the validation results
   */
  private displayResults(results: ValidationResult): void {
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
