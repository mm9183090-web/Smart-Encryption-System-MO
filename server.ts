import "dotenv/config";
import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import multer from "multer";
import fs from "fs";
import { execFile } from "child_process";

const app = express();
const PORT = 3000;

const CLAMSCAN_PATH = "C:/Program Files/ClamAV/clamscan.exe";

const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 50 * 1024 * 1024 },
});

if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

function scanWithClamAV(filePath: string): Promise<any> {
  return new Promise((resolve) => {
    console.log("Using ClamAV Path:", CLAMSCAN_PATH);
    console.log("File Path:", filePath);

    if (!fs.existsSync(CLAMSCAN_PATH)) {
      console.log("ClamAV not found, using heuristic scanner...");
      return resolve(null);
    }

    execFile(
      CLAMSCAN_PATH,
      [filePath],
      { timeout: 120000 },
      (error, stdout, stderr) => {

        const output = `${stdout}\n${stderr}`;

        console.log("ClamAV Output:", output);

        if (output.includes("FOUND")) {
          return resolve({
            status: "malicious",
            score: 95,
            summary: ["ClamAV detected malware signature"],

            details: {
              fileSize: fs.statSync(filePath).size,
              engine: "ClamAV Antivirus Engine",
              scanType: "Real Antivirus Scan",
              sandbox: "MALICIOUS",
              raw: output,
              clamavPath: CLAMSCAN_PATH,
            },
          });
        }

        if (output.includes("OK")) {
          return resolve({
            status: "safe",
            score: 0,
            summary: ["No malware detected by ClamAV"],

            details: {
              fileSize: fs.statSync(filePath).size,
              engine: "ClamAV Antivirus Engine",
              scanType: "Real Antivirus Scan",
              sandbox: "SAFE",
              raw: output,
              clamavPath: CLAMSCAN_PATH,
            },
          });
        }

        return resolve({
          status: "suspicious",
          score: 50,
          summary: ["ClamAV scan completed with unknown result"],

          details: {
            fileSize: fs.statSync(filePath).size,
            engine: "ClamAV Antivirus Engine",
            scanType: "Real Antivirus Scan",
            sandbox: "SUSPICIOUS",
            raw: output,
            clamavPath: CLAMSCAN_PATH,
          },
        });
      }
    );
  });
}

