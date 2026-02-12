/**
 * Guidance Engine - Orchestrates tool retrieval with priority ordering
 * Priority: Internal KB → Official Sources → MCP Sources
 */

import Guide from "../models/Guide.js";
import { searchServiceRegistry, getServiceBySlug } from "./serviceRegistry.js";
import {
  scoreInternalGuide,
  scoreOfficialSource,
  scoreMCPSource,
  getConfidenceLevel,
  shouldSkipExternal
} from "./confidenceScorer.js";
import axios from "axios";
import * as cheerio from "cheerio";
import { searchMCPSources } from "./mcpSources.js";
import { getVerifiedSources } from "./verifiedWebsites.js";
import { generateComprehensiveGuide } from "./chatgptSynthesis.js";

/**
 * Step 1: Search Service Registry
 */
export function step1_SearchRegistry(userQuery) {
  const match = searchServiceRegistry(userQuery);

  if (!match) {
    return {
      status: "no_match",
      message: "Service not found in registry"
    };
  }

  return {
    status: "found",
    slug: match.slug,
    name: match.name,
    queryConfidence: match.confidence
  };
}

/**
 * Step 2: Try to get guide from MongoDB
 */
export async function step2_GetInternalGuide(slug, state = null) {
  try {
    const guide = await Guide.findOne({ category: slug.toLowerCase() });

    if (!guide) {
      return {
        status: "not_found",
        guide: null,
        confidence: 0
      };
    }

    const confidence = scoreInternalGuide(guide);

    return {
      status: "found",
      guide,
      confidence,
      confidenceLevel: getConfidenceLevel(confidence),
      source: "internal"
    };
  } catch (error) {
    console.error("Internal guide lookup error:", error);
    return {
      status: "error",
      guide: null,
      confidence: 0
    };
  }
}

/**
 * Step 3: Fetch from official government website
 */
export async function step3_FetchOfficialSource(serviceSlug) {
  try {
    const service = getServiceBySlug(serviceSlug);

    if (!service || !service.officialUrl) {
      return {
        status: "no_official_url",
        data: null,
        confidence: 0
      };
    }

    const { data } = await axios.get(service.officialUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
      },
      timeout: 10000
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

    if (!content) {
      return {
        status: "no_content",
        data: null,
        confidence: 0
      };
    }

    const confidence = scoreOfficialSource({ content }, service.officialUrl);

    return {
      status: "fetched",
      data: { service, rawContent: content },
      confidence,
      confidenceLevel: getConfidenceLevel(confidence),
      source: "official"
    };
  } catch (error) {
    console.error("Official source fetch error:", error.message);
    return {
      status: "error",
      data: null,
      confidence: 0
    };
  }
}

/**
 * Step 4: Search MCP sources (community - Reddit, YouTube)
 */
export async function step4_SearchMCPSources(query, serviceSlug) {
  try {
    console.log(`Searching MCP sources for: ${query}`);

    const mcpResult = await searchMCPSources(query, serviceSlug);

    if (!mcpResult) {
      return {
        status: "no_results",
        data: null,
        confidence: 0,
        source: "mcp"
      };
    }

    return {
      status: "found",
      data: mcpResult,
      confidence: mcpResult.avgConfidence,
      source: "mcp",
      confidenceLevel: getConfidenceLevel(mcpResult.avgConfidence)
    };
  } catch (error) {
    console.error("MCP source search error:", error.message);
    return {
      status: "error",
      data: null,
      confidence: 0,
      source: "mcp"
    };
  }
}

/**
 * Step 5: Search verified websites
 */
export async function step5_SearchVerifiedWebsites(serviceSlug) {
  try {
    console.log(`Searching verified websites for: ${serviceSlug}`);

    const verifiedResult = await getVerifiedSources(serviceSlug);

    if (!verifiedResult) {
      return {
        status: "no_results",
        data: null,
        confidence: 0,
        source: "verified_websites"
      };
    }

    return {
      status: "found",
      data: verifiedResult,
      confidence: verifiedResult.confidence,
      source: "verified_websites",
      confidenceLevel: getConfidenceLevel(verifiedResult.confidence)
    };
  } catch (error) {
    console.error("Verified websites search error:", error.message);
    return {
      status: "error",
      data: null,
      confidence: 0,
      source: "verified_websites"
    };
  }
}

/**
 * Step 6: Synthesize all sources with ChatGPT
 */
