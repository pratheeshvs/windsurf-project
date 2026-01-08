import * as fs from 'fs';
import * as path from 'path';

export class FileUtils {
  /**
   * Ensures the output directory exists
   */
  public static ensureOutputDir(outputPath: string): void {
    const dir = path.dirname(outputPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  /**
   * Writes JSON data to a file with proper formatting
   */
  public static writeJsonToFile(filePath: string, data: any): void {
    try {
      this.ensureOutputDir(filePath);
      fs.writeFileSync(
        filePath,
        JSON.stringify(data, null, 2),
        'utf8'
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to write JSON to file: ${message}`);
    }
  }

  /**
   * Reads a JSON file and parses it
   */
  public static readJsonFromFile<T>(filePath: string): T {
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data) as T;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to read JSON from file: ${message}`);
    }
  }

  /**
   * Gets the absolute path relative to the project root
   */
  public static getAbsolutePath(relativePath: string): string {
    return path.resolve(process.cwd(), relativePath);
  }
}
