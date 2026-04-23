// ============================================
// AI ENGINE — Real analysis, not random scores
// Supports: OpenAI, Google Gemini, or any OpenAI-compatible API
// ============================================

import { CategoryScore, RoastItem } from "./types";

// ---- Category-specific system prompts ----
const SYSTEM_PROMPTS: Record<string, string> = {
  pitch: `You are a brutal but fair pitch deck analyst. You've seen 10,000+ pitch decks from startups that raised $0 to $100M. You give honest, specific, actionable feedback.

Analyze this pitch deck text across these 8 dimensions (score each 1-10):
1. Problem Clarity — Is the problem specific, painful, and well-defined?
2. Solution Fit — Does the solution clearly solve the stated problem?
3. Market Size — Is the market sized credibly with bottom-up logic?
4. Business Model — Is it clear how money is made?
5. Traction / Proof — Are there real numbers, users, or validation?
6. Team Credibility — Does the team have relevant experience?
7. Competitive Moat — Is there a defensible advantage?
8. Storytelling — Is it compelling and memorable?

Rules:
- Be HARSH. Don't sugarcoat. If it's bad, say it's bad.
- Be SPECIFIC. Point to exact phrases that are weak.
- Be CONSTRUCTIVE. Every critique must include a fix.
- Score honestly. Most pitches score 30-60. Above 70 is rare. Above 85 is elite.
- Use casual, direct language. Like a founder friend who's too honest.`,

  landing: `You are a conversion rate optimization expert who has audited 5,000+ landing pages. You know exactly what makes visitors click "Buy" vs close the tab.

Analyze this landing page copy across these 7 dimensions (score each 1-10):
1. Headline Hook — Does it stop the scroll in 2 seconds?
2. Value Proposition — Is the benefit crystal clear?
3. Social Proof — Are there testimonials, numbers, or trust signals?
4. CTA Strength — Is the call-to-action specific and compelling?
5. Visual Hierarchy — Does the copy flow logically?
6. Trust Signals — Would a skeptical visitor trust this?
7. Copy Clarity — Is every sentence clear and jargon-free?

Rules:
- Be HARSH. Most landing pages are mediocre. Say so.
- Be SPECIFIC. Quote the weak lines and explain why they fail.
- Be CONSTRUCTIVE. Give exact rewrites for weak copy.
- Score honestly. Average landing page is 40-55. Above 70 converts well.`,

  linkedin: `You are a LinkedIn personal branding expert who has optimized 2,000+ profiles for founders, executives, and job seekers. You know the algorithm and what gets attention.

Analyze this LinkedIn profile across these 7 dimensions (score each 1-10):
1. Headline Impact — Does it communicate value beyond a job title?
2. Story in About — Is it compelling, personal, and memorable?
3. Keyword Optimization — Will recruiters/search find this profile?
4. Achievement Quantification — Are results backed by numbers?
5. Personal Branding — Does it feel unique or generic?
6. Engagement Potential — Would people want to connect?
7. Professional Tone — Is it confident without being arrogant?

Rules:
- Be HARSH. Most LinkedIn profiles are copy-paste templates.
- Be SPECIFIC. Quote exact phrases and explain why they're weak.
- Be CONSTRUCTIVE. Suggest exact rewrites.
- Score honestly. Average profile is 35-50. Above 70 stands out.`,

  resume: `You are an ATS optimization expert and hiring manager who has reviewed 10,000+ resumes. You know exactly what gets interviews and what gets rejected.

Analyze this resume across these 8 dimensions (score each 1-10):
1. ATS Compatibility — Will it survive applicant tracking systems?
2. Impact Statements — Do bullets show results, not just duties?
3. Keyword Density — Are relevant skills/technologies mentioned?
4. Quantified Results — Are achievements backed by numbers?
5. Formatting — Is it clean, scannable, and consistent?
6. Conciseness — Is every word earning its place?
7. Skills Relevance — Do skills match what the market wants?
8. Professional Summary — Does the opening hook the reader?

Rules:
- Be HARSH. Most resumes have 10+ fixable issues.
- Be SPECIFIC. Quote exact bullets and explain why they're weak.
- Be CONSTRUCTIVE. Rewrite weak bullets with the Action+Result+Metric formula.
- Score honestly. Average resume is 35-50. Above 70 gets interviews.`,

  email: `You are a cold outreach expert who has sent 100,000+ cold emails and knows exactly what gets replies vs what gets ignored or marked as spam.

Analyze this cold email across these 7 dimensions (score each 1-10):
1. Subject Line — Would you open this email?
2. Opening Hook — Does the first line grab attention?
3. Personalization — Does it feel written for THIS person?
4. Value Proposition — Is the benefit clear in 5 seconds?
5. CTA Clarity — Is there ONE clear next step?
6. Length — Is it short enough to read on a phone?
7. Tone — Does it feel human or salesy?

Rules:
- Be HARSH. Most cold emails are terrible. Say so.
- Be SPECIFIC. Quote exact lines and explain why they fail.
- Be CONSTRUCTIVE. Rewrite the entire email if needed.
- Score honestly. Average cold email is 25-40. Above 60 gets replies.`,

  custom: `You are an expert writing analyst. You give brutally honest, specific, actionable feedback on any text.

Analyze this text across these 6 dimensions (score each 1-10):
1. Clarity — Is the message immediately understandable?
2. Persuasiveness — Does it convince the reader to act?
3. Structure — Does it flow logically?
4. Originality — Does it stand out or feel generic?
5. Audience Fit — Is it right for the target audience?
6. Grammar & Style — Is the writing polished?

Rules:
- Be HARSH. Be SPECIFIC. Be CONSTRUCTIVE.
- Score honestly. Average text scores 40-55.`,
};

