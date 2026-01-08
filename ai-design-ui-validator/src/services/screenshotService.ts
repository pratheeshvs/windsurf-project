import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

export class ScreenshotService {
  private screenshotPath: string;

  constructor() {
    this.screenshotPath = process.env.SCREENSHOT_PATH || './assets/actual.png';
  }

  /**
   * Validates if the screenshot exists and is accessible
   */
  public validateScreenshot(): boolean {
    try {
      const fullPath = path.resolve(process.cwd(), this.screenshotPath);
      return fs.existsSync(fullPath) && fs.statSync(fullPath).isFile();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('Error validating screenshot:', message);
      return false;
    }
  }

  /**
   * Gets the absolute path to the screenshot
   */
  public getScreenshotPath(): string {
    return path.resolve(process.cwd(), this.screenshotPath);
  }

  /**
   * Saves a new screenshot (for future extension)
   */
  public async saveScreenshot(buffer: Buffer): Promise<void> {
    try {
      const dir = path.dirname(this.screenshotPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      await fs.promises.writeFile(this.screenshotPath, buffer);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('Error saving screenshot:', message);
      throw new Error(`Failed to save screenshot: ${message}`);
    }
  }
}
