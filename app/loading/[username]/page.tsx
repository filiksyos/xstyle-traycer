"use client";

import { saveSkill } from "@/lib/storage/skill";
import type { Tweet, XUserProfile } from "@/lib/types";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

function LoadingPageInner() {
  const router = useRouter();
  const pathname = usePathname();
  const rawUsername = pathname.split("/").pop() ?? "";
  const username = rawUsername.replace(/^@/, "").trim();

  const [status, setStatus] = useState("Fetching tweets…");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function runPipeline() {
    setIsLoading(true);
    setError(null);
    setStatus("Fetching tweets…");

    try {
      const res1 = await fetch("/api/fetch-tweets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });

      if (!res1.ok) {
        let errorMessage = "Failed to fetch tweets.";
        try {
          const errorData = (await res1.json()) as { error?: string };
          errorMessage = errorData.error ?? errorMessage;
        } catch {
          /* use fallback */
        }
        setError(errorMessage);
        setIsLoading(false);
        return;
      }

      const { profile, tweets } = (await res1.json()) as {
        profile: XUserProfile;
        tweets: Tweet[];
      };

      setStatus("Generating skill…");

      const res2 = await fetch("/api/generate-skill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, profile, tweets }),
      });

      if (!res2.ok) {
        let errorMessage = "Skill generation failed.";
        try {
          const errorData = (await res2.json()) as { error?: string };
          errorMessage = errorData.error ?? errorMessage;
        } catch {
          /* use fallback */
        }
        setError(errorMessage);
        setIsLoading(false);
        return;
      }

      const { skillMarkdown } = (await res2.json()) as { skillMarkdown: string };

      saveSkill({
        username,
        displayName: profile.name,
        avatarUrl: profile.profile_image_url,
        skillMarkdown,
        generatedAt: new Date().toISOString(),
      });

      router.push("/skill/" + username);
    } catch {
      setError(
        "Something went wrong. Please check your connection and try again.",
      );
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (!username || !USERNAME_REGEX.test(username)) {
      router.push("/");
      return;
    }
    runPipeline();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a]">
      <div className="max-w-[360px] px-6 text-center">
        {isLoading && !error ? (
          <>
            <div
              className="mx-auto mb-5 h-9 w-9 animate-spin rounded-full border-4 border-[#2a2a2a] border-t-[#e5e5e5]"
              aria-hidden
            />
            <p className="mb-2 text-[15px] font-medium text-[#ccc]">{status}</p>
            <p className="text-[13px] text-[#555]">@{username}</p>
          </>
        ) : (
          error && (
            <>
              <span className="mb-4 block text-3xl" aria-hidden>
                ⚠
              </span>
              <p className="mb-1.5 text-[15px] font-medium text-[#f87171]">
                {error}
              </p>
              <p className="mb-6 text-[13px] text-[#666]">@{username}</p>
              <div className="flex justify-center gap-2.5">
                <button
                  type="button"
                  onClick={runPipeline}
                  className="rounded-lg bg-[#e5e5e5] px-4 py-2 text-[13px] font-semibold text-[#0a0a0a]"
                >
                  Try again
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/")}
                  className="rounded-lg border border-[#333] bg-transparent px-4 py-2 text-[13px] text-[#888]"
                >
                  ← Go back
                </button>
              </div>
            </>
          )
        )}
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a]">
      <div className="max-w-[360px] px-6 text-center">
        <div
          className="mx-auto mb-5 h-9 w-9 animate-spin rounded-full border-4 border-[#2a2a2a] border-t-[#e5e5e5]"
          aria-hidden
        />
        <p className="text-[15px] font-medium text-[#ccc]">Loading…</p>
      </div>
    </div>
  );
}

export default function LoadingPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <LoadingPageInner />
    </Suspense>
  );
}
