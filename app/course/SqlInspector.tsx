"use client";

import { ChevronDown, ChevronUp, TerminalSquare } from "lucide-react";
import { useState } from "react";
import type { CourseChapter } from "./types";

interface SqlInspectorProps {
  chapter: CourseChapter;
  mode: "desktop" | "mobile";
}

export function SqlInspector({ chapter, mode }: SqlInspectorProps) {
  const [echoEnabled, setEchoEnabled] = useState(true);
  const [expanded, setExpanded] = useState(mode === "desktop");
  const visibleLines = expanded ? chapter.sqlLog : chapter.sqlLog.slice(0, 3);

  return (
    <aside
      className={`sql-inspector sql-inspector-${mode} ${
        expanded ? "is-expanded" : ""
      }`}
      aria-label="SQL 觀察窗"
    >
      <div className="inspector-header">
        <div>
          <TerminalSquare aria-hidden="true" />
          <strong>SQL 觀察窗</strong>
        </div>
        {mode === "mobile" && (
          <button
            className="icon-button"
            type="button"
            aria-label={expanded ? "收合 SQL 觀察窗" : "展開 SQL 觀察窗"}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? (
              <ChevronUp aria-hidden="true" />
            ) : (
              <ChevronDown aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      <div className="echo-row">
        <span>echo=True</span>
        <button
          className={`switch ${echoEnabled ? "is-on" : ""}`}
          role="switch"
          type="button"
          aria-checked={echoEnabled}
          aria-label="切換 SQL echo 顯示"
          onClick={() => setEchoEnabled((value) => !value)}
        >
          <span />
        </button>
      </div>
      {echoEnabled ? (
        <div className="sql-log" aria-live="polite" data-testid="sql-log">
          {visibleLines.map((line, index) => (
            <div className={`log-line log-${line.kind}`} key={`${line.text}-${index}`}>
              {line.text}
            </div>
          ))}
        </div>
      ) : (
        <div className="echo-off">
          <TerminalSquare aria-hidden="true" />
          <p>echo 已關閉。打開它，才能把 Python 動作和 SQL 對在一起。</p>
        </div>
      )}
      {mode === "desktop" && echoEnabled && (
        <button
          className="inspector-expand"
          type="button"
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "收合日誌" : "展開完整日誌"}
          {expanded ? (
            <ChevronUp aria-hidden="true" />
          ) : (
            <ChevronDown aria-hidden="true" />
          )}
        </button>
      )}
    </aside>
  );
}

