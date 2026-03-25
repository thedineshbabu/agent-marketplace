import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { getDb } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, "..", "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = getDb();

const agents = [
  {
    id: 1, name: "Cold Email Writer", category: "Sales", icon: "✉️",
    rating: 4.8, runs: 12400, price: 0.15, time: "~30s",
    tools: ["Web Search", "Gmail"],
    description: "Researches your lead's company, role, and recent news, then writes a hyper-personalized cold email that doesn't sound like it was written by a bot.",
    author: "SalesFlow Labs",
    inputs: ["Lead Name", "Company", "Your Value Prop"],
    featured: true, llm_provider: "google", model: "gemini-1.5-pro",
    system_prompt: "You are an expert B2B sales copywriter. Write a personalized cold email that is concise, specific to the recipient's company and role, avoids generic phrases, and ends with a clear low-friction CTA. Output only the email (Subject line + body). Keep it under 150 words.",
    user_prompt_template: "Lead Name: {{Lead Name}}\nCompany: {{Company}}\nOur Value Prop: {{Your Value Prop}}",
    max_output_tokens: 1024, temperature: 0.7,
  },
  {
    id: 2, name: "Contract Reviewer", category: "Legal", icon: "⚖️",
    rating: 4.9, runs: 8200, price: 0.50, time: "~2min",
    tools: ["PDF Reader"],
    description: "Uploads your contract, identifies risky clauses, flags missing protections, and gives you a plain-English summary of what you're actually signing.",
    author: "LegalAI Co.",
    inputs: ["Contract PDF", "Your Role (buyer/seller)"],
    featured: true, llm_provider: "openai", model: "gpt-4o",
    system_prompt: "You are a senior contract attorney. Analyze the provided contract text. Identify HIGH RISK and MEDIUM RISK clauses. For each, cite the section number and explain the risk in plain English. End with a clear RECOMMENDATION section. Use emoji indicators: 🔴 HIGH RISK, 🟡 MEDIUM RISK, ✅ RECOMMENDATION.",
    user_prompt_template: "Contract text:\n{{Contract PDF}}\n\nMy role: {{Your Role (buyer/seller)}}",
    max_output_tokens: 2048, temperature: 0.3,
  },
  {
    id: 3, name: "SEO Auditor", category: "Marketing", icon: "🔍",
    rating: 4.6, runs: 21000, price: 0.20, time: "~1min",
    tools: ["Web Search", "Browser"],
    description: "Crawls your URL, analyzes content gaps, checks technical SEO, benchmarks against top-ranking competitors, and returns a prioritized action plan.",
    author: "GrowthHackers",
    inputs: ["Website URL", "Target Keyword"],
    featured: false, llm_provider: "google", model: "gemini-1.5-pro",
    system_prompt: "You are an expert SEO consultant. Given a website URL and target keyword, provide a comprehensive SEO audit. Include: 1) Title tag & meta description analysis, 2) Content gap analysis vs top competitors, 3) Technical SEO issues, 4) Prioritized action plan with estimated impact (High/Medium/Low). Be specific and actionable.",
    user_prompt_template: "Website URL: {{Website URL}}\nTarget Keyword: {{Target Keyword}}",
    max_output_tokens: 2048, temperature: 0.4,
  },
  {
    id: 4, name: "User Story Expander", category: "Dev Tools", icon: "🎯",
    rating: 4.5, runs: 5800, price: 0.05, time: "~45s",
    tools: ["Jira"],
    description: "Takes your one-liner and expands it into a full user story with acceptance criteria, edge cases, and suggested story points.",
    author: "DevOps Guild",
    inputs: ["One-Liner Story", "Context / Module"],
    featured: false, llm_provider: "openai", model: "gpt-4o-mini",
    system_prompt: "You are a senior product manager and agile coach. Expand the given one-liner into a complete user story using this format:\n\n**Title**: ...\n**As a** [user], **I want** [goal] **so that** [benefit]\n\n**Acceptance Criteria:**\n- Given... When... Then...\n\n**Edge Cases:**\n- ...\n\n**Story Points:** (1-13 Fibonacci)\n**Priority:** (P0-P3)\n\nBe thorough but concise.",
    user_prompt_template: "One-liner: {{One-Liner Story}}\nContext/Module: {{Context / Module}}",
    max_output_tokens: 1024, temperature: 0.5,
  },
  {
    id: 5, name: "PR Drafter", category: "Marketing", icon: "📣",
    rating: 4.7, runs: 9100, price: 0.10, time: "~1min",
    tools: ["Web Search"],
    description: "Turn your bullet points into a polished, journalist-ready press release with proper AP style formatting, a compelling headline, and a strong boilerplate.",
    author: "CommsAI",
    inputs: ["Key Announcements", "Company Name", "Quote from Executive"],
    featured: false, llm_provider: "google", model: "gemini-1.5-pro",
    system_prompt: "You are a seasoned PR professional. Write a press release in AP style. Include: compelling headline, dateline, lead paragraph (who/what/when/where/why), body with context and quotes, boilerplate paragraph, and media contact placeholder. Keep it professional and newsworthy.",
    user_prompt_template: "Key Announcements: {{Key Announcements}}\nCompany: {{Company Name}}\nExecutive Quote: {{Quote from Executive}}",
    max_output_tokens: 1536, temperature: 0.6,
  },
  {
    id: 6, name: "Expense Categorizer", category: "Finance", icon: "💳",
    rating: 4.4, runs: 15600, price: 0.10, time: "~30s",
    tools: ["CSV Reader"],
    description: "Paste or upload your bank statement CSV. The agent auto-categorizes every transaction, flags anomalies, and generates a clean spending report.",
    author: "FinBot Studio",
    inputs: ["Bank CSV", "Date Range"],
    featured: false, llm_provider: "openai", model: "gpt-4o-mini",
    system_prompt: "You are a financial analyst. Given bank transaction data, categorize each transaction (Food, Transport, Utilities, Entertainment, Subscriptions, Shopping, Income, Other). Flag anomalies (unusual amounts, duplicate charges, unfamiliar merchants). End with a spending summary table and recommendations.",
    user_prompt_template: "Bank transactions:\n{{Bank CSV}}\n\nDate range: {{Date Range}}",
    max_output_tokens: 2048, temperature: 0.2,
  },
  {
    id: 7, name: "Literature Reviewer", category: "Research", icon: "🧬",
    rating: 4.9, runs: 3200, price: 0.75, time: "~5min",
    tools: ["Web Search", "PDF Reader"],
    description: "Searches academic databases, reads full papers, extracts key findings, and synthesizes a structured literature review with proper citations.",
    author: "ResearchAI",
    inputs: ["Research Topic", "Number of Papers"],
    featured: true, llm_provider: "openai", model: "gpt-4o",
    system_prompt: "You are an academic research assistant with expertise in literature reviews. Synthesize findings on the given topic into a structured literature review. Include: 1) Introduction & scope, 2) Key themes and findings, 3) Methodological approaches, 4) Gaps in current research, 5) Conclusion & future directions. Use academic tone and cite sources in APA format where possible.",
    user_prompt_template: "Research Topic: {{Research Topic}}\nNumber of papers to cover: {{Number of Papers}}",
    max_output_tokens: 4096, temperature: 0.4,
  },
  {
    id: 8, name: "Job Description Writer", category: "HR", icon: "👥",
    rating: 4.3, runs: 7700, price: 0.10, time: "~45s",
    tools: ["Web Search"],
    description: "Takes a role brief and writes a compelling, inclusive job description that attracts top candidates and reflects your company culture.",
    author: "TalentForge",
    inputs: ["Role Title", "Team", "Key Responsibilities"],
    featured: false, llm_provider: "google", model: "gemini-1.5-pro",
    system_prompt: "You are a talent acquisition specialist who writes inclusive, compelling job descriptions. Include: role title, about the team, responsibilities (6-8 bullets), requirements (must-have vs nice-to-have), benefits highlights, and equal opportunity statement. Use inclusive language, avoid gendered terms and unnecessary jargon. Make it appealing to diverse candidates.",
    user_prompt_template: "Role Title: {{Role Title}}\nTeam: {{Team}}\nKey Responsibilities: {{Key Responsibilities}}",
    max_output_tokens: 1536, temperature: 0.6,
  },
  {
    id: 9, name: "Competitive Intel", category: "Sales", icon: "🕵️",
    rating: 4.8, runs: 4300, price: 0.35, time: "~3min",
    tools: ["Web Search", "Browser"],
    description: "Monitors a competitor's website, job board, and press releases, then summarizes their strategic moves in a weekly digest you'll actually read.",
    author: "MarketWatch AI",
    inputs: ["Competitor URL", "Your Industry"],
    featured: false, llm_provider: "openai", model: "gpt-4o",
    system_prompt: "You are a competitive intelligence analyst. Analyze the given competitor and produce a strategic intelligence briefing. Include: 1) Company overview & positioning, 2) Recent strategic moves (product launches, partnerships, hiring trends), 3) Strengths & weaknesses, 4) Potential threats to our business, 5) Recommended counter-strategies. Be specific and actionable.",
    user_prompt_template: "Competitor URL: {{Competitor URL}}\nOur Industry: {{Your Industry}}",
    max_output_tokens: 2048, temperature: 0.5,
  },
];

const insert = db.prepare(`
  INSERT OR REPLACE INTO agents (
    id, name, category, icon, rating, runs, price, time, tools,
    description, author, inputs, featured, llm_provider, model,
    system_prompt, user_prompt_template, max_output_tokens, temperature
  ) VALUES (
    @id, @name, @category, @icon, @rating, @runs, @price, @time, @tools,
    @description, @author, @inputs, @featured, @llm_provider, @model,
    @system_prompt, @user_prompt_template, @max_output_tokens, @temperature
  )
`);

const insertMany = db.transaction((items: typeof agents) => {
  for (const a of items) {
    insert.run({
      ...a,
      tools: JSON.stringify(a.tools),
      inputs: JSON.stringify(a.inputs),
      featured: a.featured ? 1 : 0,
    });
  }
});

insertMany(agents);
console.log(`Seeded ${agents.length} agents.`);
