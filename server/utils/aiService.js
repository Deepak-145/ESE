const axios = require("axios");

const SYSTEM_PROMPT = `You are an assistant for a municipal Complaint Management System.
Given a complaint, return STRICT JSON only with this shape:
{
  "priority": "Low" | "Medium" | "High" | "Critical",
  "department": string,
  "summary": string,
  "response": string
}
Pick department from: Water Department, Electricity Department, Sanitation Department,
Public Works (Roads), Public Safety, General Administration.
"summary" should be 1-2 sentences. "response" is a polite acknowledgment to the citizen.
Return ONLY raw JSON, no markdown fences.`;

function fallback({ title = "", description = "", category = "" }) {
  const text = (title + " " + description + " " + category).toLowerCase();
  let priority = "Medium";
  if (/(leak|fire|spark|electrocut|injur|dead|danger|urgent|flood)/.test(text)) priority = "Critical";
  else if (/(no water|power cut|outage|broken|blocked|overflow)/.test(text)) priority = "High";
  else if (/(slow|sometimes|minor|small)/.test(text)) priority = "Low";

  let department = "General Administration";
  if (/(water|leak|tap|pipe|sewage)/.test(text)) department = "Water Department";
  else if (/(electric|power|wire|transformer|light)/.test(text)) department = "Electricity Department";
  else if (/(garbage|trash|sanitation|clean|waste)/.test(text)) department = "Sanitation Department";
  else if (/(road|pothole|street|traffic)/.test(text)) department = "Public Works (Roads)";
  else if (/(safety|crime|police|harass)/.test(text)) department = "Public Safety";

  return {
    priority,
    department,
    summary: (title || description).slice(0, 160),
    response:
      "Thank you for reporting this issue. Your complaint has been received and forwarded to the relevant department. You will be updated as it progresses.",
  };
}

async function analyzeComplaint(input) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const baseURL = process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";
  const model = process.env.OPENROUTER_MODEL || "meta-llama/llama-3.1-8b-instruct:free";

  if (!apiKey) return fallback(input);

  const userMsg = `Complaint:
Title: ${input.title}
Category: ${input.category || "N/A"}
Location: ${input.location || "N/A"}
Description: ${input.description}`;

  try {
    const { data } = await axios.post(
      `${baseURL}/chat/completions`,
      {
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMsg },
        ],
        temperature: 0.3,
        response_format: { type: "json_object" },
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:5173",
          "X-Title": "Complaint Management System",
        },
        timeout: 30000,
      }
    );
    const content = data?.choices?.[0]?.message?.content || "{}";
    const cleaned = content.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);
    return {
      priority: parsed.priority || "Medium",
      department: parsed.department || "General Administration",
      summary: parsed.summary || "",
      response: parsed.response || "",
    };
  } catch (err) {
    console.warn("OpenRouter failed, using fallback:", err.message);
    return fallback(input);
  }
}

module.exports = { analyzeComplaint };
