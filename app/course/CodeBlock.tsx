"use client";

import { Check, Copy } from "lucide-react";
import {
  Highlight,
  themes,
  type Language,
  type RenderProps,
} from "prism-react-renderer";
import { useState } from "react";
import type { CodeLanguage } from "./types";

interface CodeBlockProps {
  code: string;
  language: CodeLanguage;
  label?: string;
}

export function CodeBlock({ code, language, label }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const normalizedCode = code.trim();

  async function copyCode() {
    await navigator.clipboard.writeText(normalizedCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="code-frame">
      <div className="code-toolbar">
        <span>{label ?? language.toUpperCase()}</span>
        <button
          className="icon-button copy-button"
          type="button"
          onClick={copyCode}
          aria-label={copied ? "已複製程式碼" : "複製程式碼"}
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          <span>{copied ? "已複製" : "複製"}</span>
        </button>
      </div>
      <Highlight
        theme={themes.github}
        code={normalizedCode}
        language={language as Language}
      >
        {({
          className,
          style,
          tokens,
          getLineProps,
          getTokenProps,
        }: RenderProps) => (
          <pre className={`${className} code-pre`} style={style}>
            <code>
              {tokens.map((line, lineIndex) => (
                <span
                  key={`line-${lineIndex}`}
                  {...getLineProps({ line })}
                  className="code-line"
                >
                  <span className="line-number" aria-hidden="true">
                    {lineIndex + 1}
                  </span>
                  <span className="line-code">
                    {line.map((token, tokenIndex) => (
                      <span
                        key={`token-${tokenIndex}`}
                        {...getTokenProps({ token })}
                      />
                    ))}
                  </span>
                </span>
              ))}
            </code>
          </pre>
        )}
      </Highlight>
    </div>
  );
}