async function performDeepScan(
  filePath: string,
  originalName: string
) {

  const buffer = fs.readFileSync(filePath);

  const fileSize = fs.statSync(filePath).size;

  const findings: string[] = [];

  let threatProbability = 0;

  const suspiciousStrings = [
    "powershell",
    "exec(",
    "eval(",
    "base64_decode",
    "cmd.exe",
    "net user",
    "downloadstring",
    "system.reflection",
    "javascript:",
    "0xDEADC0DE",
    "hidden",
    "steal",
    "keylog",
  ];

  const content = buffer
    .toString("utf8", 0, Math.min(buffer.length, 1000000))
    .toLowerCase();

  let matches = 0;

  suspiciousStrings.forEach((str) => {
    if (content.includes(str)) {
      matches++;
      findings.push(`Heuristic match found: "${str}"`);
    }
  });

  if (matches > 0) {
    threatProbability += matches * 15;
  }

  const byteCounts = new Array(256).fill(0);

  for (let i = 0; i < buffer.length; i++) {
    byteCounts[buffer[i]]++;
  }

  let entropy = 0;

  for (let i = 0; i < 256; i++) {
    const p = byteCounts[i] / buffer.length;

    if (p > 0) {
      entropy -= p * Math.log2(p);
    }
  }

  if (entropy > 7.5) {
    findings.push(
      "High entropy detected: Potential obfuscation or packed payload"
    );

    threatProbability += 30;
  }

  const ext = path.extname(originalName).toLowerCase();

  const magicBytes: Record<string, string[]> = {
    exe: ["4d", "5a"],
    pdf: ["25", "50", "44", "46"],
    png: ["89", "50", "4e", "47"],
    zip: ["50", "4b", "03", "04"],
  };

  const header = buffer.slice(0, 4).toString("hex");

  const suspectedExt = ext.replace(".", "");

  if (magicBytes[suspectedExt]) {

    const expectedHeader =
      magicBytes[suspectedExt].join("");

    if (!header.startsWith(expectedHeader)) {

      findings.push(
        `Mismatched signatures: Internal format does not match ${ext} extension`
      );

      threatProbability += 40;
    }
  }

  if (ext === ".exe" || ext === ".dll") {

    findings.push(
      "Executable context: Elevated baseline risk"
    );

    threatProbability += 10;
  }

  if (process.env.OPENROUTER_API_KEY) {

    try {

      const analysisPrompt = `
Analyze this file metadata/header for suspicious activity.

Filename: ${originalName}
Size: ${fileSize} bytes
Detected strings: ${findings.join(", ")}
Entropy: ${entropy.toFixed(2)}

Respond only with JSON:
{
  "assessment": "safe" | "malicious" | "suspicious",
  "ai_findings": [],
  "probability": 0-100
}
`;

      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",

          headers: {
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            model: "openrouter/free",

            messages: [
              {
                role: "user",
                content: analysisPrompt,
              },
            ],
          }),
        }
      );

      const result = await response.json();

      console.log(
        "OpenRouter status:",
        response.status
      );

      console.log(
        "OpenRouter result:",
        JSON.stringify(result, null, 2)
      );

      const aiText =
        result.choices?.[0]?.message?.content || "{}";

      const cleanText =
        aiText.replace(/```json|```/g, "").trim();

      const aiResult = JSON.parse(cleanText);

      if (aiResult.assessment === "malicious") {

        threatProbability = Math.max(
          threatProbability,
          aiResult.probability || 80
        );
      }

      if (aiResult.ai_findings) {
        findings.push(...aiResult.ai_findings);
      }

    } catch (e) {

      console.error(
        "OpenRouter scan error:",
        e
      );
    }
  }

  const finalStatus =
    threatProbability >= 70
      ? "malicious"
      : threatProbability >= 30
      ? "suspicious"
      : "safe";

  return {

    status: finalStatus,

    score: Math.min(
      threatProbability,
      100
    ),

    summary:
      findings.length > 0
        ? findings.slice(0, 5)
        : ["No suspicious indicators found"],

    details: {
      fileSize,
      entropy: entropy.toFixed(2),
      engine:
        "Heuristic Scanning Engine + OpenRouter AI Analysis",
      scanType: "Deep Static Analysis",
      sandbox: finalStatus.toUpperCase(),
    },
  };
}

