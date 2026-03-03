import type { SessionSkillData } from "@/lib/types";

/**
 * Saves skill data to sessionStorage.
 *
 * @param data - Session skill data including username, displayName, avatarUrl, skillMarkdown, generatedAt
 */
export function saveSkill(data: SessionSkillData): void {
  if (typeof window === "undefined" || !window.sessionStorage) {
    return;
  }

  try {
    const storageKey = `skill_${data.username.toLowerCase()}`;
    const serialized = JSON.stringify(data);
    sessionStorage.setItem(storageKey, serialized);
  } catch (error) {
    if (error instanceof Error && error.name === "QuotaExceededError") {
      console.warn(
        "SessionStorage quota exceeded. Could not save skill data."
      );
    } else {
      console.error("Failed to save skill data:", error);
    }
  }
}

/**
 * Retrieves skill data from sessionStorage.
 *
 * @param username - Twitter username to retrieve
 * @returns Session skill data or null if not found or invalid
 */
export function getSkill(username: string): SessionSkillData | null {
  if (typeof window === "undefined" || !window.sessionStorage) {
    return null;
  }

  try {
    const storageKey = `skill_${username.toLowerCase()}`;
    const item = sessionStorage.getItem(storageKey);

    if (!item) {
      return null;
    }

    const parsed = JSON.parse(item);

    if (
      typeof parsed === "object" &&
      parsed !== null &&
      typeof parsed.username === "string" &&
      typeof parsed.displayName === "string" &&
      typeof parsed.skillMarkdown === "string" &&
      typeof parsed.generatedAt === "string"
    ) {
      return {
        ...parsed,
        avatarUrl:
          typeof parsed.avatarUrl === "string" ? parsed.avatarUrl : undefined,
      } as SessionSkillData;
    }

    return null;
  } catch (error) {
    console.error("Failed to retrieve skill data:", error);
    return null;
  }
}
