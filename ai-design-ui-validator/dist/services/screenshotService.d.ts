export declare class ScreenshotService {
    private screenshotPath;
    constructor();
    /**
     * Validates if the screenshot exists and is accessible
     */
    validateScreenshot(): boolean;
    /**
     * Gets the absolute path to the screenshot
     */
    getScreenshotPath(): string;
    /**
     * Saves a new screenshot (for future extension)
     */
    saveScreenshot(buffer: Buffer): Promise<void>;
}
