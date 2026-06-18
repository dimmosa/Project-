const StudentAssignment = require('../models/student_assignment.model');
const StudentSchedule = require('../models/student_schedule.model');
const { sendNotification } = require('../utils/notificationHelper');
const OpenAI = require('openai');
const pdfParse = require('pdf-parse');
const fs = require('fs');
const path = require('path');
const mammoth = require('mammoth');

// Initialize Groq client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.GROQ_API_URL || "https://api.groq.com/openai/v1",
});

const GROQ_MODEL = "llama-3.1-8b-instant";
const VISION_MODEL = "llama-3.2-11b-vision-preview";

// Helper function to extract text from different file types
const extractTextFromFile = async (filePath, fileType) => {
  try {
    const fullPath = path.resolve(filePath);
    const stats = fs.statSync(fullPath);
    const fileSizeKB = (stats.size / 1024).toFixed(2);

    // PDF Files
    if (fileType === "application/pdf") {
      try {
        const dataBuffer = fs.readFileSync(fullPath);
        const data = await pdfParse(dataBuffer);
        let cleanText = data.text.replace(/\s+/g, " ").trim();

        if (cleanText.length >= 50) {
          const limitedText = cleanText.length > 4000 ? cleanText.substring(0, 4000) + "..." : cleanText;
          return `PDF Document (Text Extracted): ${path.basename(filePath)}\nSize: ${fileSizeKB} KB\nContent: ${limitedText}`;
        } else {
          // Minimal text, could be scanned
          return await extractTextWithOCR(fullPath, fileSizeKB, data.numpages || 1);
        }
      } catch (err) {
        console.error("pdf-parse failed, falling back to OCR:", err);
        return await extractTextWithOCR(fullPath, fileSizeKB, 1);
      }
    }
    // Image Files
    else if (fileType.includes("image/")) {
      const buffer = fs.readFileSync(fullPath);
      const base64 = buffer.toString("base64");
      return { type: "image", base64, mime: fileType, size: fileSizeKB };
    }
    // Word Documents
    else if (fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || fileType === "application/msword") {
      try {
        const result = await mammoth.extractRawText({ path: fullPath });
        let cleanText = result.value.replace(/\s+/g, " ").trim();
        if (cleanText.length > 4000) cleanText = cleanText.substring(0, 4000) + "...";
        return `Word Document: ${path.basename(filePath)}\nContent: ${cleanText}`;
      } catch (err) {
        console.error("Mammoth parsing failed:", err);
        return `Word Document: ${path.basename(filePath)} - Parsing error`;
      }
    }
    // Text/JSON Files
    else if (fileType.includes("text/") || fileType === "application/json") {
      let content = fs.readFileSync(fullPath, "utf8");
      if (content.length > 4000) content = content.substring(0, 4000) + "...";
      return `Document: ${path.basename(filePath)}\nContent: ${content}`;
    }
    // Other
    else {
      return `Document: ${path.basename(filePath)}\nType: ${fileType}\nNote: Binary file. Insights will be based on metadata.`;
    }
  } catch (error) {
    console.error("Extraction error:", error);
    return `Document: ${path.basename(filePath)} - Error reading content`;
  }
};

// OCR fallback
const extractTextWithOCR = async (fullPath, fileSizeKB, numPages) => {
  try {
    const Tesseract = require('tesseract.js');
    const { pdf } = await import('pdf-to-img');
    
    const document = await pdf(fullPath, { scale: 2.0 });
    let allText = "";
    let i = 1;
    const maxPages = Math.min(numPages, 5); // Limit for performance

    for await (const imageBuffer of document) {
      if (i > maxPages) break;
      const { data: { text } } = await Tesseract.recognize(imageBuffer, "eng");
      allText += text + "\n";
      i++;
    }

    const cleanText = allText.replace(/\s+/g, " ").trim();
    const limitedText = cleanText.length > 4000 ? cleanText.substring(0, 4000) + "..." : cleanText;
    
    return `PDF (OCR Extracted): ${path.basename(fullPath)}\nSize: ${fileSizeKB} KB\nContent: ${limitedText}`;
  } catch (err) {
    console.error("OCR failed:", err);
    return `PDF: ${path.basename(fullPath)} (OCR Failed)`;
  }
};

