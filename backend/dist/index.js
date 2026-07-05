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
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const excelService_1 = require("./services/excelService");
const analyticsService_1 = require("./services/analyticsService");
const geminiService_1 = require("./services/geminiService");
const dotenv = __importStar(require("dotenv"));
// Load environment variables
dotenv.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: '50mb' })); // support large bodies
app.use(express_1.default.urlencoded({ extended: true, limit: '50mb' }));
// Express config finished
// Helper to locate the demo file path
const getDemoFilePath = () => {
    const localPath = path.join(__dirname, '../data/PulseIQ_Retail_Dataset.xlsx');
    const parentPath = path.join(__dirname, '../../data/PulseIQ_Retail_Dataset.xlsx');
    if (fs.existsSync(localPath))
        return localPath;
    if (fs.existsSync(parentPath))
        return parentPath;
    throw new Error(`Demo file not found at ${localPath} or ${parentPath}`);
};
// 1. Explore Demo Business
app.get('/api/demo', (req, res) => {
    try {
        const filePath = getDemoFilePath();
        console.log(`Analyzing demo file: ${filePath}`);
        const data = (0, excelService_1.parseWorkbook)(filePath);
        const analysis = (0, analyticsService_1.analyzeBusinessData)(data);
        res.json(analysis);
    }
    catch (error) {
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
        const investigationResult = await (0, geminiService_1.investigateIssue)(issue, summaryContext);
        res.json(investigationResult);
    }
    catch (error) {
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