async function startServer() {

  app.use(express.json());

  app.post("/api/chat", async (req, res) => {

    try {

      const { message, history } = req.body;

      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",

          headers: {
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
          },

          body: JSON.stringify({

            model: "openrouter/free",

            messages: [

              {
                role: "system",

                content:
                  "You are a helpful cybersecurity assistant. Answer clearly and safely."
              },

              ...(history || []).map((msg: any) => ({
                role:
                  msg.role === "model"
                    ? "assistant"
                    : "user",

                content: msg.text
              })),

              {
                role: "user",
                content: message
              }
            ]
          }),
        }
      );

      const data = await response.json();

      console.log(
        "OpenRouter Chat Response:",
        data
      );

      const reply =
        data.choices?.[0]?.message?.content ||
        "AI response unavailable.";

      res.json({ reply });

    } catch (error) {

      console.error(
        "OpenRouter Chat Error:",
        error
      );

      res.status(500).json({
        reply: "AI response unavailable."
      });
    }
  });

  // =========================
  // URL SCAN ROUTE
  // =========================

  app.post("/api/scan-url", async (req, res) => {

    try {

      const { url } = req.body;

      if (!url) {
        return res.status(400).json({
          error: "No URL provided"
        });
      }

      // Import normalization function
      const { normalizeUrl, isValidUrl } = require('./server-utils.cjs');

      // Normalize the URL for consistent scanning
      const normalizedUrl = normalizeUrl(url);

      // Validate the normalized URL
      if (!isValidUrl(normalizedUrl)) {
        return res.status(400).json({
          error: "Invalid URL format. Please provide a valid HTTP or HTTPS URL."
        });
      }

      // Check if URL already exists in VirusTotal (reuse existing analysis)
      const urlId = Buffer.from(normalizedUrl).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
      const existingCheckResponse = await fetch(
        `https://www.virustotal.com/api/v3/urls/${urlId}`,
        {
          headers: {
            "x-apikey": process.env.VIRUSTOTAL_API_KEY || "",
          },
        }
      );

      let analysisId: string;
      let reportData: any;

      if (existingCheckResponse.ok) {
        // URL already exists, get the existing analysis
        const existingData = await existingCheckResponse.json();
        analysisId = existingData.data?.attributes?.last_analysis_stats ? urlId : null;

        if (analysisId) {
          // Use existing analysis data
          reportData = {
            data: {
              attributes: {
                stats: existingData.data.attributes.last_analysis_stats
              }
            }
          };
        }
      }

      if (!analysisId) {
        // Submit new URL for analysis
        const submitResponse = await fetch(
          "https://www.virustotal.com/api/v3/urls",
          {
            method: "POST",
            headers: {
              "x-apikey": process.env.VIRUSTOTAL_API_KEY || "",
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({ url: normalizedUrl }),
          }
        );

        const submitData = await submitResponse.json();

        if (!submitResponse.ok) {
          return res.status(500).json({
            error: "VirusTotal URL submission failed",
            details: submitData,
          });
        }

        analysisId = submitData.data?.id;

        if (!analysisId) {
          return res.status(500).json({
            error: "VirusTotal URL submission failed",
            details: submitData,
          });
        }

        // Wait for analysis to complete
        const reportResponse = await fetch(
          `https://www.virustotal.com/api/v3/analyses/${analysisId}`,
          {
            headers: {
              "x-apikey": process.env.VIRUSTOTAL_API_KEY || "",
            },
          }
        );

        reportData = await reportResponse.json();
      }

      const stats = reportData.data?.attributes?.stats || {};

      const malicious = stats.malicious || 0;
      const suspicious = stats.suspicious || 0;
      const harmless = stats.harmless || 0;

      // Improved malicious detection logic
      let status = "safe";
      let score = 0;

      if (malicious > 0) {
        status = "malicious";
        score = 90;
      } else if (suspicious > 0) {
        status = "suspicious";
        score = 50;
      } else if (malicious === 0 && suspicious === 0) {
        status = "safe";
        score = 0;
      }

      res.json({
        status,
        score,
        summary: [
          `Malicious engines: ${malicious}`,
          `Suspicious engines: ${suspicious}`,
          `Harmless engines: ${harmless}`,
        ],
        details: {
          engine: "VirusTotal URL Reputation Engine",
          originalUrl: url,
          normalizedUrl: normalizedUrl,
          malicious,
          suspicious,
          harmless,
        },
      });

    } catch (error) {

      console.error(
        "VirusTotal URL Scan Error:",
        error
      );

      res.status(500).json({
        error: "URL scan failed"
      });
    }
  });

  app.post(
    "/api/scan",
    upload.single("file"),

    async (req, res) => {

      if (!req.file) {
        return res
          .status(400)
          .json({
            error: "No file provided"
          });
      }

      try {

        console.log(
          `[Scan] Processing: ${req.file.originalname}`
        );

        const clamResult =
          await scanWithClamAV(req.file.path);

        let scanResult;

        if (clamResult) {

          scanResult = clamResult;

        } else {

          scanResult =
            await performDeepScan(
              req.file.path,
              req.file.originalname
            );
        }

        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }

        res.json(scanResult);

      } catch (error) {

        console.error(
          "Scan error:",
          error
        );

        if (
          req.file &&
          fs.existsSync(req.file.path)
        ) {
          fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
          error: "Scan pipeline failure"
        });
      }
    }
  );

  if (process.env.NODE_ENV !== "production") {

    const vite = await createViteServer({
      server: {
        middlewareMode: true
      },

      appType: "spa",
    });

    app.use(vite.middlewares);

  } else {

    const distPath =
      path.join(process.cwd(), "dist");

    app.use(express.static(distPath));

    app.get("*", (req, res) => {
      res.sendFile(
        path.join(distPath, "index.html")
      );
    });
  }

  app.listen(
    PORT,
    "0.0.0.0",

    () => {
      console.log(
        `Server running on http://localhost:${PORT}`
      );
    }
  );
}

startServer();