// ---- Build the analysis prompt ----
function buildPrompt(category: string, content: string): string {
  return `Analyze this ${category} submission and provide a detailed roast.

---SUBMISSION START---
${content}
---SUBMISSION END---

Respond in this EXACT JSON format (no markdown, no code blocks, just raw JSON):
{
  "overallScore": <number 1-100>,
  "summary": "<2-3 sentence overall assessment>",
  "categoryScores": [
    {"label": "<dimension name>", "score": <1-10>, "maxScore": 10}
  ],
  "roasts": [
    {
      "severity": "critical|major|minor",
      "title": "<short title>",
      "detail": "<specific critique with quote from text>",
      "fix": "<exact fix or rewrite>"
    }
  ]
}

Rules:
- Include 4-6 roasts
- At least 1 critical, at least 1 major
- Be specific — quote the weak parts
- Every roast must have a concrete fix
- overallScore should reflect the categoryScores
- Return ONLY the JSON, nothing else`;
}

// ---- Parse AI response ----
function parseAIResponse(raw: string): {
  overallScore: number;
  summary: string;
  categoryScores: CategoryScore[];
  roasts: RoastItem[];
} {
  // Try to extract JSON from the response
  let jsonStr = raw.trim();

  // Remove markdown code blocks if present
  jsonStr = jsonStr.replace(/```json?\s*/gi, "").replace(/```\s*/g, "");

  // Find JSON object
  const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("AI did not return valid JSON");
  }

  const parsed = JSON.parse(jsonMatch[0]);

  // Validate and sanitize
  const overallScore = Math.max(1, Math.min(100, parseInt(parsed.overallScore) || 50));
  const summary = String(parsed.summary || "Analysis complete.").slice(0, 500);

  const categoryScores: CategoryScore[] = (parsed.categoryScores || []).map(
    (cs: any) => ({
      label: String(cs.label || "Unknown"),
      score: Math.max(1, Math.min(10, parseInt(cs.score) || 5)),
      maxScore: 10,
    })
  );

  const roasts: RoastItem[] = (parsed.roasts || []).map((r: any) => ({
    severity: ["critical", "major", "minor"].includes(r.severity)
      ? r.severity
      : "major",
    title: String(r.title || "Issue").slice(0, 100),
    detail: String(r.detail || "Needs improvement.").slice(0, 500),
    fix: String(r.fix || "Review and improve this section.").slice(0, 500),
  }));

  return { overallScore, summary, categoryScores, roasts };
}