export async function step6_SynthesizeWithChatGPT(
  serviceSlug,
  internalGuide,
  internalConfidence,
  officialContent,
  verifiedWebsitesData,
  mcpSourcesData
) {
  try {
    console.log(`Synthesizing sources for: ${serviceSlug}`);

    const synthesized = await generateComprehensiveGuide(
      serviceSlug,
      internalGuide,
      mcpSourcesData,
      verifiedWebsitesData,
      officialContent
    );

    if (!synthesized) {
      return null;
    }

    return {
      synthesis: synthesized.synthesized,
      sourceCount: synthesized.sourceCount,
      confidence: synthesized.confidence
    };
  } catch (error) {
    console.error("ChatGPT synthesis error:", error.message);
    return null;
  }
}

/**
 * Main Guidance Engine
 * Follows strict retrieval priority and returns structured response
 * Priority: Internal KB → Official → Verified Websites → Community Sources
 */
export async function getGuidance(userQuestion, state = null) {
  try {
    // Step 1: Identify service
    const registryResult = step1_SearchRegistry(userQuestion);

    if (registryResult.status === "no_match") {
      return {
        status: "insufficient_data",
        recommendation: "Service not found. Please verify the service name."
      };
    }

    const serviceSlug = registryResult.slug;
    const serviceName = registryResult.name;

    // Step 2: Try internal knowledge base first
    const internalResult = await step2_GetInternalGuide(serviceSlug, state);

    if (
      internalResult.status === "found" &&
      internalResult.confidence >= 0.9
    ) {
      // High confidence internal guide - still gather other sources for comprehensive response
      const officialResult = await step3_FetchOfficialSource(serviceSlug);
      const verifiedResult = await step5_SearchVerifiedWebsites(serviceSlug);
      const mcpResult = await step4_SearchMCPSources(userQuestion, serviceSlug);

      // Synthesize with ChatGPT if we have multiple sources
      const synthesis = await step6_SynthesizeWithChatGPT(
        serviceSlug,
        internalResult.guide,
        internalResult.confidence,
        officialResult.status === "fetched" ? officialResult.data.rawContent : null,
        verifiedResult.status === "found" ? verifiedResult.data : null,
        mcpResult.status === "found" ? mcpResult.data : null
      );

      return buildEnhancedResponse(
        "hybrid",
        internalResult.guide,
        internalResult.confidence,
        serviceName,
        state,
        synthesis,
        {
          official: officialResult,
          verified: verifiedResult,
          community: mcpResult
        }
      );
    }

    // Step 3: Fetch from official source
    const officialResult = await step3_FetchOfficialSource(serviceSlug);

    // Step 5: Fetch from verified websites (in parallel with official)
    const verifiedResult = await step5_SearchVerifiedWebsites(serviceSlug);

    // Step 4: Search community sources (in parallel)
    const mcpResult = await step4_SearchMCPSources(userQuestion, serviceSlug);

    // Try to synthesize all available sources
    let synthesis = null;
    if (
      internalResult.status === "found" ||
      officialResult.status === "fetched" ||
      verifiedResult.status === "found" ||
      mcpResult.status === "found"
    ) {
      synthesis = await step6_SynthesizeWithChatGPT(
        serviceSlug,
        internalResult.status === "found" ? internalResult.guide : null,
        internalResult.status === "found" ? internalResult.confidence : 0,
        officialResult.status === "fetched" ? officialResult.data.rawContent : null,
        verifiedResult.status === "found" ? verifiedResult.data : null,
        mcpResult.status === "found" ? mcpResult.data : null
      );
    }

    // Return best available response
    if (internalResult.status === "found") {
      return buildEnhancedResponse(
        "hybrid",
        internalResult.guide,
        internalResult.confidence,
        serviceName,
        state,
        synthesis,
        {
          official: officialResult,
          verified: verifiedResult,
          community: mcpResult
        }
      );
    }

    if (officialResult.status === "fetched") {
      return buildEnhancedResponse(
        "official_enhanced",
        officialResult.data,
        officialResult.confidence,
        serviceName,
        state,
        synthesis,
        {
          verified: verifiedResult,
          community: mcpResult
        }
      );
    }

    if (verifiedResult.status === "found") {
      return buildEnhancedResponse(
        "verified_enhanced",
        verifiedResult.data,
        verifiedResult.confidence,
        serviceName,
        state,
        synthesis,
        {
          community: mcpResult
        }
      );
    }

    if (mcpResult.status === "found") {
      return buildEnhancedResponse(
        "community",
        mcpResult.data,
        mcpResult.confidence,
        serviceName,
        state,
        synthesis,
        {}
      );
    }

    // No reliable data found
    return {
      status: "insufficient_data",
      recommendation: "Please verify directly with the concerned department."
    };
  } catch (error) {
    console.error("Guidance engine error:", error);
    return {
      status: "error",
      recommendation: "An error occurred. Please try again."
    };
  }
}

/**
 * Build enhanced response with synthesis and multiple sources
 */
