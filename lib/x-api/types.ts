// X API v2 Response Types

export interface XApiUserResponse {
  data: {
    id: string;
    username: string;
    name: string;
    profile_image_url?: string;
    description?: string;
  };
}

export interface XApiTweetsResponse {
  data?: Tweet[];
  meta: {
    result_count: number;
    next_token?: string;
  };
}

export interface Tweet {
  id: string;
  text: string;
  created_at: string;
  author_id: string;
}

export interface XUserProfile {
  id: string;
  username: string;
  name: string;
  profile_image_url?: string;
  description?: string;
}
