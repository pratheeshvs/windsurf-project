import 'dotenv/config';
import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { FigmaMcpService } from './services/figmaMcpService';
import { AiValidator } from './services/aiValidator';
import { ScreenshotService } from './services/screenshotService';
import { FileUtils } from './utils/fileUtils';

const app = express();
const port = Number(process.env.PORT || 3000);

const uploadDir = path.resolve(process.cwd(), 'assets', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.png';
    cb(null, `screenshot-${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.resolve(process.cwd(), 'public')));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/results', (_req: Request, res: Response) => {
  try {
    const outputPath = path.resolve(process.cwd(), process.env.OUTPUT_PATH || './src/output/result.json');
    if (!fs.existsSync(outputPath)) {
      return res.json({ success: true, hasResult: false });
    }
    const result = FileUtils.readJsonFromFile<any>(outputPath);
    return res.json({ success: true, hasResult: true, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return res.status(500).json({ success: false, message });
  }
});

app.post('/api/validate', upload.single('screenshot'), async (req: Request, res: Response) => {
  const { figmaApiKey, figmaFileKey, nodeId } = req.body as Record<string, string | undefined>;
  const uploadFile = req.file;
  let screenshotPath = uploadFile?.path;

  try {
    if (!screenshotPath) {
      const screenshotService = new ScreenshotService();
      if (!screenshotService.validateScreenshot()) {
        return res.status(400).json({
          success: false,
          message: 'Screenshot file is required either via upload or configured SCREENSHOT_PATH.'
        });
      }
      screenshotPath = screenshotService.getScreenshotPath();
    }

    const figmaService = new FigmaMcpService({
      apiKey: figmaApiKey || undefined,
      fileKey: figmaFileKey || undefined,
    });

    const tokens = await figmaService.extractDesignTokens(nodeId || '0:0');

    const validator = new AiValidator();
    const result = await validator.validate(tokens, screenshotPath);

    const outputPath = path.resolve(process.cwd(), process.env.OUTPUT_PATH || './src/output/result.json');
    FileUtils.writeJsonToFile(outputPath, result);

    res.json({ success: true, result, savedTo: outputPath });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    res.status(500).json({ success: false, message });
  } finally {
    if (uploadFile?.path) {
      fs.promises.unlink(uploadFile.path).catch(() => undefined);
    }
  }
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`AI Design UI Validator server is running on http://localhost:${port}`);
});
