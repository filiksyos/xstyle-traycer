"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

export default function Home() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit() {
    const trimmed = value.trim().replace(/^@/, "").trim();
    if (!trimmed) return;

    if (!USERNAME_REGEX.test(trimmed)) {
      setError("Invalid username. Only letters, numbers, and underscores.");
      return;
    }

    setError(null);
    router.push("/loading/" + trimmed);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-[#e5e5e5]">
      <header className="border-b border-[#222] px-6 py-4">
        <h1 className="text-sm font-semibold">XStyle</h1>
      </header>
      <main className="flex flex-1 items-center justify-center px-6">
        <div className="max-w-[420px] w-full">
          <h2 className="mb-2 text-2xl font-bold tracking-tight">
            Generate your SKILL.md
          </h2>
          <p className="mb-7 text-sm leading-relaxed text-[#888]">
            Enter a Twitter username to create a humanizer SKILL.md from their
            profile.
          </p>
          <label
            className="mb-2 block text-xs font-medium text-[#aaa]"
            htmlFor="username"
          >
            Twitter username
          </label>
          <div className="flex gap-2">
            <input
              id="username"
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder="@username"
              className="flex-1 rounded-lg border border-[#333] bg-[#111] px-3.5 py-2.5 text-[15px] text-[#e5e5e5] outline-none placeholder:text-[#555]"
              aria-describedby={error ? "username-error" : undefined}
            />
            <button
              type="button"
              onClick={handleSubmit}
              disabled={value.trim() === ""}
              className="rounded-lg bg-[#e5e5e5] px-4 py-2.5 text-sm font-semibold text-[#0a0a0a] disabled:cursor-not-allowed disabled:bg-[#2a2a2a] disabled:text-[#555]"
            >
              Generate
            </button>
          </div>
          {error ? (
            <p
              id="username-error"
              className="mt-1.5 text-xs text-[#f87171]"
              role="alert"
            >
              {error}
            </p>
          ) : null}
        </div>
      </main>
    </div>
  );
}
