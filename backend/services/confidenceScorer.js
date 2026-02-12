/**
 * Confidence Scoring System
 * Evaluates reliability of guidance data from different sources
 */

export function scoreInternalGuide(guide) {
  if (!guide) return 0;

  let score = 0.7; // Base score for internal guides

  // Boost for complete information
  if (guide.overview) score += 0.05;
  if (guide.eligibility) score += 0.05;
  if (guide.documents && guide.documents.length > 0) score += 0.05;
  if (guide.steps && guide.steps.length > 0) score += 0.05;
  if (guide.fees) score += 0.02;
  if (guide.processingTime) score += 0.02;
  if (guide.officialLinks && guide.officialLinks.length > 0) score += 0.01;

  // Boost for recent updates
  if (guide.lastUpdated) {
    const daysOld = (Date.now() - new Date(guide.lastUpdated)) / (1000 * 60 * 60 * 24);
    if (daysOld < 30) score += 0.05;
    else if (daysOld < 90) score += 0.02;
  }

  return Math.min(score, 1.0);
}

export function scoreOfficialSource(data, serviceUrl) {
  if (!data) return 0;

  let score = 0.85; // Base score for official government sources

  // Boost for official domain
  if (serviceUrl && (serviceUrl.includes(".gov.in") || serviceUrl.includes(".nic"))) {
    score += 0.1;
  }

  // Check data completeness
  const fields = ["title", "overview", "eligibility", "documents", "steps", "fees"];
  const filledFields = fields.filter(f => data[f]).length;
  score += (filledFields / fields.length) * 0.05;

  return Math.min(score, 1.0);
}

export function scoreMCPSource(data, source) {
  // Community sources have lower baseline confidence
  let score = 0.4;

  // Boost based on source
  if (source === "reddit" && data.upvotes > 50) score += 0.2;
  if (source === "youtube" && data.views > 10000) score += 0.15;
  if (data.verified) score += 0.2;

  return Math.min(score, 1.0);
}

export function getConfidenceLevel(score) {
  if (score >= 0.85) return "High";
  if (score >= 0.6) return "Medium";
  return "Low";
}

/**
 * Determine if we should skip external sources
 */
export function shouldSkipExternal(internalConfidence) {
  return internalConfidence >= 0.9;
}
