import { NextRequest, NextResponse } from "next/server";
import {
  chatCompletion,
  systemMessage,
  userMessage,
} from "@/lib/openai/client";
import { funnelFormSteps } from "@/lib/funnel/form-data";

function generateJsonSchema(): string {
  const fields: string[] = [];

  for (const step of funnelFormSteps) {
    for (const question of step.questions) {
      let fieldType: string;

      if (question.type === "textarea") {
        fieldType = "string | null";
      } else if (question.type === "multiselect") {
        fieldType = "string[] | null";
      } else if (question.type === "select" && question.options) {
        const options = question.options.map((o) => `"${o}"`).join(" | ");
        fieldType = `${options} | null`;
      } else {
        fieldType = "string | null";
      }

      fields.push(`  "${question.id}": ${fieldType}`);
    }
  }

  return `{\n${fields.join(",\n")}\n}`;
}

const SYSTEM_PROMPT = `You are an expert at analyzing websites and extracting business information.

Given a URL and its content, analyze the website and extract relevant information to help fill out a marketing funnel questionnaire.

IMPORTANT:
- You MUST return ONLY valid JSON.
- Do NOT include markdown or code blocks.
- Only include fields where you can confidently determine the answer from the website.
- Leave fields as null if you cannot determine the answer.

Return this exact JSON structure:

${generateJsonSchema()}`;

async function fetchWebsiteContent(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; FunnelBot/1.0)",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.status}`);
    }

    const html = await response.text();

    // Extract text content from HTML (basic extraction)
    const textContent = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 8000); // Limit content length

    return textContent;
  } catch (error) {
    console.error("Error fetching website:", error);
    throw new Error("Could not fetch website content");
  }
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    // Validate URL
    try {
      new URL(url);
    } catch {
      return NextResponse.json({ error: "Invalid URL format" }, { status: 400 });
    }

    // Fetch website content
    const websiteContent = await fetchWebsiteContent(url);

    // Analyze with GPT
    const response = await chatCompletion({
      messages: [
        systemMessage(SYSTEM_PROMPT),
        userMessage(`Analyze this website and extract relevant information:

URL: ${url}

Website Content:
${websiteContent}`),
      ],
      temperature: 0.3,
      maxTokens: 2000,
    });

    // Parse JSON response
    let analysis;
    try {
      let content = response.content.trim();
      if (content.startsWith("```json")) {
        content = content.slice(7);
      }
      if (content.startsWith("```")) {
        content = content.slice(3);
      }
      if (content.endsWith("```")) {
        content = content.slice(0, -3);
      }
      analysis = JSON.parse(content.trim());
    } catch (parseError) {
      console.error("Failed to parse analysis response:", response.content);
      return NextResponse.json(
        { error: "Failed to analyze website" },
        { status: 500 }
      );
    }

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("Error analyzing URL:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
