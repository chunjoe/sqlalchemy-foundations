"use client";

import {
  AlertTriangle,
  CheckCircle2,
  CircleDot,
  Info,
  Lightbulb,
} from "lucide-react";
import { useState } from "react";
import { CodeBlock } from "./CodeBlock";
import type {
  CodeTab,
  FlowStep,
  LessonBlock,
  MatrixRow,
} from "./types";

function ConceptBlock({
  title,
  paragraphs,
  bullets,
}: Extract<LessonBlock, { type: "concept" }>) {
  return (
    <section className="lesson-section">
      <h2>{title}</h2>
      <div className="prose">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {bullets && (
          <ul>
            {bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function CalloutBlock({
  title,
  body,
  tone,
}: Extract<LessonBlock, { type: "callout" }>) {
  const Icon =
    tone === "warning"
      ? AlertTriangle
      : tone === "success"
        ? CheckCircle2
        : Info;
  return (
    <aside className={`callout callout-${tone}`}>
      <Icon aria-hidden="true" />
      <div>
        <h3>{title}</h3>
        <p>{body}</p>
      </div>
    </aside>
  );
}

function FlowBlock({
  title,
  intro,
  steps,
}: Extract<LessonBlock, { type: "flow" }>) {
  const [selectedIndex, setSelectedIndex] = useState(() => {
    const flushIndex = steps.findIndex((step) =>
      step.title.toLowerCase().includes("flush"),
    );
    return flushIndex >= 0 ? flushIndex : 0;
  });

  return (
    <section className="lesson-section flow-section">
      <div className="section-heading">
        <h2>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      <div className="execution-flow" data-testid="execution-flow">
        {steps.map((step: FlowStep, index: number) => {
          const selected = index === selectedIndex;
          return (
            <button
              key={`${step.title}-${index}`}
              className={`flow-step flow-${step.tone ?? "neutral"} ${
                selected ? "is-selected" : ""
              }`}
              type="button"
              aria-pressed={selected}
              onClick={() => setSelectedIndex(index)}
            >
              <span className="step-index">{index + 1}</span>
              <span className="step-copy">
                <strong>{step.title}</strong>
                <span>{step.detail}</span>
                {step.code && <code>{step.code}</code>}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function CodeLessonBlock({
  title,
  intro,
  tabs,
  initialTab,
}: Extract<LessonBlock, { type: "code" }>) {
  const defaultTab = initialTab ?? tabs[0].id;
  const [activeTab, setActiveTab] = useState(defaultTab);
  const active = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];

  return (
    <section className="lesson-section code-lesson">
      <div className="section-heading">
        <h2>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      <div className="code-tabs" role="tablist" aria-label={`${title}程式碼`}>
        {tabs.map((tab: CodeTab) => (
          <button
            className={tab.id === active.id ? "is-active" : ""}
            type="button"
            role="tab"
            aria-selected={tab.id === active.id}
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="code-tab-panel">
        <CodeBlock
          key={active.id}
          code={active.code}
          language={active.language}
          label={active.label}
        />
        {active.caption && <p className="code-caption">{active.caption}</p>}
      </div>
    </section>
  );
}

function StatusIcon({ status }: Pick<MatrixRow, "status">) {
  if (status === "committed") {
    return <CheckCircle2 aria-label="已提交" />;
  }
  if (status === "sent") {
    return <CircleDot aria-label="SQL 已送出" />;
  }
  if (status === "maybe") {
    return <Lightbulb aria-label="視情況而定" />;
  }
  return <span className="status-empty" aria-label="沒有 SQL" />;
}

function MatrixBlock({
  title,
  intro,
  rows,
}: Extract<LessonBlock, { type: "matrix" }>) {
  return (
    <section className="lesson-section matrix-section">
      <div className="section-heading">
        <h2>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      <div className="matrix-wrap">
        <table>
          <thead>
            <tr>
              <th>Python 動作</th>
              <th>SQL 時機</th>
              <th>交易狀態</th>
              <th>你要記得</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row: MatrixRow) => (
              <tr key={row.action}>
                <td>
                  <span className={`matrix-status status-${row.status}`}>
                    <StatusIcon status={row.status} />
                  </span>
                  <code>{row.action}</code>
                </td>
                <td>{row.sql}</td>
                <td>{row.transaction}</td>
                <td>{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function LessonBlocks({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        const key = `${block.type}-${block.title}-${index}`;
        if (block.type === "concept") {
          return <ConceptBlock {...block} key={key} />;
        }
        if (block.type === "callout") {
          return <CalloutBlock {...block} key={key} />;
        }
        if (block.type === "flow") {
          return <FlowBlock {...block} key={key} />;
        }
        if (block.type === "code") {
          return <CodeLessonBlock {...block} key={key} />;
        }
        return <MatrixBlock {...block} key={key} />;
      })}
    </>
  );
}
