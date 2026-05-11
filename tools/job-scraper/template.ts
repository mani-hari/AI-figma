import type { JobListing } from "./scraper";

function escapeHTML(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function sourceColor(source: string): string {
  switch (source) {
    case "Indeed Canada":
      return "#2164f3";
    case "LinkedIn":
      return "#0077b5";
    case "Google Jobs":
      return "#34a853";
    case "Remotive":
      return "#4f46e5";
    case "Adzuna Canada":
      return "#e05d44";
    default:
      return "#6b7280";
  }
}

function categoryTag(title: string): { label: string; color: string } {
  const t = title.toLowerCase();
  if (t.includes("business analyst"))
    return { label: "AI Business Analyst", color: "#8b5cf6" };
  if (t.includes("data analyst") || t.includes("data science"))
    return { label: "AI Data Analyst", color: "#06b6d4" };
  if (t.includes("machine learning") || t.includes("ml "))
    return { label: "Machine Learning", color: "#f59e0b" };
  if (t.includes("product"))
    return { label: "AI Product", color: "#10b981" };
  return { label: "AI-Enabled", color: "#6366f1" };
}

function renderJobCard(job: JobListing): string {
  const cat = categoryTag(job.title);
  return `
    <div class="job-card">
      <div class="job-header">
        <div class="job-tags">
          <span class="tag source-tag" style="background:${sourceColor(job.source)}">${escapeHTML(job.source)}</span>
          <span class="tag cat-tag" style="background:${cat.color}">${escapeHTML(cat.label)}</span>
        </div>
        ${job.posted ? `<span class="posted">${escapeHTML(job.posted)}</span>` : ""}
      </div>
      <h3 class="job-title">
        <a href="${escapeHTML(job.link)}" target="_blank" rel="noopener noreferrer">${escapeHTML(job.title)}</a>
      </h3>
      <div class="job-meta">
        <span class="company">${escapeHTML(job.company)}</span>
        <span class="separator">&bull;</span>
        <span class="location">${escapeHTML(job.location)}</span>
      </div>
      ${job.description ? `<p class="job-desc">${escapeHTML(job.description)}...</p>` : ""}
      <a href="${escapeHTML(job.link)}" target="_blank" rel="noopener noreferrer" class="apply-btn">View Job &rarr;</a>
    </div>`;
}

export function renderHTML(jobs: JobListing[]): string {
  const biAnalyst = jobs.filter((j) =>
    j.title.toLowerCase().includes("business analyst")
  );
  const dataAnalyst = jobs.filter(
    (j) =>
      j.title.toLowerCase().includes("data analyst") ||
      j.title.toLowerCase().includes("data science")
  );
  const other = jobs.filter(
    (j) =>
      !j.title.toLowerCase().includes("business analyst") &&
      !j.title.toLowerCase().includes("data analyst") &&
      !j.title.toLowerCase().includes("data science")
  );

  const sources = [...new Set(jobs.map((j) => j.source))];

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Jobs Canada - Live Scraper</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      min-height: 100vh;
    }
    .header {
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      border-bottom: 1px solid #1e293b;
      padding: 2rem;
      text-align: center;
    }
    .header h1 {
      font-size: 2rem;
      font-weight: 700;
      background: linear-gradient(135deg, #60a5fa, #a78bfa, #f472b6);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 0.5rem;
    }
    .header p { color: #94a3b8; font-size: 1rem; }
    .stats {
      display: flex;
      justify-content: center;
      gap: 2rem;
      margin-top: 1.5rem;
      flex-wrap: wrap;
    }
    .stat {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 1rem 1.5rem;
      text-align: center;
      min-width: 140px;
    }
    .stat-num {
      font-size: 1.75rem;
      font-weight: 700;
      color: #60a5fa;
    }
    .stat-label { font-size: 0.8rem; color: #94a3b8; margin-top: 4px; }
    .controls {
      display: flex;
      justify-content: center;
      gap: 1rem;
      margin-top: 1.5rem;
      flex-wrap: wrap;
    }
    .refresh-btn {
      background: #3b82f6;
      color: white;
      border: none;
      padding: 0.6rem 1.5rem;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.9rem;
      font-weight: 600;
      transition: background 0.2s;
    }
    .refresh-btn:hover { background: #2563eb; }
    .refresh-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .filter-btn {
      background: transparent;
      color: #94a3b8;
      border: 1px solid #334155;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.85rem;
      transition: all 0.2s;
    }
    .filter-btn:hover, .filter-btn.active {
      background: #1e293b;
      color: #e2e8f0;
      border-color: #60a5fa;
    }
    .container { max-width: 1200px; margin: 0 auto; padding: 2rem; }
    .section { margin-bottom: 2.5rem; }
    .section-title {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid #1e293b;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .section-count {
      background: #334155;
      color: #94a3b8;
      font-size: 0.75rem;
      padding: 2px 8px;
      border-radius: 10px;
    }
    .jobs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 1rem;
    }
    .job-card {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 1.25rem;
      transition: border-color 0.2s, transform 0.2s;
    }
    .job-card:hover {
      border-color: #60a5fa;
      transform: translateY(-2px);
    }
    .job-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.75rem;
    }
    .job-tags { display: flex; gap: 0.4rem; flex-wrap: wrap; }
    .tag {
      font-size: 0.7rem;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 6px;
      color: white;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .posted { font-size: 0.75rem; color: #64748b; white-space: nowrap; }
    .job-title { margin-bottom: 0.5rem; }
    .job-title a {
      color: #f1f5f9;
      text-decoration: none;
      font-size: 1.05rem;
      font-weight: 600;
      line-height: 1.4;
    }
    .job-title a:hover { color: #60a5fa; }
    .job-meta {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
      color: #94a3b8;
      margin-bottom: 0.75rem;
    }
    .separator { color: #475569; }
    .job-desc {
      font-size: 0.8rem;
      color: #64748b;
      line-height: 1.5;
      margin-bottom: 0.75rem;
    }
    .apply-btn {
      display: inline-block;
      color: #60a5fa;
      font-size: 0.85rem;
      font-weight: 600;
      text-decoration: none;
    }
    .apply-btn:hover { color: #93c5fd; }
    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #64748b;
    }
    .empty-state h3 { color: #94a3b8; margin-bottom: 0.5rem; }
    .direct-links {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 1.5rem;
      margin-top: 2rem;
    }
    .direct-links h3 {
      font-size: 1rem;
      margin-bottom: 1rem;
      color: #94a3b8;
    }
    .link-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 0.75rem;
    }
    .direct-link {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 8px;
      color: #60a5fa;
      text-decoration: none;
      font-size: 0.85rem;
      transition: border-color 0.2s;
    }
    .direct-link:hover { border-color: #60a5fa; }
    .spinner {
      display: inline-block;
      width: 16px;
      height: 16px;
      border: 2px solid #334155;
      border-top-color: #60a5fa;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin-right: 0.5rem;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .footer {
      text-align: center;
      padding: 2rem;
      color: #475569;
      font-size: 0.8rem;
      border-top: 1px solid #1e293b;
    }
    @media (max-width: 768px) {
      .jobs-grid { grid-template-columns: 1fr; }
      .header h1 { font-size: 1.5rem; }
      .stats { gap: 1rem; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>AI Jobs Canada</h1>
    <p>Live-scraped AI Business Analyst, AI Data Analyst &amp; AI-Enabled jobs in Canada</p>
    <div class="stats">
      <div class="stat">
        <div class="stat-num">${jobs.length}</div>
        <div class="stat-label">Total Jobs Found</div>
      </div>
      <div class="stat">
        <div class="stat-num">${biAnalyst.length}</div>
        <div class="stat-label">Business Analyst</div>
      </div>
      <div class="stat">
        <div class="stat-num">${dataAnalyst.length}</div>
        <div class="stat-label">Data Analyst</div>
      </div>
      <div class="stat">
        <div class="stat-num">${other.length}</div>
        <div class="stat-label">Other AI Jobs</div>
      </div>
      <div class="stat">
        <div class="stat-num">${sources.length}</div>
        <div class="stat-label">Sources</div>
      </div>
    </div>
    <div class="controls">
      <button class="refresh-btn" onclick="refreshJobs()">Refresh Jobs</button>
      <button class="filter-btn active" data-filter="all" onclick="filterJobs('all', this)">All</button>
      <button class="filter-btn" data-filter="business" onclick="filterJobs('business', this)">Business Analyst</button>
      <button class="filter-btn" data-filter="data" onclick="filterJobs('data', this)">Data Analyst</button>
      <button class="filter-btn" data-filter="other" onclick="filterJobs('other', this)">Other AI</button>
    </div>
  </div>

  <div class="container">
    ${
      jobs.length === 0
        ? `<div class="empty-state">
            <h3>Scraping in progress or no results from live sources</h3>
            <p>Some job boards may block server-side requests. Check the direct search links below.</p>
          </div>`
        : ""
    }

    ${
      biAnalyst.length > 0
        ? `<div class="section" data-category="business">
        <div class="section-title">AI Business Analyst <span class="section-count">${biAnalyst.length}</span></div>
        <div class="jobs-grid">${biAnalyst.map(renderJobCard).join("")}</div>
      </div>`
        : ""
    }

    ${
      dataAnalyst.length > 0
        ? `<div class="section" data-category="data">
        <div class="section-title">AI Data Analyst <span class="section-count">${dataAnalyst.length}</span></div>
        <div class="jobs-grid">${dataAnalyst.map(renderJobCard).join("")}</div>
      </div>`
        : ""
    }

    ${
      other.length > 0
        ? `<div class="section" data-category="other">
        <div class="section-title">Other AI-Enabled Jobs <span class="section-count">${other.length}</span></div>
        <div class="jobs-grid">${other.map(renderJobCard).join("")}</div>
      </div>`
        : ""
    }

    <div class="direct-links">
      <h3>Direct Search Links (always up-to-date)</h3>
      <div class="link-grid">
        <a class="direct-link" href="https://ca.indeed.com/jobs?q=AI+Business+Analyst&l=Canada&sort=date" target="_blank">Indeed &mdash; AI Business Analyst</a>
        <a class="direct-link" href="https://ca.indeed.com/jobs?q=AI+Data+Analyst&l=Canada&sort=date" target="_blank">Indeed &mdash; AI Data Analyst</a>
        <a class="direct-link" href="https://ca.indeed.com/jobs?q=AI+enabled+jobs&l=Canada&sort=date" target="_blank">Indeed &mdash; AI Enabled Jobs</a>
        <a class="direct-link" href="https://www.linkedin.com/jobs/search/?keywords=AI+Business+Analyst&location=Canada&sortBy=DD" target="_blank">LinkedIn &mdash; AI Business Analyst</a>
        <a class="direct-link" href="https://www.linkedin.com/jobs/search/?keywords=AI+Data+Analyst&location=Canada&sortBy=DD" target="_blank">LinkedIn &mdash; AI Data Analyst</a>
        <a class="direct-link" href="https://www.linkedin.com/jobs/search/?keywords=Generative+AI+Analyst&location=Canada&sortBy=DD" target="_blank">LinkedIn &mdash; Generative AI Analyst</a>
        <a class="direct-link" href="https://www.google.com/search?q=AI+Business+Analyst+jobs+Canada&ibp=htl;jobs&gl=ca" target="_blank">Google Jobs &mdash; AI Business Analyst</a>
        <a class="direct-link" href="https://www.google.com/search?q=AI+Data+Analyst+jobs+Canada&ibp=htl;jobs&gl=ca" target="_blank">Google Jobs &mdash; AI Data Analyst</a>
        <a class="direct-link" href="https://www.adzuna.ca/search?q=AI+Analyst&w=Canada" target="_blank">Adzuna &mdash; AI Analyst</a>
        <a class="direct-link" href="https://remotive.com/remote-jobs/data?search=ai+analyst" target="_blank">Remotive &mdash; AI Analyst (Remote)</a>
        <a class="direct-link" href="https://www.glassdoor.ca/Job/canada-ai-analyst-jobs-SRCH_IL.0,6_IN3_KO7,17.htm" target="_blank">Glassdoor &mdash; AI Analyst</a>
        <a class="direct-link" href="https://ca.talent.com/jobs?q=AI+analyst&l=Canada" target="_blank">Talent.com &mdash; AI Analyst</a>
      </div>
    </div>
  </div>

  <div class="footer">
    <p>Scraped from Indeed Canada, LinkedIn, Google Jobs, Remotive, Adzuna &mdash; Updated: ${new Date().toLocaleString("en-CA", { timeZone: "America/Toronto" })}</p>
    <p style="margin-top:4px">Refresh every 5 minutes &bull; Data may be limited due to bot protection on some sites</p>
  </div>

  <script>
    function refreshJobs() {
      const btn = document.querySelector('.refresh-btn');
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span>Refreshing...';
      fetch('/api/jobs?refresh=true')
        .then(r => r.json())
        .then(() => location.reload())
        .catch(() => {
          btn.disabled = false;
          btn.textContent = 'Refresh Jobs';
        });
    }

    function filterJobs(category, btn) {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.section').forEach(s => {
        if (category === 'all') {
          s.style.display = '';
        } else {
          s.style.display = s.dataset.category === category ? '' : 'none';
        }
      });
    }
  </script>
</body>
</html>`;
}
