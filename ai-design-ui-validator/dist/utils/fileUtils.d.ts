export declare class FileUtils {
    /**
     * Ensures the output directory exists
     */
    static ensureOutputDir(outputPath: string): void;
    /**
     * Writes JSON data to a file with proper formatting
     */
    static writeJsonToFile(filePath: string, data: any): void;
    /**
     * Reads a JSON file and parses it
     */
    static readJsonFromFile<T>(filePath: string): T;
    /**
     * Gets the absolute path relative to the project root
     */
    static getAbsolutePath(relativePath: string): string;
}
