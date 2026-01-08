import axios from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

interface FigmaNode {
  id: string;
  name: string;
  type: string;
  children?: FigmaNode[];
  // Add more specific Figma node properties as needed
}

interface FigmaServiceConfig {
  apiKey?: string;
  fileKey?: string;
}

export class FigmaMcpService {
  private readonly apiKey: string;
  private readonly fileKey: string;
  private readonly baseUrl = 'https://api.figma.com/v1';

  constructor(config: FigmaServiceConfig = {}) {
    this.apiKey = config.apiKey ?? process.env.FIGMA_API_KEY ?? '';
    this.fileKey = config.fileKey ?? process.env.FIGMA_FILE_KEY ?? '';
    this.validateConfig();
  }

  private validateConfig(): void {
    if (!this.apiKey || !this.fileKey) {
      throw new Error('Missing required Figma API configuration');
    }
  }

  private getHeaders() {
    return {
      'X-Figma-Token': this.apiKey,
      'Content-Type': 'application/json',
    };
  }

  /**
   * Fetches the complete Figma file structure
   */
  public async getFile(): Promise<FigmaNode> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/files/${this.fileKey}`,
        { headers: this.getHeaders() }
      );
      return response.data.document as FigmaNode;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('Error fetching Figma file:', message);
      throw new Error(`Failed to fetch Figma file: ${message}`);
    }
  }

  /**
   * Extracts relevant design tokens and layout information
   */
  public async extractDesignTokens(nodeId: string): Promise<any> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/files/${this.fileKey}/nodes?ids=${nodeId}`,
        { headers: this.getHeaders() }
      );
      const nodeEntry = response.data.nodes[nodeId];
      if (!nodeEntry || !nodeEntry.document) {
        throw new Error(`Node ${nodeId} not found in Figma file`);
      }
      return this.parseDesignTokens(nodeEntry.document);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('Error extracting design tokens:', message);
      throw new Error(`Failed to extract design tokens: ${message}`);
    }
  }

  private parseDesignTokens(node: any): any {
    // This is a simplified example - in a real implementation,
    // you would parse the node structure to extract design tokens
    return {
      colors: this.extractColors(node),
      typography: this.extractTypography(node),
      spacing: this.extractSpacing(node),
      layout: this.extractLayout(node)
    };
  }

  private extractColors(node: any): any[] {
    // Implementation to extract color tokens
    return [];
  }

  private extractTypography(node: any): any[] {
    // Implementation to extract typography tokens
    return [];
  }

  private extractSpacing(node: any): any[] {
    // Implementation to extract spacing values
    return [];
  }

  private extractLayout(node: any): any {
    // Implementation to extract layout properties
    return {};
  }
}
