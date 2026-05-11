import * as cheerio from "cheerio";

export interface JobListing {
  title: string;
  company: string;
  location: string;
  link: string;
  source: string;
  posted?: string;
  description?: string;
}

const SEARCH_QUERIES = [
  "AI Business Analyst Canada",
  "AI Data Analyst Canada",
  "AI enabled jobs Canada",
  "Machine Learning Analyst Canada",
  "AI Product Analyst Canada",
  "Generative AI Analyst Canada",
];

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
};

async function scrapeIndeed(query: string): Promise<JobListing[]> {
  const jobs: JobListing[] = [];
  try {
    const searchUrl = `https://ca.indeed.com/jobs?q=${encodeURIComponent(query)}&l=Canada&sort=date`;
    const res = await fetch(searchUrl, { headers: HEADERS, redirect: "follow" });
    if (!res.ok) return jobs;
    const html = await res.text();
    const $ = cheerio.load(html);

    $(".job_seen_beacon, .resultContent, .jobsearch-ResultsList .result").each(
      (_i, el) => {
        const titleEl = $(el).find("h2.jobTitle a, .jobTitle a, a.jcs-JobTitle");
        const title = titleEl.text().trim();
        let link = titleEl.attr("href") || "";
        if (link && !link.startsWith("http")) {
          link = `https://ca.indeed.com${link}`;
        }
        const company = $(el)
          .find("[data-testid='company-name'], .companyName, .company")
          .first()
          .text()
          .trim();
        const location = $(el)
          .find("[data-testid='text-location'], .companyLocation, .location")
          .first()
          .text()
          .trim();
        const posted = $(el)
          .find(".date, .myJobsState, span.css-qvloho")
          .first()
          .text()
          .trim();

        if (title && link) {
          jobs.push({
            title,
            company: company || "Unknown",
            location: location || "Canada",
            link,
            source: "Indeed Canada",
            posted: posted || undefined,
          });
        }
      }
    );
  } catch (e) {
    console.error(`Indeed scrape error for "${query}":`, (e as Error).message);
  }
  return jobs;
}

async function scrapeLinkedInPublic(query: string): Promise<JobListing[]> {
  const jobs: JobListing[] = [];
  try {
    const searchUrl = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(query)}&location=Canada&sortBy=DD`;
    const res = await fetch(searchUrl, { headers: HEADERS, redirect: "follow" });
    if (!res.ok) return jobs;
    const html = await res.text();
    const $ = cheerio.load(html);

    $(".base-card, .job-search-card").each((_i, el) => {
      const titleEl = $(el).find(
        "h3.base-search-card__title, .base-search-card__title"
      );
      const title = titleEl.text().trim();
      let link =
        $(el).find("a.base-card__full-link").attr("href") ||
        $(el).find("a").first().attr("href") ||
        "";
      if (link) link = link.split("?")[0];
      const company = $(el)
        .find("h4.base-search-card__subtitle, .base-search-card__subtitle")
        .text()
        .trim();
      const location = $(el)
        .find(".job-search-card__location")
        .text()
        .trim();
      const posted = $(el)
        .find("time")
        .text()
        .trim();

      if (title && link) {
        jobs.push({
          title,
          company: company || "Unknown",
          location: location || "Canada",
          link,
          source: "LinkedIn",
          posted: posted || undefined,
        });
      }
    });
  } catch (e) {
    console.error(`LinkedIn scrape error for "${query}":`, (e as Error).message);
  }
  return jobs;
}

async function scrapeGoogleJobs(query: string): Promise<JobListing[]> {
  const jobs: JobListing[] = [];
  try {
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query + " jobs")}&ibp=htl;jobs&gl=ca`;
    const res = await fetch(searchUrl, { headers: HEADERS, redirect: "follow" });
    if (!res.ok) return jobs;
    const html = await res.text();
    const $ = cheerio.load(html);

    $("li.iFjolb, div.PwjeAc").each((_i, el) => {
      const title = $(el).find(".BjJfJf, .sH3zFd").text().trim();
      const company = $(el).find(".vNEEBe, .nJlQNd").text().trim();
      const location = $(el).find(".Qk80Jf, .pwO9Dc").text().trim();
      const posted = $(el).find(".SuWscb, .KKh3md").text().trim();

      if (title) {
        jobs.push({
          title,
          company: company || "Unknown",
          location: location || "Canada",
          link: `https://www.google.com/search?q=${encodeURIComponent(title + " " + company + " Canada job")}`,
          source: "Google Jobs",
          posted: posted || undefined,
        });
      }
    });
  } catch (e) {
    console.error(`Google scrape error for "${query}":`, (e as Error).message);
  }
  return jobs;
}

