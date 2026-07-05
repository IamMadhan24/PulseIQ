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
Object.defineProperty(exports, "__esModule", { value: true });
exports.investigateIssue = investigateIssue;
const genai_1 = require("@google/genai");
const dotenv = __importStar(require("dotenv"));
// Load env variables
dotenv.config();
const apiKey = process.env.GEMINI_API_KEY;
let aiClient = null;
if (apiKey) {
    aiClient = new genai_1.GoogleGenAI({ apiKey });
}
else {
    console.warn('WARNING: GEMINI_API_KEY is not defined in the environment variables.');
}
async function investigateIssue(issue, summaryContext) {
    if (!aiClient) {
        throw new Error('Gemini API Client is not initialized. Please check your GEMINI_API_KEY.');
    }
    const prompt = `
You are PulseIQ, an AI-powered assistant that helps businesses understand their performance in simple terms.
Your task is to analyze the following issue and provide simple, clear answers:
Issue: "${issue.title}"
Category: "${issue.category}"
Severity: "${issue.severity}"
Current Number: "${issue.metric}"
Initial supporting data:
${issue.evidence.map(e => `- ${e}`).join('\n')}

Here is the summarized business data:
${JSON.stringify(summaryContext, null, 2)}

INSTRUCTIONS:
1. Use extremely simple, clear English. No corporate buzzwords, technical terms, or complex business jargon.
2. Keep all sentences very short and easy for anyone to understand.
3. Analyze why this issue happened across these six areas:
   - "Marketing" (Ad spend, platforms, clicks, and sign-ups)
   - "Pricing" (Discounts, pricing levels, and order values)
   - "Inventory" (Stock levels, supplier speed, and items out of stock)
   - "Customer Feedback" (Customer complaints, reviews, and satisfaction scores)
   - "Regional Performance" (Sales performance in different cities)
   - "Product Performance" (Sales performance of different categories and products)
4. Assign an impact score (0 to 100) to each of the six areas above showing how much it affects the issue.
5. Extract simple supporting data points for each area from the business data. These data points will explain why this happened.
6. Generate 2 to 3 clear, practical recommendations. Each recommendation must explain:
   - What happened: Explain the problem in 1 simple sentence.
   - Why it happened: Explain the cause in 1 simple sentence.
   - What to do next: Explain the fix in 1 simple sentence.
   - Provide a priority (High/Medium/Low) and a confidence score (0-100).
   - Detail a simple action plan with concrete steps: Immediate, Next, and Final.

Provide your response in JSON format. The response schema must strictly be:
{
  "issueId": "${issue.id}",
  "analysisSummary": "A very simple explanation of what went wrong and how to fix it (maximum 2 short sentences).",
  "rootCauses": [
    {
      "factor": "Marketing" | "Pricing" | "Inventory" | "Customer Feedback" | "Regional Performance" | "Product Performance",
      "contributionScore": number,
      "explanation": "Explain in 2 short, simple sentences how this area affects the issue.",
      "evidence": ["Simple data point 1 explaining why this happened", "Simple data point 2 explaining why this happened"]
    }
  ],
  "recommendations": [
    {
      "title": "A short, simple name for the recommendation",
      "priority": "High" | "Medium" | "Low",
      "confidence": number,
      "factor": "Marketing" | "Pricing" | "Inventory" | "Customer Feedback" | "Regional Performance" | "Product Performance",
      "evidence": ["Simple supporting data point from the metrics"],
      "explanation": "State what happened, why it happened, and what to do next using simple words.",
      "businessImpact": "Expected benefit in 1 simple sentence.",
      "immediateActions": "Immediate action step.",
      "mediumTermActions": "Next action step.",
      "longTermActions": "Final action step."
    }
  ]
}

DO NOT include any Markdown formatting blocks (like \`\`\`json) in your raw response. Return only the clean JSON string.
`;
    try {
        const response = await aiClient.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json'
            }
        });
        const responseText = response.text || '';
        // Safety check: Parse JSON
        try {
            const parsed = JSON.parse(responseText.trim());
            return parsed;
        }
        catch (parseError) {
            console.error('Failed to parse Gemini JSON response:', responseText);
            throw new Error('Gemini returned an invalid JSON structure: ' + parseError);
        }
    }
    catch (err) {
        console.error('Gemini Service Error:', err);
        throw err;
    }
}
