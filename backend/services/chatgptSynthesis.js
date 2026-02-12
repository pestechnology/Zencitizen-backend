/**
 * ChatGPT Synthesis Layer
 * Uses OpenAI to synthesize and verify information from multiple sources
 */

import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Synthesize information from multiple sources using ChatGPT
 * Extracts common patterns, verifies facts, identifies consensus
 */
export async function synthesizeFromSources(
  query,
  serviceSlug,
  sources
) {
  try {
    const sourceContent = sources
      .map(
        (s) =>
          `[Source: ${s.source}]\n${s.content}\n---\n`
      )
      .join("\n");

    const prompt = `
You are a government guide assistant. Synthesize and verify the following information from multiple sources about "${query}" related to "${serviceSlug}".

Sources:
${sourceContent}

Task:
1. Identify common information across sources (high consensus = trustworthy)
2. Flag conflicting information
3. Extract key facts about:
   - Eligibility criteria
   - Required documents
   - Fees and costs
   - Processing time
   - Steps/procedure
   - Common issues/tips

Output as structured JSON:
{
  "commonFacts": {
    "eligibility": "",
    "documents": [],
    "fees": "",
    "processingTime": "",
    "steps": [],
    "tips": []
  },
  "conflictingInfo": {
    "field": "source1 says X, source2 says Y"
  },
  "consensus": {
    "field": "confidence level (high/medium/low)"
  },
  "warnings": ["any important disclaimers"]
}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a government process verification assistant. Be precise, cite sources, and flag uncertainties."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 1500
    });

    const synthesized = completion.choices[0].message.content;

    try {
      // Try to parse as JSON
      const jsonMatch = synthesized.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      // If JSON parsing fails, return as structured response
      return {
        synthesis: synthesized,
        rawContent: true
      };
    }

    return synthesized;
  } catch (error) {
    console.error("ChatGPT synthesis error:", error.message);
    return null;
  }
}

/**
 * Verify a specific fact using ChatGPT
 */
export async function verifyFact(fact, context, serviceSlug) {
  try {
    const prompt = `
You are a government information verifier.

Service: ${serviceSlug}
Context: ${context}
Claim to verify: "${fact}"

Is this claim accurate for Indian government services? 
Respond with:
- "verified": true/false
- "confidence": 0.0-1.0
- "explanation": brief reason
- "sources": where this is typically found

Output as JSON only.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a government information verifier. Output JSON only."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.2,
      max_tokens: 300
    });

    const response = completion.choices[0].message.content;
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return null;
  } catch (error) {
    console.error("Fact verification error:", error.message);
    return null;
  }
}

/**
 * Generate a comprehensive guide by synthesizing all sources
 */
export async function generateComprehensiveGuide(
  serviceSlug,
  internalGuide,
  mcpSources,
  verifiedSites,
  officialContent
) {
  try {
    const allSources = [];

    if (internalGuide) {
      allSources.push({
        source: "internal_database",
        content: formatGuideContent(internalGuide),
        confidence: 0.95
      });
    }

    if (officialContent) {
      allSources.push({
        source: "official_government",
        content: officialContent,
        confidence: 0.9
      });
    }

    if (verifiedSites) {
      allSources.push({
        source: "verified_websites",
        content: verifiedSites.combinedContent,
        confidence: 0.85
      });
    }

    if (mcpSources) {
      allSources.push({
        source: "community_verified",
        content: mcpSources.combinedContent,
        confidence: 0.5
      });
    }

    if (allSources.length === 0) {
      return null;
    }

    const synthesized = await synthesizeFromSources(
      `How to apply for ${serviceSlug.replace(/_/g, " ")}`,
      serviceSlug,
      allSources
    );

    return {
      synthesized,
      sourceCount: allSources.length,
      confidence:
        allSources.reduce((sum, s) => sum + s.confidence, 0) /
        allSources.length
    };
  } catch (error) {
    console.error("Guide generation error:", error.message);
    return null;
  }
}

/**
 * Format internal guide to string
 */
function formatGuideContent(guide) {
  return `
Title: ${guide.title}
Overview: ${guide.overview}
Eligibility: ${guide.eligibility}
Documents: ${guide.documents?.join(", ")}
Fees: ${guide.fees}
Processing Time: ${guide.processingTime}
Steps: ${guide.steps?.join(" → ")}
`;
}
