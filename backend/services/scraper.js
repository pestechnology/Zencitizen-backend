import axios from "axios";
import * as cheerio from "cheerio";

export async function realScraper(url, topic) {
  try {
    console.log("Real scraper triggered for:", topic);

    const { data } = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept-Language": "en-US,en;q=0.9"
      }
    });

    const $ = cheerio.load(data);

    const topicWords = topic.toLowerCase().split(" ");

    const relevantParagraphs = [];

    $("p").each((i, el) => {
      const text = $(el).text().trim().toLowerCase();

      if (text.length > 50) {
        for (let word of topicWords) {
          if (text.includes(word)) {
            relevantParagraphs.push($(el).text().trim());
            break;
          }
        }
      }
    });

    if (relevantParagraphs.length === 0) {
      console.log("No topic-specific content found.");
      return null;
    }

    const content = relevantParagraphs.slice(0, 8).join("\n\n");

    return {
      title: `${topic} Guide`,
      category: topic.toLowerCase(),
      content: content,
      sourceUrl: url
    };

  } catch (error) {
    console.log("Scraping error:", error.message);
    return null;
  }
}