function buildEnhancedResponse(
  source,
  data,
  confidence,
  serviceName,
  state,
  synthesis,
  additionalSources
) {
  const confidenceLevel = getConfidenceLevel(confidence);
  const sourceList = [source];
  const externalSources = [];

  // Determine primary answer
  let answer = "";
  let steps = [];
  let documents = [];
  let fees = null;
  let processingTime = null;
  let eligibility = null;
  let officialLinks = [];

  if (data && data.overview) {
    // Internal or hybrid guide
    answer = data.overview;
    steps = data.steps || [];
    documents = data.documents || [];
    fees = data.fees;
    processingTime = data.processingTime;
    eligibility = data.eligibility;
    officialLinks = data.officialLinks || [];
    externalSources.push(data.sourceUrl);
  } else if (data && data.rawContent) {
    // Official source
    answer = data.rawContent.substring(0, 300);
    externalSources.push(data.service.officialUrl);
  } else if (data && data.combinedContent) {
    // Verified or community source
    answer = data.combinedContent.substring(0, 300);
    if (data.websites) {
      externalSources.push(...data.websites.map((w) => w.url));
    }
  }

  // Add additional sources
  if (additionalSources) {
    if (additionalSources.official?.status === "fetched") {
      sourceList.push("official");
      externalSources.push(additionalSources.official.data.service.officialUrl);
    }
    if (additionalSources.verified?.status === "found") {
      sourceList.push("verified_websites");
      externalSources.push(
        ...additionalSources.verified.data.websites.map((w) => w.url)
      );
    }
    if (additionalSources.community?.status === "found") {
      sourceList.push("community");
    }
  }

  // Build response
  const response = {
    source: sourceList.join("+"),
    confidenceLevel,
    service: serviceName,
    state,
    answer,
    steps: steps.length > 0 ? steps : null,
    requiredDocuments: documents.length > 0 ? documents : null,
    fees,
    processingTime,
    eligibility,
    officialLinks: officialLinks.length > 0 ? officialLinks : null,
    externalSources: [...new Set(externalSources)],
    confidenceScore: confidence,
    sourcesUsed: sourceList,
    synthesisAvailable: synthesis ? true : false,
    lastVerified: new Date().toISOString()
  };

  // Add synthesis if available
  if (synthesis) {
    response.synthesis = synthesis.synthesis;
    response.synthesisConfidence = synthesis.confidence;
  }

  // Filter out null values
  return Object.fromEntries(
    Object.entries(response).filter(([, v]) => v !== null && v !== undefined)
  );
}

/**
 * Build structured response from internal guide
 */
function buildResponse(source, data, confidence, serviceName, state) {
  const confidenceLevel = getConfidenceLevel(confidence);

  if (source === "internal") {
    return {
      source: "internal",
      confidenceLevel,
      service: serviceName,
      state,
      answer: data.overview || "Information available",
      steps: data.steps || [],
      requiredDocuments: data.documents || [],
      fees: data.fees || null,
      processingTime: data.processingTime || null,
      eligibility: data.eligibility || null,
      officialLinks: data.officialLinks || [],
      lastVerified: data.lastUpdated || null,
      externalSources: [data.sourceUrl],
      confidenceScore: confidence
    };
  }

  if (source === "official") {
    return {
      source: "official",
      confidenceLevel,
      service: serviceName,
      state,
      answer: data.rawContent ? data.rawContent.substring(0, 200) : "Content fetched",
      steps: [],
      requiredDocuments: [],
      fees: null,
      processingTime: null,
      eligibility: null,
      officialLinks: [data.service.officialUrl],
      lastVerified: new Date().toISOString(),
      externalSources: [data.service.officialUrl],
      confidenceScore: confidence,
      rawContent: data.rawContent
    };
  }
}

/**
 * Build hybrid response combining internal and official sources
 */
function buildHybridResponse(
  internalGuide,
  officialData,
  internalConf,
  officialConf,
  serviceName,
  state
) {
  const avgConfidence = (internalConf + officialConf) / 2;
  const confidenceLevel = getConfidenceLevel(avgConfidence);

  return {
    source: "hybrid",
    confidenceLevel,
    service: serviceName,
    state,
    answer: internalGuide.overview || "Information available",
    steps: internalGuide.steps || [],
    requiredDocuments: internalGuide.documents || [],
    fees: internalGuide.fees || null,
    processingTime: internalGuide.processingTime || null,
    eligibility: internalGuide.eligibility || null,
    officialLinks: internalGuide.officialLinks || [],
    lastVerified: internalGuide.lastUpdated || null,
    externalSources: [
      internalGuide.sourceUrl,
      officialData.service.officialUrl
    ],
    confidenceScore: avgConfidence
  };
}
