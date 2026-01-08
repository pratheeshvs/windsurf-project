# AI Design UI Validator

An AI-powered tool that compares Figma design intent with actual web page screenshots, providing structured validation results for UI/UX consistency.

## 🚀 Features

- **Design-Implementation Gap Analysis**: Automatically detects discrepancies between Figma designs and implemented UIs
- **AI-Powered Validation**: Leverages GPT-4 Vision to analyze visual elements and layout
- **Structured Output**: Provides detailed, actionable feedback in JSON format
- **Customizable Validation**: Focus on specific aspects like layout, spacing, colors, and typography
- **Easy Integration**: Simple CLI interface for seamless integration into development workflows

## 🛠️ Prerequisites

- Node.js 18+ and npm
- Figma API access token
- OpenAI API key with GPT-4 Vision access

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/ai-design-ui-validator.git
   cd ai-design-ui-validator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and update with your credentials:
   ```bash
   cp .env.example .env
   ```
   Edit the `.env` file with your API keys and configuration.

4. **Add your screenshot**
   Place your web page screenshot in the `assets` directory or update the `SCREENSHOT_PATH` in `.env`.

5. **Run the validator**
   ```bash
   npm start
   ```

## 📁 Project Structure

```
ai-design-ui-validator/
├── README.md                 # Project documentation
├── package.json              # Project dependencies and scripts
├── tsconfig.json             # TypeScript configuration
├── .env.example              # Example environment variables
├── src/
│   ├── index.ts              # Application entry point
│   ├── services/             # Core services
│   │   ├── figmaMcpService.ts # Figma API client
│   │   ├── aiValidator.ts    # AI validation logic
│   │   └── screenshotService.ts # Screenshot handling
│   └── utils/                # Utility functions
│       └── fileUtils.ts      # File system utilities
└── assets/                   # Store screenshots here
    └── actual.png            # Example screenshot
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `FIGMA_API_KEY` | Your Figma API access token | ✅ |
| `FIGMA_FILE_KEY` | The key of the Figma file to validate against | ✅ |
| `OPENAI_API_KEY` | Your OpenAI API key with GPT-4 Vision access | ✅ |
| `SCREENSHOT_PATH` | Path to the screenshot file | ✅ |
| `OUTPUT_PATH` | Path to save the validation results | ❌ |
| `NODE_ENV` | Environment (development/production) | ❌ |

### Example `.env` File

```env
# Figma API Configuration
FIGMA_API_KEY=your_figma_api_key
FIGMA_FILE_KEY=your_figma_file_key

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key

# File Paths
SCREENSHOT_PATH=./assets/actual.png
OUTPUT_PATH=./src/output/result.json

# Environment
NODE_ENV=development
```

## 🤖 How It Works

1. **Design Token Extraction**: The tool fetches design tokens and layout information from Figma using the Figma API.
2. **Screenshot Analysis**: It analyzes the provided screenshot using GPT-4 Vision to understand the implemented UI.
3. **AI-Powered Comparison**: The AI compares the design intent with the actual implementation, checking for discrepancies in:
   - Layout structure
   - Spacing and alignment
   - Color usage
   - Typography
   - Visual hierarchy
4. **Structured Reporting**: Results are provided in a structured JSON format with severity levels and detailed feedback.

## 📊 Output Format

The validation results include:

- **Overall validation status** (valid/invalid)
- **Score** (0-100)
- **Detailed issues** with:
  - Type (layout, spacing, colors, typography, hierarchy)
  - Severity (low, medium, high)
  - Description
  - Element reference
  - Expected vs. actual values (when applicable)
- **Summary statistics** of found issues

Example output:
```json
{
  "isValid": false,
  "score": 75,
  "issues": [
    {
      "type": "spacing",
      "severity": "medium",
      "message": "Inconsistent spacing between navigation items",
      "element": "nav > ul > li",
      "expected": "24px",
      "actual": "20px"
    },
    {
      "type": "colors",
      "severity": "high",
      "message": "Primary button color mismatch",
      "element": "button.primary",
      "expected": "#2563eb",
      "actual": "#3b82f6"
    }
  ],
  "summary": {
    "totalIssues": 2,
    "byType": {
      "layout": 0,
      "spacing": 1,
      "colors": 1,
      "typography": 0,
      "hierarchy": 0
    },
    "bySeverity": {
      "low": 0,
      "medium": 1,
      "high": 1
    }
  }
}
```

## 🧪 Testing

To run tests (make sure to add your test files in the `__tests__` directory):

```bash
npm test
```

## 🚀 Production Build

To create a production build:

```bash
npm run build
```

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Contact

For any questions or feedback, please open an issue or contact the maintainers.