const studentAssignmentController = {
  getAssignments: async (req, res) => {
    try {
      const assignments = await StudentAssignment.findAllByUserId(req.user.id);
      res.json(assignments);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  analyzeAssignment: async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const { deadline } = req.body;
      const extracted = await extractTextFromFile(req.file.path, req.file.mimetype);
      const existingSchedule = await StudentSchedule.findAllByUserId(req.user.id);

      const messages = [
        {
          role: "system",
          content: "You are an AI study assistant. Analyze the assignment and provide a structured JSON response. Always return ONLY valid JSON."
        },
        { role: "user", content: [] }
      ];

      const prompt = `
        Analyze this assignment.
        Deadline: ${deadline}
        Schedule: ${JSON.stringify(existingSchedule.map(s => ({ day: s.date, start: s.start_time, end: s.end_time })))}
        
        Return exactly this JSON format:
        {
          "title": "Short title of assignment",
          "course": "Course name/code",
          "aiBrief": "5-10 sentences overview of what needs to be done",
          "effort": "Estimated hours (e.g. '5-7 Hours')",
          "requirements": ["List of 3-5 core tasks"],
          "suggestedSlots": [
            {
              "date": "YYYY-MM-DD",
              "startTime": "HH:MM",
              "endTime": "HH:MM",
              "reason": "Why this slot was chosen"
            }
          ],
          "priority": "high/medium/low"
        }
        IMPORTANT: Divide the total estimated effort into multiple smaller slots (1-3 hours each) across different days leading up to the deadline. Do NOT suggest one long slot. Max 3 slots total.
        Ensure all suggestedSlots are BEFORE the deadline and do not conflict with existing schedule.
      `;

      if (typeof extracted === 'object' && extracted.type === 'image') {
        messages[1].content = [
          { type: "text", text: prompt },
          { type: "image_url", image_url: { url: `data:${extracted.mime};base64,${extracted.base64}` } }
        ];
      } else {
        messages[1].content = `${prompt}\n\nContent: ${extracted}`;
      }

      const completion = await openai.chat.completions.create({
        messages,
        model: (typeof extracted === 'object' && extracted.type === 'image') ? VISION_MODEL : GROQ_MODEL,
        response_format: { type: "json_object" }
      });

      const analysis = JSON.parse(completion.choices[0].message.content);
      res.json({ ...analysis, pdfUrl: `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}` });

    } catch (err) {
      console.error("Analysis error:", err);
      res.status(500).json({ message: err.message });
    }
  },

  saveAndSchedule: async (req, res) => {
    try {
      const { title, course, courseId, dueDate, status, priority, aiBrief, effort, requirements, pdfUrl, suggestedSlots } = req.body;
      const assignment = await StudentAssignment.create({
        userId: req.user.id,
        title, course, courseId, dueDate, status, priority, aiBrief, effort, requirements,
        scheduledSlot: suggestedSlots.map(s => `${s.date}, ${s.startTime} - ${s.endTime}`).join('; '),
        pdfUrl
      });

      for (const slot of suggestedSlots) {
        await StudentSchedule.create({
          userId: req.user.id,
          title: `Assignment: ${title}`,
          type: 'assignment',
          date: slot.date,
          startTime: slot.startTime,
          endTime: slot.endTime,
          location: 'Personal Study',
          course,
          description: aiBrief,
          priority
        });
      }
      
      await sendNotification(req.app, {
        userId: req.user.id,
        type: 'deadline',
        title: 'Assignment Saved & Scheduled',
        message: `Your assignment "${title}" has been added and AI has scheduled ${suggestedSlots.length} study slots for you.`,
        priority: 'medium'
      });

      res.status(201).json(assignment);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  updateStatus: async (req, res) => {
    try {
      const updated = await StudentAssignment.updateStatus(req.params.id, req.user.id, req.body.status);
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  deleteAssignment: async (req, res) => {
    try {
      await StudentAssignment.delete(req.params.id, req.user.id);
      res.json({ message: 'Deleted' });
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
};

module.exports = studentAssignmentController;
