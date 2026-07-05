import express from 'express';
import cors from 'cors';
import * as path from 'path';
import * as fs from 'fs';
import { parseWorkbook } from './services/excelService';
import { analyzeBusinessData } from './services/analyticsService';
import { investigateIssue } from './services/geminiService';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // support large bodies
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Express config finished

// Helper to locate the demo file path
const getDemoFilePath = (): string => {
  const localPath = path.join(__dirname, '../data/PulseIQ_Retail_Dataset.xlsx');
  const parentPath = path.join(__dirname, '../../data/PulseIQ_Retail_Dataset.xlsx');
  if (fs.existsSync(localPath)) return localPath;
  if (fs.existsSync(parentPath)) return parentPath;
  throw new Error(`Demo file not found at ${localPath} or ${parentPath}`);
};

// 1. Explore Demo Business
app.get('/api/demo', (req, res) => {
  try {
    const filePath = getDemoFilePath();
    console.log(`Analyzing demo file: ${filePath}`);
    const data = parseWorkbook(filePath);
    const analysis = analyzeBusinessData(data);
    res.json(analysis);
  } catch (error: any) {
    console.error('Demo analysis failed:', error);
    res.status(500).json({ error: error.message || 'Failed to process demo dataset' });
  }
});


// 3. AI Investigation Workspace (AI reasoning)
app.post('/api/investigate', async (req, res) => {
  try {
    const { issue, summaryContext } = req.body;

    if (!issue || !summaryContext) {
      res.status(400).json({ error: 'Missing required body fields: issue and summaryContext' });
      return;
    }

    console.log(`AI investigating issue: ${issue.title} (${issue.id})`);
    const investigationResult = await investigateIssue(issue, summaryContext);
    res.json(investigationResult);
  } catch (error: any) {
    console.error('AI investigation failed:', error);
    res.status(500).json({ error: error.message || 'AI reasoning analysis failed' });
  }
});

// 4. AI Connection Status
app.get('/api/status', (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY;
  res.json({ status: hasKey ? 'Connected' : 'Offline' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`PulseIQ backend running on http://localhost:${PORT}`);
});
