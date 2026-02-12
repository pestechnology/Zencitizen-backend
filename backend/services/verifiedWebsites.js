/**
 * Verified Website Scraper
 * Fetches data from trusted government and verified private websites
 */

import axios from "axios";
import * as cheerio from "cheerio";

/**
 * List of verified website sources
 * Includes government and trusted private websites
 */
export const verifiedWebsites = {
  passport: [
    "https://www.passportindia.gov.in/",
    "https://diplomatic-visa.gov.in/",
    "https://indianvisaonline.gov.in/"
  ],
  voter_id: [
    "https://eci.gov.in/",
    "https://nvsp.in/",
    "https://www.indiastack.org/"
  ],
  driving_license: [
    "https://parivahan.gov.in/",
    "https://sarathi.parivahan.gov.in/",
    "https://vahan.nic.in/"
  ],
  aadhaar: [
    "https://uidai.gov.in/",
    "https://myaadhaar.uidai.gov.in/"
  ],
  pan: [
    "https://www.nsdl.co.in/",
    "https://eportal.incometax.gov.in/",
    "https://panweb.tin.nsdl.com/"
  ],
  ration_card: [
    "https://pds.nic.in/",
    "https://fcs.nic.in/"
  ],
  property_registration: [
    "https://www.igrsup.gov.in/",
    "https://mahabhumi.maharashtra.gov.in/",
    "https://cdrafco.karnataka.gov.in/"
  ]
};

/**
 * Is the domain verified/trustworthy?
 */
export function isDomainVerified(url) {
  try {
    const domain = new URL(url).hostname;

    // Government domains
    const govDomains = [".gov.in", ".nic.in", ".ac.in"];
    if (govDomains.some((gd) => domain.includes(gd))) return true;

    // Verified private organizations
    const verifiedPrivate = ["wikipedia.org", "wikidata.org"];
    if (verifiedPrivate.some((vp) => domain.includes(vp))) return true;

    // Check against our verified list
    for (const sources of Object.values(verifiedWebsites)) {
      if (sources.some((s) => s.includes(domain))) return true;
    }

    return false;
  } catch (error) {
    return false;
  }
}

/**
 * Scrape content from verified websites
 */
export async function scrapeVerifiedWebsite(url, maxRetries = 2) {
  if (!isDomainVerified(url)) {
    console.log(`Domain not verified: ${url}`);
    return null;
  }

  let lastError = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const { data } = await axios.get(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          "Accept-Language": "en-US,en;q=0.9"
        },
        timeout: 10000
      });

      const $ = cheerio.load(data);

      // Extract main content
      const paragraphs = [];
      const headings = [];

      // Get headings
      $("h1, h2, h3").each((i, el) => {
        const text = $(el).text().trim();
        if (text.length > 5) headings.push(text);
      });

      // Get paragraphs with minimum length
      $("p").each((i, el) => {
        const text = $(el).text().trim();
        if (text.length > 80) paragraphs.push(text);
      });

      // Get list items
      const listItems = [];
      $("li").each((i, el) => {
        const text = $(el).text().trim();
        if (text.length > 10) listItems.push(text);
      });

      const content = [
        headings.join("\n"),
        paragraphs.slice(0, 15).join("\n\n"),
        listItems.slice(0, 10).join("\n")
      ]
        .filter(Boolean)
        .join("\n\n");

      if (!content) {
        throw new Error("No content extracted");
      }

      return {
        url,
        content: content.substring(0, 3000),
        title: $("title").text() || "Verified Source",
        headings,
        success: true
      };
    } catch (error) {
      lastError = error;
      console.error(
        `Scrape attempt ${attempt + 1} failed for ${url}:`,
        error.message
      );

      if (attempt < maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  }

  console.error(`Failed to scrape ${url}:`, lastError?.message);
  return null;
}

/**
 * Get verified sources for a service
 */
export async function getVerifiedSources(serviceSlug) {
  const sites = verifiedWebsites[serviceSlug] || [];

  if (sites.length === 0) {
    return null;
  }

  const results = [];

  for (const url of sites) {
    const scraped = await scrapeVerifiedWebsite(url);
    if (scraped) {
      results.push(scraped);
    }
  }

  if (results.length === 0) {
    return null;
  }

  return {
    source: "verified_websites",
    confidence: 0.85,
    websites: results,
    combinedContent: results
      .map(
        (r) =>
          `\n[From ${new URL(r.url).hostname}]:\n${r.title}\n${r.content}\n`
      )
      .join("\n")
  };
}
