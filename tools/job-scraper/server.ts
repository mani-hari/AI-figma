import { scrapeAllJobs, type JobListing } from "./scraper";
import { renderHTML } from "./template";

const PORT = 8001;
let cachedJobs: JobListing[] = [];
let lastFetch = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 min

async function getJobs(forceRefresh = false): Promise<JobListing[]> {
  const now = Date.now();
  if (!forceRefresh && cachedJobs.length > 0 && now - lastFetch < CACHE_TTL) {
    return cachedJobs;
  }
  console.log("Fetching fresh job listings...");
  cachedJobs = await scrapeAllJobs();
  lastFetch = now;
  console.log(`Found ${cachedJobs.length} jobs`);
  return cachedJobs;
}

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === "/api/jobs") {
      const refresh = url.searchParams.get("refresh") === "true";
      const jobs = await getJobs(refresh);
      return new Response(JSON.stringify(jobs, null, 2), {
        headers: { "Content-Type": "application/json" },
      });
    }

    if (url.pathname === "/" || url.pathname === "/index.html") {
      const jobs = await getJobs();
      const html = renderHTML(jobs);
      return new Response(html, {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    return new Response("Not found", { status: 404 });
  },
});

console.log(`AI Job Scraper running at http://localhost:${PORT}`);

// Pre-fetch on startup
getJobs();
