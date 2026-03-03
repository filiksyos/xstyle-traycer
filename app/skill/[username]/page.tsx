"use client";

import { getSkill } from "@/lib/storage/skill";
import type { SessionSkillData } from "@/lib/types";
import { usePathname, useRouter } from "next/navigation";
import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import { Suspense, useEffect, useState } from "react";
import remarkGfm from "remark-gfm";

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h1 className="text-lg font-bold mb-1 text-[#e5e5e5]">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-[13px] font-semibold text-[#aaa] uppercase tracking-widest mt-6 mb-2.5 pt-4 border-t border-[#1e1e1e]">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-sm font-semibold text-[#ccc] mt-4 mb-1.5">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="text-sm text-[#bbb] leading-relaxed mb-2.5">{children}</p>
  ),
  code: ({ node, className, children, ...props }) => {
    const isBlock = node?.type === "code";
    return (
      <code
        className={
          isBlock
            ? "bg-transparent border-none p-0 text-xs font-mono text-[#888]"
            : "bg-[#161616] border border-[#2a2a2a] rounded px-1.5 py-0.5 text-xs font-mono text-[#888]"
        }
        {...props}
      >
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="bg-[#161616] border border-[#2a2a2a] rounded-lg p-4 overflow-x-auto mb-4">
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <table className="w-full border-collapse text-sm mb-4">{children}</table>
  ),
  th: ({ children }) => (
    <th className="text-left px-2.5 py-1.5 text-[#666] font-medium border-b border-[#1e1e1e]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-2.5 py-1.5 text-[#bbb] border-b border-[#141414]">
      {children}
    </td>
  ),
  hr: () => <hr className="border-[#1e1e1e] my-4" />,
  ul: ({ children }) => (
    <ul className="text-sm text-[#bbb] pl-5 mb-2.5 space-y-1">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="text-sm text-[#bbb] pl-5 mb-2.5 space-y-1">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-[#e5e5e5]">{children}</strong>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-[#333] pl-4 text-[#888] italic my-3">
      {children}
    </blockquote>
  ),
};

function processFrontmatter(skillMarkdown: string): string {
  if (!skillMarkdown.startsWith("---")) {
    return skillMarkdown;
  }
  const closeIdx = skillMarkdown.indexOf("---", 3);
  if (closeIdx === -1) {
    return skillMarkdown;
  }
  const frontmatter = skillMarkdown.slice(0, closeIdx + 3);
  const rest = skillMarkdown.slice(closeIdx + 3);
  return `\`\`\`yaml\n${frontmatter}\n\`\`\`\n${rest}`;
}

function SkillPageInner() {
  const router = useRouter();
  const pathname = usePathname();
  const username = pathname.split("/").pop() ?? "";

  const [skillData, setSkillData] = useState<SessionSkillData | null>(null);
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!username) {
      router.push("/");
      return;
    }
    const data = getSkill(username);
    if (data === null) {
      router.push("/");
      return;
    }
    setSkillData(data);
  }, [username, router]);

  if (skillData === null) {
    return <div className="flex h-dvh" />;
  }

  const processedMarkdown = processFrontmatter(skillData.skillMarkdown);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(skillData!.skillMarkdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleDownload() {
    const blob = new Blob([skillData!.skillMarkdown], {
      type: "text/markdown",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${username}-skill.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#e5e5e5]">
      <div className="max-w-[720px] mx-auto px-6 py-10 pb-20">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="text-sm text-[#555] hover:text-[#aaa] mb-7 inline-block"
        >
          ← Generate another
        </button>

        <div className="flex items-center gap-3.5 mb-7">
          <div className="w-12 h-12 rounded-full bg-[#2a2a2a] overflow-hidden flex items-center justify-center text-lg font-bold text-[#888] flex-shrink-0">
            {imgError || !skillData.avatarUrl ? (
              <span>{skillData.displayName.charAt(0).toUpperCase()}</span>
            ) : (
              <img
                src={skillData.avatarUrl}
                className="w-full h-full object-cover"
                onError={() => setImgError(true)}
                alt=""
              />
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-base font-semibold">{skillData.displayName}</span>
            <span className="text-sm text-[#666]">@{skillData.username}</span>
          </div>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-lg border border-[#333] bg-transparent text-[#ccc] text-[13px] font-semibold px-3.5 py-2"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="rounded-lg bg-[#e5e5e5] text-[#0a0a0a] text-[13px] font-semibold px-3.5 py-2"
            >
              Download
            </button>
          </div>
        </div>

        <div className="border border-[#1e1e1e] rounded-xl bg-[#0f0f0f] px-8 py-7">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {processedMarkdown}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

export default function SkillPage() {
  return (
    <Suspense fallback={<div className="flex h-dvh" />}>
      <SkillPageInner />
    </Suspense>
  );
}