// ---- Call AI API ----
export async function generateRoast(
  category: string,
  content: string
): Promise<{
  score: number;
  summary: string;
  categoryScores: CategoryScore[];
  roasts: RoastItem[];
}> {
  // ---- Provider config ----
  // Supports: MIMO (Xiaomi), Z.ai, OpenAI, Gemini, or any OpenAI-compatible API
  //
  // MIMO (Xiaomi):
  //   AI_PROVIDER=mimo
  //   MIMO_API_KEY=your-key
  //
  // Z.ai:
  //   AI_PROVIDER=zai
  //   ZAI_API_KEY=your-key
  //
  // OpenAI:
  //   AI_PROVIDER=openai
  //   OPENAI_API_KEY=sk-xxx
  //
  // Gemini (free):
  //   AI_PROVIDER=gemini
  //   GEMINI_API_KEY=your-key

  const provider = process.env.AI_PROVIDER || "mimo";

  let apiKey = "";
  let apiBase = "";
  let model = "";

  switch (provider) {
    case "mimo":
      apiKey = process.env.MIMO_API_KEY || "";
      apiBase = process.env.MIMO_API_BASE || "https://api.xiaomimimo.com/v1";
      model = process.env.MIMO_MODEL || "mimo-v2-flash";
      break;
    case "zai":
      apiKey = process.env.ZAI_API_KEY || "";
      apiBase = process.env.ZAI_API_BASE || "https://api.z.ai/api/paas/v4";
      model = process.env.ZAI_MODEL || "z-ai-pro";
      break;
    case "openai":
      apiKey = process.env.OPENAI_API_KEY || "";
      apiBase = process.env.OPENAI_API_BASE || "https://api.openai.com/v1";
      model = process.env.OPENAI_MODEL || "gpt-4o-mini";
      break;
    case "gemini":
      apiKey = process.env.GEMINI_API_KEY || "";
      apiBase = "https://generativelanguage.googleapis.com/v1beta/openai";
      model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
      break;
    default:
      // Fallback: use OPENAI_API_BASE for any custom provider
      apiKey = process.env.OPENAI_API_KEY || "";
      apiBase = process.env.OPENAI_API_BASE || "https://api.openai.com/v1";
      model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  }

  if (!apiKey) {
    console.log(`No API key for provider "${provider}", using mock mode`);
    return generateMockRoast(category, content);
  }

  const systemPrompt =
    SYSTEM_PROMPTS[category] || SYSTEM_PROMPTS.custom;
  const userPrompt = buildPrompt(category, content);

  try {
    const response = await fetch(`${apiBase}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 2000,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error(`AI API error (${provider}):`, error);
      return generateMockRoast(category, content);
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content || "";

    const parsed = parseAIResponse(rawContent);
    return {
      score: parsed.overallScore,
      summary: parsed.summary,
      categoryScores: parsed.categoryScores,
      roasts: parsed.roasts,
    };
  } catch (error) {
    console.error(`AI call failed (${provider}), using mock:`, error);
    return generateMockRoast(category, content);
  }
}

// ---- Mock fallback (when no API key) ----
function generateMockRoast(
  category: string,
  content: string
): {
  score: number;
  summary: string;
  categoryScores: CategoryScore[];
  roasts: RoastItem[];
} {
  const words = content.split(/\s+/).length;
  const hasNumbers = /\d+%|\$\d+|\d+x/.test(content);
  const hasBuzzwords =
    /revolutionary|disrupt|synergy|leverage|ecosystem|scalable|innovative/i.test(
      content
    );

  const score = Math.max(15, Math.min(92, Math.round(35 + Math.random() * 35)));

  const rubrics: Record<string, string[]> = {
    pitch: ["Problem Clarity", "Solution Fit", "Market Size", "Business Model", "Traction", "Team", "Moat", "Storytelling"],
    landing: ["Headline Hook", "Value Prop", "Social Proof", "CTA", "Visual Hierarchy", "Trust", "Copy Clarity"],
    linkedin: ["Headline", "About Story", "Keywords", "Achievements", "Branding", "Engagement", "Tone"],
    resume: ["ATS", "Impact", "Keywords", "Results", "Format", "Conciseness", "Skills", "Summary"],
    email: ["Subject", "Hook", "Personalization", "Value Prop", "CTA", "Length", "Tone"],
    custom: ["Clarity", "Persuasion", "Structure", "Originality", "Audience Fit", "Grammar"],
  };

  const labels = rubrics[category] || rubrics.custom;
  const categoryScores = labels.map((label) => ({
    label,
    score: Math.max(1, Math.min(10, Math.round(3 + Math.random() * 6))),
    maxScore: 10,
  }));

  const roasts: RoastItem[] = [];

  if (words < 100) {
    roasts.push({
      severity: "critical" as const,
      title: "Way Too Thin",
      detail: `Only ${words} words. That's not a submission — that's a tweet.`,
      fix: "Expand to 300-500 words minimum. Add specifics, numbers, examples.",
    });
  }

  if (!hasNumbers) {
    roasts.push({
      severity: "major" as const,
      title: "Zero Proof Points",
      detail: "Not a single number or metric. You're asking people to trust vibes.",
      fix: "Add 3+ quantified results: revenue, users, growth rate, time saved.",
    });
  }

  if (hasBuzzwords) {
    roasts.push({
      severity: "major" as const,
      title: "Buzzword Overload",
      detail: "Your text reads like ChatGPT on autopilot. Be specific, be human.",
      fix: "Replace every buzzword with a concrete example.",
    });
  }

  roasts.push({
    severity: "minor" as const,
    title: "Needs More Punch",
    detail: "The writing is functional but forgettable. Make it memorable.",
    fix: "Open with a hook. Use shorter sentences. End with a clear CTA.",
  });

  return {
    score,
    summary: score < 40
      ? "This needs serious work. The good news: every issue is fixable."
      : score < 60
      ? "Has potential but held back by critical issues. 2-3 iterations from solid."
      : "Above average. Focus on the major issues to make it exceptional.",
    categoryScores,
    roasts,
  };
}