async function scrapeRemotive(): Promise<JobListing[]> {
  const jobs: JobListing[] = [];
  try {
    const res = await fetch(
      "https://remotive.com/api/remote-jobs?category=data&search=ai+analyst&limit=50",
      { headers: HEADERS }
    );
    if (!res.ok) return jobs;
    const data = (await res.json()) as {
      jobs: Array<{
        title: string;
        company_name: string;
        candidate_required_location: string;
        url: string;
        publication_date: string;
        description: string;
      }>;
    };
    for (const job of data.jobs || []) {
      const loc = (job.candidate_required_location || "").toLowerCase();
      if (
        loc.includes("canada") ||
        loc.includes("anywhere") ||
        loc.includes("worldwide") ||
        loc.includes("north america")
      ) {
        jobs.push({
          title: job.title,
          company: job.company_name,
          location: job.candidate_required_location || "Remote",
          link: job.url,
          source: "Remotive",
          posted: job.publication_date,
          description: stripHTML(job.description).slice(0, 200),
        });
      }
    }
  } catch (e) {
    console.error("Remotive error:", (e as Error).message);
  }
  return jobs;
}

async function scrapeAdzuna(): Promise<JobListing[]> {
  const jobs: JobListing[] = [];
  try {
    const queries = [
      "AI Business Analyst",
      "AI Data Analyst",
      "Machine Learning Analyst",
    ];
    for (const q of queries) {
      const searchUrl = `https://www.adzuna.ca/search?q=${encodeURIComponent(q)}&w=Canada&sd=down&sb=date`;
      const res = await fetch(searchUrl, {
        headers: HEADERS,
        redirect: "follow",
      });
      if (!res.ok) continue;
      const html = await res.text();
      const $ = cheerio.load(html);

      $("div.ui-job-card, article").each((_i, el) => {
        const titleEl = $(el).find("h2 a, .ui-job-card__title a, a[data-aid='job-title-link']");
        const title = titleEl.text().trim();
        let link = titleEl.attr("href") || "";
        if (link && !link.startsWith("http")) {
          link = `https://www.adzuna.ca${link}`;
        }
        const company = $(el)
          .find(".ui-job-card__company, [data-aid='company-name']")
          .text()
          .trim();
        const location = $(el)
          .find(".ui-job-card__location, [data-aid='job-location']")
          .text()
          .trim();

        if (title && link) {
          jobs.push({
            title,
            company: company || "Unknown",
            location: location || "Canada",
            link,
            source: "Adzuna Canada",
            posted: undefined,
          });
        }
      });
    }
  } catch (e) {
    console.error("Adzuna error:", (e as Error).message);
  }
  return jobs;
}

function stripHTML(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function deduplicateJobs(jobs: JobListing[]): JobListing[] {
  const seen = new Set<string>();
  return jobs.filter((job) => {
    const key = `${job.title.toLowerCase().slice(0, 40)}|${job.company.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function isRelevantJob(job: JobListing): boolean {
  const text = `${job.title} ${job.description || ""}`.toLowerCase();
  const aiKeywords = [
    "ai ",
    "artificial intelligence",
    "machine learning",
    "ml ",
    "data analyst",
    "business analyst",
    "deep learning",
    "nlp",
    "generative ai",
    "llm",
    "chatbot",
    "automation",
    "ai-enabled",
    "ai/ml",
    "data science",
    "analytics",
    "predictive",
    "neural",
    "computer vision",
    "natural language",
  ];
  return aiKeywords.some((kw) => text.includes(kw));
}

export async function scrapeAllJobs(): Promise<JobListing[]> {
  const results = await Promise.allSettled([
    ...SEARCH_QUERIES.slice(0, 3).map((q) => scrapeIndeed(q)),
    ...SEARCH_QUERIES.slice(0, 3).map((q) => scrapeLinkedInPublic(q)),
    ...SEARCH_QUERIES.slice(0, 2).map((q) => scrapeGoogleJobs(q)),
    scrapeRemotive(),
    scrapeAdzuna(),
  ]);

  let allJobs: JobListing[] = [];
  for (const result of results) {
    if (result.status === "fulfilled") {
      allJobs.push(...result.value);
    }
  }

  allJobs = deduplicateJobs(allJobs);
  allJobs = allJobs.filter(isRelevantJob);
  allJobs.sort((a, b) => {
    if (a.posted && b.posted) return b.posted.localeCompare(a.posted);
    if (a.posted) return -1;
    if (b.posted) return 1;
    return 0;
  });

  return allJobs;
}
