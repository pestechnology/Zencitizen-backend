import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import Guide from "./models/Guide.js";
import { services } from "./config/services.js";
import { getGuidance } from "./services/guidanceEngine.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

/* ===============================
   MongoDB Connection
================================ */

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("MongoDB Error:", err));

/* ===============================
   Debug Route
================================ */

app.get("/debug-guides", async (req, res) => {
  try {
    const guides = await Guide.find();
    res.json(guides);
  } catch (error) {
    res.status(500).json({ error: "Debug error" });
  }
});

/* ===============================
   Chat Route (Zen Citizen AI)
   Uses guidance engine with confidence scoring
================================ */

app.post("/api/chat", async (req, res) => {
  try {
    const { question, state } = req.body;

    if (!question) {
      return res.status(400).json({ error: "Question is required" });
    }

    // Use the new guidance engine
    const guidance = await getGuidance(question, state);

    // Return structured JSON response
    res.json(guidance);

  } catch (error) {
    console.log(error);
    res.status(500).json({ 
      status: "error",
      recommendation: "An error occurred. Please try again."
    });
  }
});

/* ===============================
   Admin: Add Guide Endpoint
================================ */

app.post("/api/add-guide", async (req, res) => {
  try {
    const {
      title,
      category,
      overview,
      eligibility,
      documents,
      steps,
      fees,
      processingTime,
      officialLinks,
      sourceUrl
    } = req.body;

    if (!title || !category || !sourceUrl) {
      return res.status(400).json({
        error: "Title, category, and sourceUrl are required"
      });
    }

    const existing = await Guide.findOne({
      category: category.toLowerCase()
    });

    if (existing) {
      return res.json({
        message: "Guide already exists for this category."
      });
    }

    const newGuide = await Guide.create({
      title,
      category: category.toLowerCase(),
      overview,
      eligibility,
      documents,
      steps,
      fees,
      processingTime,
      officialLinks,
      sourceUrl
    });

    res.json({
      message: "Structured guide added successfully.",
      guide: newGuide
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Server error" });
  }
});

/* ===============================
   Start Server
================================ */

const PORT = 8000;

app.delete("/api/delete-guide/:category", async (req, res) => {
  try {
    const category = req.params.category.toLowerCase();

    const deleted = await Guide.findOneAndDelete({ category });

    if (!deleted) {
      return res.json({ message: "Guide not found." });
    }

    res.json({ message: "Guide deleted successfully." });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Server error" });
  }
});

import axios from "axios";
import * as cheerio from "cheerio";

app.post("/api/fetch-raw", async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    const { data } = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
      }
    });

    const $ = cheerio.load(data);

    const paragraphs = [];

    $("p").each((i, el) => {
      const text = $(el).text().trim();
      if (text.length > 80) {
        paragraphs.push(text);
      }
    });

    const content = paragraphs.slice(0, 20).join("\n\n");

    res.json({
      message: "Raw content fetched successfully",
      rawContent: content
    });

  } catch (error) {
    console.log(error.message);
    res.status(500).json({ error: "Failed to fetch content" });
  }
});
 
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post("/api/structure-content", async (req, res) => {
  try {
    const { rawContent, category } = req.body;

    if (!rawContent || !category) {
      return res.status(400).json({
        error: "rawContent and category are required"
      });
    }

    const prompt = `
Extract structured government guide information from the text below.

Return strictly in this JSON format:

{
  "title": "",
  "overview": "",
  "eligibility": "",
  "documents": [],
  "steps": [],
  "fees": "",
  "processingTime": ""
}

Text:
${rawContent}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a government process structuring assistant." },
        { role: "user", content: prompt }
      ]
    });

    const structured = completion.choices[0].message.content;

    res.json({
      message: "Structured successfully",
      structuredOutput: structured
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Structuring failed" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
