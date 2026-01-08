interface FigmaNode {
    id: string;
    name: string;
    type: string;
    children?: FigmaNode[];
}
export declare class FigmaMcpService {
    private readonly apiKey;
    private readonly fileKey;
    private readonly baseUrl;
    constructor();
    private validateConfig;
    private getHeaders;
    /**
     * Fetches the complete Figma file structure
     */
    getFile(): Promise<FigmaNode>;
    /**
     * Extracts relevant design tokens and layout information
     */
    extractDesignTokens(nodeId: string): Promise<any>;
    private parseDesignTokens;
    private extractColors;
    private extractTypography;
    private extractSpacing;
    private extractLayout;
}
export {};
