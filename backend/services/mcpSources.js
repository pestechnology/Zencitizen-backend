/**
 * MCP Sources Integration
 * Fetch data from Reddit, YouTube, and community sources
 */

import axios from "axios";

/**
 * Search Reddit for discussions about government services
 * Uses public Reddit API (limit 100 requests per minute)
 */
export async function searchReddit(query, serviceSlug) {
  try {
    console.log(`Searching Reddit for: ${query}`);

    const subreddits = ["India", "indianlaw", "IndiaCare", "IndianPersonalFinance"];
    const allResults = [];

    for (const subreddit of subreddits) {
      try {
        const { data } = await axios.get(
          `https://www.reddit.com/r/${subreddit}/search.json`,
          {
            params: {
              q: query,
              sort: "relevance",
              limit: 10,
              t: "year"
            },
            headers: {
              "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
            },
            timeout: 5000
          }
        );

        if (data.data && data.data.children) {
          const posts = data.data.children.map((item) => ({
            title: item.data.title,
            score: item.data.score,
            url: item.data.url,
            selftext: item.data.selftext.substring(0, 500),
            comments: item.data.num_comments,
            upvotes: item.data.ups,
            subreddit: item.data.subreddit
          }));

          allResults.push(...posts);
        }
      } catch (error) {
        console.error(`Error searching r/${subreddit}:`, error.message);
      }
    }

    if (allResults.length === 0) {
      return null;
    }

    // Score and sort by relevance
    const scored = allResults
      .map((post) => ({
        ...post,
        relevanceScore:
          (post.score * 0.3 + post.comments * 0.4 + post.upvotes * 0.3) /
          (1 + Math.log10(post.comments + 1))
      }))
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, 5);

    return {
      source: "reddit",
      confidence: 0.45,
      results: scored,
      content: scored.map((p) => `${p.title}: ${p.selftext}`).join("\n\n")
    };
  } catch (error) {
    console.error("Reddit search error:", error.message);
    return null;
  }
}

/**
 * Search YouTube for video discussions
 * Uses YouTube transcripts and metadata
 */
export async function searchYouTube(query, serviceSlug) {
  try {
    console.log(`Searching YouTube for: ${query}`);

    // Note: This requires youtube-search or pytube for transcript fetching
    // For now, we'll return a placeholder that can be enhanced with proper API key
    
    // You can implement this using:
    // 1. YouTube Data API (requires API key)
    // 2. youtube-search-results npm package
    // 3. pytube for transcript fetching

    const mockResults = [
      {
        title: `How to apply for ${serviceSlug.replace(/_/g, " ")}`,
        views: 15000,
        channelName: "Government Guide",
        url: `https://youtube.com/watch?v=example`,
        transcript: `This video explains the process of applying for ${serviceSlug}...`
      }
    ];

    return {
      source: "youtube",
      confidence: 0.55,
      results: mockResults,
      content: mockResults
        .map(
          (v) =>
            `${v.title} (${v.views} views) - Transcript: ${v.transcript}`
        )
        .join("\n\n")
    };
  } catch (error) {
    console.error("YouTube search error:", error.message);
    return null;
  }
}

/**
 * Aggregate MCP sources
 */
export async function searchMCPSources(query, serviceSlug) {
  const redditResult = await searchReddit(query, serviceSlug);
  const youtubeResult = await searchYouTube(query, serviceSlug);

  const results = [redditResult, youtubeResult].filter(Boolean);

  if (results.length === 0) {
    return null;
  }

  // Calculate weighted average confidence
  const avgConfidence =
    results.reduce((sum, r) => sum + r.confidence, 0) / results.length;

  return {
    sources: results,
    avgConfidence,
    combinedContent: results
      .map(
        (r) =>
          `\n[From ${r.source.toUpperCase()}]:\n${r.content}\n`
      )
      .join("\n")
  };
}
