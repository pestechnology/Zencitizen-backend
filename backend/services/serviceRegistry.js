/**
 * Service Registry - Centralized government service definitions
 * Maps user queries to serviceSlug, state awareness, and official sources
 */

export const serviceRegistry = {
  passport: {
    slug: "passport",
    name: "Indian Passport",
    aliases: ["passport", "ppt", "travel document"],
    category: "travel",
    officialUrl: "https://www.passportindia.gov.in/",
    authority: "Ministry of External Affairs",
    stateSpecific: false,
    feeVaries: true,
    processingTimeVaries: true,
    defaultFee: "₹1500",
    defaultProcessingTime: "7-14 days"
  },
  voter_id: {
    slug: "voter_id",
    name: "Voter ID (EPIC)",
    aliases: ["voter", "voter id", "epic", "electoral card"],
    category: "identity",
    officialUrl: "https://eci.gov.in/",
    authority: "Election Commission of India",
    stateSpecific: true,
    feeVaries: false,
    processingTimeVaries: false,
    defaultFee: "Free",
    defaultProcessingTime: "30-60 days"
  },
  driving_license: {
    slug: "driving_license",
    name: "Driving License",
    aliases: ["driving", "driving license", "dl", "license"],
    category: "transport",
    officialUrl: "https://parivahan.gov.in/",
    authority: "Ministry of Road Transport",
    stateSpecific: true,
    feeVaries: true,
    processingTimeVaries: true,
    defaultFee: "₹200-₹600",
    defaultProcessingTime: "10-30 days"
  },
  aadhaar: {
    slug: "aadhaar",
    name: "Aadhaar Card",
    aliases: ["aadhaar", "uid", "unique id"],
    category: "identity",
    officialUrl: "https://uidai.gov.in/",
    authority: "UIDAI (Unique Identification Authority of India)",
    stateSpecific: false,
    feeVaries: false,
    processingTimeVaries: false,
    defaultFee: "Free",
    defaultProcessingTime: "7-30 days"
  },
  pan: {
    slug: "pan",
    name: "PAN Card",
    aliases: ["pan", "permanent account number", "tax id"],
    category: "tax",
    officialUrl: "https://www.nsdl.co.in/",
    authority: "NSDL / Income Tax Department",
    stateSpecific: false,
    feeVaries: false,
    processingTimeVaries: false,
    defaultFee: "Free (via Aadhaar), ₹100-₹220 (Offline)",
    defaultProcessingTime: "1-3 days"
  },
  ration_card: {
    slug: "ration_card",
    name: "Ration Card",
    aliases: ["ration", "ration card", "food security"],
    category: "welfare",
    officialUrl: null,
    authority: "State Civil Supplies Department",
    stateSpecific: true,
    feeVaries: true,
    processingTimeVaries: true,
    defaultFee: "₹0-₹50",
    defaultProcessingTime: "30-90 days"
  },
  property_registration: {
    slug: "property_registration",
    name: "Property Registration",
    aliases: ["property", "property registration", "land registry"],
    category: "legal",
    officialUrl: null,
    authority: "State Sub-Registrar Office",
    stateSpecific: true,
    feeVaries: true,
    processingTimeVaries: true,
    defaultFee: "1-4% of property value",
    defaultProcessingTime: "5-15 days"
  }
};

/**
 * Search service registry by query string
 * Returns matching service slug with confidence score
 */
export function searchServiceRegistry(query) {
  if (!query) return null;

  const lowerQuery = query.toLowerCase().trim();
  let bestMatch = null;
  let bestScore = 0;

  for (const [key, service] of Object.entries(serviceRegistry)) {
    // Exact slug match
    if (lowerQuery === service.slug) {
      return {
        slug: service.slug,
        confidence: 1.0,
        name: service.name
      };
    }

    // Check aliases
    for (const alias of service.aliases) {
      if (lowerQuery.includes(alias) || alias.includes(lowerQuery)) {
        const score = lowerQuery === alias ? 0.95 : 0.7;
        if (score > bestScore) {
          bestScore = score;
          bestMatch = {
            slug: service.slug,
            confidence: score,
            name: service.name
          };
        }
      }
    }
  }

  return bestMatch;
}

/**
 * Get service details by slug
 */
export function getServiceBySlug(slug) {
  return serviceRegistry[slug.toLowerCase()] || null;
}
