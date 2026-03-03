import {
  buildUserMessage,
  SYSTEM_PROMPT,
} from "@/lib/prompts/skill-generator";
import type { Tweet, XUserProfile } from "@/lib/types";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      profile?: XUserProfile;
      tweets?: Tweet[];
    };

    const { username, profile, tweets } = body;

    if (!process.env.OPENROUTER_API_KEY) {
      return Response.json(
        {
          error:
            "OpenRouter is not configured. Set OPENROUTER_API_KEY.",
        },
        { status: 500 }
      );
    }

    if (typeof username !== "string" || username.trim().length === 0) {
      return Response.json(
        { error: "username is required." },
        { status: 400 }
      );
    }

    if (!Array.isArray(tweets) || tweets.length === 0) {
      return Response.json(
        { error: "No tweets provided." },
        { status: 400 }
      );
    }

    const userMessage = buildUserMessage(
      profile ?? { id: "", username, name: "", description: "" },
      tweets
    );

    const openRouterResponse = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://xstyle.app",
        },
        body: JSON.stringify({
          model:
            process.env.OPENROUTER_MODEL ?? "google/gemini-2.5-pro",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userMessage },
          ],
          max_tokens: 4096,
        }),
      }
    );

    if (!openRouterResponse.ok) {
      return Response.json(
        {
          error: "Skill generation failed — please try again.",
        },
        { status: 500 }
      );
    }

    const data = (await openRouterResponse.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content =
      data.choices?.[0]?.message?.content ?? "";

    if (typeof content !== "string" || content.trim().length === 0) {
      return Response.json(
        {
          error: "Skill generation failed — please try again.",
        },
        { status: 500 }
      );
    }

    return Response.json({ skillMarkdown: content });
  } catch {
    return Response.json(
      {
        error: "Skill generation failed — please try again.",
      },
      { status: 500 }
    );
  }
}
