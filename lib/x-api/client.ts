import type {
  Tweet,
  XApiTweetsResponse,
  XApiUserResponse,
  XUserProfile,
} from "./types";

const X_API_BASE_URL = "https://api.x.com/2";

function getBearerToken(): string {
  const token = process.env.X_API_BEARER_TOKEN?.trim();
  if (!token) {
    throw new Error("X_API_BEARER_TOKEN is not configured");
  }
  return token;
}

export async function fetchUserProfile(
  username: string
): Promise<XUserProfile> {
  const token = getBearerToken();

  const response = await fetch(
    `${X_API_BASE_URL}/users/by/username/${username}?user.fields=profile_image_url,description`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (response.status === 401) {
    const errorData = await response.json().catch(() => ({}));
    const errorDetail =
      errorData.detail ||
      errorData.title ||
      errorData.message ||
      errorData.errors?.[0]?.message ||
      JSON.stringify(errorData);
    throw new Error(`Invalid X API credentials: ${errorDetail}`);
  }

  if (response.status === 403) {
    const errorData = await response.json().catch(() => ({}));
    const errorDetail = (errorData.detail || errorData.title || "").toLowerCase();
    if (
      errorDetail.includes("protected") ||
      errorDetail.includes("private") ||
      errorDetail.includes("suspended")
    ) {
      throw new Error("Protected account");
    }
    throw new Error("Invalid X API credentials");
  }

  if (response.status === 404) {
    throw new Error("User not found");
  }

  if (response.status === 402) {
    const errorData = await response.json().catch(() => ({}));
    const detail = (errorData.detail || "").toLowerCase();
    if (detail.includes("credit")) {
      throw new Error(
        "X API credits depleted. Add credits at https://console.x.com"
      );
    }
    throw new Error(errorData.detail || "X API payment required");
  }

  if (response.status === 429) {
    throw new Error("Rate limit exceeded");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `X API error: ${response.status}`);
  }

  const data: XApiUserResponse = await response.json();

  return {
    id: data.data.id,
    username: data.data.username,
    name: data.data.name,
    profile_image_url: data.data.profile_image_url,
    description: data.data.description,
  };
}

export async function fetchUserTweets(
  userId: string,
  maxResults: number
): Promise<Tweet[]> {
  const token = getBearerToken();

  const response = await fetch(
    `${X_API_BASE_URL}/users/${userId}/tweets?max_results=${maxResults}&exclude=replies,retweets&tweet.fields=created_at,author_id`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (response.status === 401) {
    const errorData = await response.json().catch(() => ({}));
    const errorDetail =
      errorData.detail ||
      errorData.title ||
      errorData.message ||
      errorData.errors?.[0]?.message ||
      JSON.stringify(errorData);
    throw new Error(`Invalid X API credentials: ${errorDetail}`);
  }

  if (response.status === 403) {
    const errorData = await response.json().catch(() => ({}));
    const errorDetail = (errorData.detail || errorData.title || "").toLowerCase();
    if (
      errorDetail.includes("protected") ||
      errorDetail.includes("private") ||
      errorDetail.includes("suspended")
    ) {
      throw new Error("Protected account");
    }
    throw new Error("Invalid X API credentials");
  }

  if (response.status === 404) {
    throw new Error("User not found");
  }

  if (response.status === 402) {
    const errorData = await response.json().catch(() => ({}));
    const detail = (errorData.detail || "").toLowerCase();
    if (detail.includes("credit")) {
      throw new Error(
        "X API credits depleted. Add credits at https://console.x.com"
      );
    }
    throw new Error(errorData.detail || "X API payment required");
  }

  if (response.status === 429) {
    throw new Error("Rate limit exceeded");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `X API error: ${response.status}`);
  }

  const data: XApiTweetsResponse = await response.json();

  return data.data || [];
}
