// Shared app-level types

export interface XUserProfile {
  id: string;
  username: string;
  name: string;
  profile_image_url?: string;
  description?: string;
}

export interface Tweet {
  id: string;
  text: string;
  created_at: string;
  author_id: string;
}

export interface SessionSkillData {
  username: string;
  displayName: string;
  avatarUrl: string | undefined;
  skillMarkdown: string;
  generatedAt: string;
}
