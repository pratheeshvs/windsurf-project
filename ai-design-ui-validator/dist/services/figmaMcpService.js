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
exports.FigmaMcpService = void 0;
const axios_1 = __importDefault(require("axios"));
const dotenv = __importStar(require("dotenv"));
dotenv.config();
class FigmaMcpService {
    constructor() {
        this.baseUrl = 'https://api.figma.com/v1';
        this.apiKey = process.env.FIGMA_API_KEY || '';
        this.fileKey = process.env.FIGMA_FILE_KEY || '';
        this.validateConfig();
    }
    validateConfig() {
        if (!this.apiKey || !this.fileKey) {
            throw new Error('Missing required Figma API configuration');
        }
    }
    getHeaders() {
        return {
            'X-Figma-Token': this.apiKey,
            'Content-Type': 'application/json',
        };
    }
    /**
     * Fetches the complete Figma file structure
     */
    async getFile() {
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/files/${this.fileKey}`, { headers: this.getHeaders() });
            return response.data.document;
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            console.error('Error fetching Figma file:', message);
            throw new Error(`Failed to fetch Figma file: ${message}`);
        }
    }
    /**
     * Extracts relevant design tokens and layout information
     */
    async extractDesignTokens(nodeId) {
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/files/${this.fileKey}/nodes?ids=${nodeId}`, { headers: this.getHeaders() });
            return this.parseDesignTokens(response.data.nodes[0]);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            console.error('Error extracting design tokens:', message);
            throw new Error(`Failed to extract design tokens: ${message}`);
        }
    }
    parseDesignTokens(node) {
        // This is a simplified example - in a real implementation,
        // you would parse the node structure to extract design tokens
        return {
            colors: this.extractColors(node),
            typography: this.extractTypography(node),
            spacing: this.extractSpacing(node),
            layout: this.extractLayout(node)
        };
    }
    extractColors(node) {
        // Implementation to extract color tokens
        return [];
    }
    extractTypography(node) {
        // Implementation to extract typography tokens
        return [];
    }
    extractSpacing(node) {
        // Implementation to extract spacing values
        return [];
    }
    extractLayout(node) {
        // Implementation to extract layout properties
        return {};
    }
}
exports.FigmaMcpService = FigmaMcpService;
//# sourceMappingURL=figmaMcpService.js.map