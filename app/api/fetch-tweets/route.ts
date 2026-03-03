import { fetchUserProfile, fetchUserTweets } from "@/lib/x-api/client";
import { NextResponse } from "next/server";

const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

function mapErrorToResponse(error: unknown): NextResponse {
  const message = error instanceof Error ? error.message : "";
  if (message === "X_API_BEARER_TOKEN is not configured") {
    return NextResponse.json(
      { error: "X API is not configured. Set X_API_BEARER_TOKEN." },
      { status: 500 }
    );
  }
  if (message === "User not found") {
    return NextResponse.json(
      { error: "User not found. Check the username." },
      { status: 404 }
    );
  }
  if (message === "Protected account") {
    return NextResponse.json(
      { error: "This account is private and cannot be accessed." },
      { status: 403 }
    );
  }
  if (message === "Rate limit exceeded") {
    return NextResponse.json(
      { error: "Rate limit reached — try again in a moment." },
      { status: 429 }
    );
  }
  if (message.includes("credits depleted") || message.includes("payment required")) {
    return NextResponse.json(
      { error: "X API credits depleted. Add credits at https://console.x.com" },
      { status: 402 }
    );
  }
  if (message.startsWith("Invalid X API credentials")) {
    return NextResponse.json(
      { error: "X API credentials are not configured correctly." },
      { status: 401 }
    );
  }
  return NextResponse.json(
    { error: message || "Failed to fetch tweets. Please try again." },
    { status: 500 }
  );
}

export async function POST(request: Request) {
  try {
    let body: { username?: unknown };
    try {
      body = (await request.json()) as { username?: unknown };
    } catch {
      return NextResponse.json(
        { error: "Failed to fetch tweets. Please try again." },
        { status: 500 }
      );
    }

    const rawUsername = body.username;
    if (typeof rawUsername !== "string") {
      return NextResponse.json(
        { error: "Invalid username format." },
        { status: 400 }
      );
    }

    let username = rawUsername.trim();
    if (username.startsWith("@")) {
      username = username.slice(1).trim();
    }

    if (!USERNAME_REGEX.test(username)) {
      return NextResponse.json(
        { error: "Invalid username format." },
        { status: 400 }
      );
    }

    let profile;
    try {
      profile = await fetchUserProfile(username);
    } catch (error) {
      return mapErrorToResponse(error);
    }

    let tweets;
    try {
      tweets = await fetchUserTweets(profile.id, 100);
    } catch (error) {
      return mapErrorToResponse(error);
    }

    return NextResponse.json({ profile, tweets });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch tweets. Please try again." },
      { status: 500 }
    );
  }
}
