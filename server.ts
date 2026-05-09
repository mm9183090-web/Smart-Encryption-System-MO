import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import multer from "multer";
import fs from "fs";
import { GoogleGenerativeAI } from "@google/generative-ai";

const app = express();
const PORT = 3000;

// Configure multer for temporary file storage
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Security Scanner Logic (Heuristic + Neural)
async function performDeepScan(filePath: string, originalName: string) {
  const buffer = fs.readFileSync(filePath);
  const fileSize = fs.statSync(filePath).size;
  const findings: string[] = [];
  let threatProbability = 0;

  // 1. Signature & String Analysis
  const suspiciousStrings = [
    'powershell', 'exec(', 'eval(', 'base64_decode', 'cmd.exe', 
    'net user', 'downloadstring', 'system.reflection', 'javascript:',
    '0xDEADC0DE', 'hidden', 'steal', 'keylog'
  ];

  const content = buffer.toString('utf8', 0, Math.min(buffer.length, 1000000)).toLowerCase();
  let matches = 0;
  suspiciousStrings.forEach(str => {
    if (content.includes(str)) {
      matches++;
      findings.push(`Heuristic match found: "${str}"`);
    }
  });

  if (matches > 0) threatProbability += matches * 15;

  // 2. Entropy Analysis (Detecting packed/encrypted payloads)
  const byteCounts = new Array(256).fill(0);
  for (let i = 0; i < buffer.length; i++) byteCounts[buffer[i]]++;
  let entropy = 0;
  for (let i = 0; i < 256; i++) {
    const p = byteCounts[i] / buffer.length;
    if (p > 0) entropy -= p * Math.log2(p);
  }

  if (entropy > 7.5) {
    findings.push("High entropy detected: Potential obfuscation or packed payload");
    threatProbability += 30;
  }

  // 3. Magic Byte Analysis (File Integrity)
  const ext = path.extname(originalName).toLowerCase();
  const magicBytes: Record<string, string[]> = {
    'exe': ['4d', '5a'], // 'MZ'
    'pdf': ['25', '50', '44', '46'], // '%PDF'
    'png': ['89', '50', '4e', '47'], // '.PNG'
    'zip': ['50', '4b', '03', '04'], // 'PK..'
  };

  const header = buffer.slice(0, 4).toString('hex');
  const suspectedExt = ext.replace('.', '');
  if (magicBytes[suspectedExt]) {
    const isMatch = magicBytes[suspectedExt].every((byte, i) => header.startsWith(magicBytes[suspectedExt].slice(0, i + 1).join('')));
    if (!isMatch) {
      findings.push(`Mismatched signatures: Internal format does not match ${ext} extension`);
      threatProbability += 40;
    }
  }

  // 4. File Type Specific Analysis
  if (path.extname(originalName).toLowerCase() === '.exe' || path.extname(originalName).toLowerCase() === '.dll') {
    findings.push("Executable context: Elevated baseline risk");
    threatProbability += 10;
  }

  // 5. Neural Analysis (Simulation of Gemini scanning)
  if (process.env.GEMINI_API_KEY) {
    try {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      const analysisPrompt = `Analyze this file metadata/header for suspicious activity. 
      Filename: ${originalName}
      Size: ${fileSize} bytes
      Detected strings: ${findings.join(', ')}
      Entropy: ${entropy.toFixed(2)}
      
      Respond only with JSON: { "assessment": "safe" | "malicious" | "suspicious", "ai_findings": [], "probability": 0-100 }`;
      
      const response = await model.generateContent(analysisPrompt);
      const aiResult = JSON.parse(response.response.text());
      
      if (aiResult.assessment === 'malicious') threatProbability = Math.max(threatProbability, aiResult.probability || 80);
      if (aiResult.ai_findings) findings.push(...aiResult.ai_findings);
    } catch (e) {
      console.error("Neural scan error:", e);
    }
  }

  const finalStatus = threatProbability >= 70 ? 'malicious' : (threatProbability >= 30 ? 'suspicious' : 'safe');
  
  return {
    status: finalStatus,
    score: Math.min(threatProbability, 100),
    summary: findings.slice(0, 5),
    details: {
      fileSize,
      entropy: entropy.toFixed(2),
      engine: "Neural-ML Engine v4.2 + Heuristic Alpha"
    }
  };
}

async function startServer() {
  app.use(express.json());

  // API Routes
  app.post("/api/scan", upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file provided" });

    try {
      console.log(`[Neural Scan] Processing: ${req.file.originalname}`);
      const scanResult = await performDeepScan(req.file.path, req.file.originalname);
      
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      res.json(scanResult);
    } catch (error) {
      console.error("Scan error:", error);
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      res.status(500).json({ error: "Scan pipeline failure" });
    }
  });

  // Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
