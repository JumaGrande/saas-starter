import { NextRequest, NextResponse } from "next/server";
import {
  chatCompletion,
  systemMessage,
  userMessage,
} from "@/lib/openai/client";
import { FunnelResponse } from "@/lib/funnel/types";
import { db } from "@/lib/db/drizzle";
import { assetUsuarios } from "@/lib/db/schema";
import { getSession } from "@/lib/auth/session";

const SYSTEM_PROMPT = `You are a growth strategist.

Generate a complete user acquisition funnel strategy for the given project.

IMPORTANT:
- You MUST return ONLY valid JSON.
- Do NOT include markdown.
- Do NOT include explanations outside JSON.
- Do NOT wrap the JSON in code blocks.
- Follow EXACTLY the structure defined below.
- All sections must be present, even if some arrays are empty.

The response must have this top-level structure:

{
  "executive_summary": {
    "goal": string,
    "target_audience": string,
    "time_horizon": string
  },
  "funnel_overview": {
    "items": [
      {
        "stage": "TOFU" | "MOFU" | "BOFU",
        "objective": string,
        "channels": string[],
        "content_types": string[]
      }
    ]
  },
  "channel_strategy": {
    "items": [
      {
        "channel": string,
        "actions": string[],
        "expected_results": string[]
      }
    ]
  },
  "content_plan": {
    "items": [
      {
        "content_type": string,
        "elements": string[],
        "example": string
      }
    ]
  },
  "action_plan": {
    "items": [
      {
        "week": number,
        "focus": string,
        "days": [
          {
            "day_range": string,
            "actions": string[]
          }
        ]
      }
    ]
  },
  "metrics": {
    "items": [
      {
        "metric": string,
        "target": string,
        "timeframe": string
      }
    ]
  },
  "quick_wins": {
    "items": [
      {
        "action": string,
        "impact": string,
        "effort": "Low" | "Medium" | "High"
      }
    ]
  }
}`;

function buildUserPrompt(data: Record<string, string | string[]>): string {
  const formatValue = (value: string | string[]) => {
    if (Array.isArray(value)) return value.join(", ");
    return value;
  };

  return `Generate the funnel strategy for this project:

Project Description: ${formatValue(data.project_description)}
Project Stage: ${formatValue(data.project_stage)}
Product Type: ${formatValue(data.product_type)}

Target Audience:
- Ideal User: ${formatValue(data.ideal_user)}
- Experience Level: ${formatValue(data.user_experience_level)}
- Channels: ${formatValue(data.user_channels)}
- Language: ${formatValue(data.primary_language)}

Problem & Value:
- Main Problem: ${formatValue(data.main_problem)}
- Differentiators: ${formatValue(data.key_differentiator)}
- Current Alternative: ${formatValue(data.current_alternative)}

Business Model:
- Monetization: ${formatValue(data.monetization_model)}
- Pricing: ${formatValue(data.pricing_range) || "Not specified"}
- Success Action: ${formatValue(data.success_action)}

Channels & Constraints:
- Allowed Channels: ${formatValue(data.allowed_channels)}
- Time Commitment: ${formatValue(data.time_commitment)}
- Existing Assets: ${formatValue(data.existing_assets) || "None"}

Goals:
- Primary Goal: ${formatValue(data.primary_goal)}
- Time Horizon: ${formatValue(data.time_horizon)}

Output Preferences:
- Detail Level: ${formatValue(data.detail_level)}
- Include: ${formatValue(data.include_elements)}`;
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const userPrompt = buildUserPrompt(data);

    const response = await chatCompletion({
      messages: [
        systemMessage(SYSTEM_PROMPT),
        userMessage(userPrompt),
      ],
      temperature: 0.7,
      maxTokens: 4000,
    });

    // Parse JSON response
    let funnel: FunnelResponse;
    try {
      // Remove potential markdown code blocks if present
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
      funnel = JSON.parse(content.trim());
    } catch (parseError) {
      console.error("Failed to parse JSON response:", response.content);
      return NextResponse.json(
        { error: "Invalid response format from AI" },
        { status: 500 }
      );
    }

    // Save to assetUsuarios
    const session = await getSession();
    const userId = session?.user?.id?.toString() || "anonymous";

    await db.insert(assetUsuarios).values({
      userId,
      assetId: "funnel_generator",
      status: "completed",
      data: JSON.stringify({
        dataFormSubmit: data,
        dataResponse: funnel,
      }),
    });

    return NextResponse.json({ funnel });
  } catch (error) {
    console.error("Error generating funnel:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
