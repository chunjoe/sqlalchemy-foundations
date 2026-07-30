"use client";

import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  ExternalLink,
  Info,
  Lightbulb,
  Maximize2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { CodeBlock } from "./CodeBlock";
import type {
  CodeTab,
  FlowStep,
  LessonDefinition,
  LessonBlock,
  LessonImage,
  MatrixRow,
  ReviewQuestion,
} from "./types";

const publicBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

function HighlightedText({
  text,
  terms,
}: {
  text: string;
  terms?: string[];
}) {
  if (!terms?.length) {
    return text;
  }

  const escapedTerms = terms
    .toSorted((left, right) => right.length - left.length)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const termPattern = new RegExp(`(${escapedTerms.join("|")})`, "g");

  return text.split(termPattern).map((part, index) =>
    terms.includes(part) ? (
      <code className="schema-name-chip" key={`${part}-${index}`}>
        {part}
      </code>
    ) : (
      part
    ),
  );
}

function DefinitionList({
  definitions,
  className,
  label,
}: {
  definitions: LessonDefinition[];
  className: string;
  label: string;
}) {
  return (
    <dl
      className={`lesson-definition-list ${className}`}
      aria-label={label}
    >
      {definitions.map((definition) => (
        <div key={definition.term}>
          <dt>{definition.term}</dt>
          <dd>{definition.description}</dd>
        </div>
      ))}
    </dl>
  );
}

function LessonImageCaption({ image }: { image: LessonImage }) {
  if (image.captionItems?.length) {
    return (
      <ul className="lesson-image-caption-items">
        {image.captionItems.map((item) => (
          <li className={`caption-${item.tone}`} key={item.label}>
            <strong>{item.label}</strong>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    );
  }

  return image.caption ?? null;
}

function ConceptBlock({
  title,
  paragraphs,
  bullets,
  highlightTerms,
  supplement,
  image,
  sectionId,
}: Extract<LessonBlock, { type: "concept" }> & { sectionId: string }) {
  const [isImageExpanded, setIsImageExpanded] = useState(false);
  const imageDialogTitleId = useId();
  const imageTriggerRef = useRef<HTMLButtonElement>(null);

  const closeExpandedImage = () => {
    setIsImageExpanded(false);
    imageTriggerRef.current?.focus();
  };

  useEffect(() => {
    if (!isImageExpanded) {
      return;
    }

    const previousBodyOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsImageExpanded(false);
        imageTriggerRef.current?.focus();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isImageExpanded]);

  return (
    <section
      id={sectionId}
      className={`lesson-section ${image ? "concept-with-visual" : ""}`}
    >
      <h2>{title}</h2>
      <div
        className={
          image
            ? `concept-layout concept-layout-${image.layout ?? "standard"}`
            : undefined
        }
      >
        <div className="prose">
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>
              <HighlightedText text={paragraph} terms={highlightTerms} />
            </p>
          ))}
          {bullets && (
            <ul>
              {bullets.map((bullet) => (
                <li key={bullet}>
                  <HighlightedText text={bullet} terms={highlightTerms} />
                </li>
              ))}
            </ul>
          )}
          {supplement && (
            <aside className="concept-supplement">
              <h3>{supplement.title}</h3>
              <p>{supplement.body}</p>
            </aside>
          )}
        </div>
        {image && (
          <figure className="concept-visual">
            <button
              ref={imageTriggerRef}
              className="concept-visual-trigger"
              type="button"
              aria-label={`放大圖片：${title}`}
              onClick={() => setIsImageExpanded(true)}
            >
              {/* The generated lesson graphic is already optimized and should render as-is. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${publicBasePath}${image.src}`}
                alt={image.alt}
                width={image.width}
                height={image.height}
                loading="lazy"
                decoding="async"
              />
              <span className="concept-visual-zoom" aria-hidden="true">
                <Maximize2 />
                點擊放大
              </span>
            </button>
            {(image.caption || image.captionItems?.length) && (
              <figcaption
                className={
                  image.captionItems?.length
                    ? "concept-visual-caption-list"
                    : undefined
                }
              >
                <LessonImageCaption image={image} />
              </figcaption>
            )}
          </figure>
        )}
      </div>
      {image && isImageExpanded ? (
        <div
          className="image-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby={imageDialogTitleId}
        >
          <button
            className="image-lightbox-backdrop"
            type="button"
            aria-label="關閉放大圖片"
            onClick={closeExpandedImage}
          />
          <div
            className={`image-lightbox-panel ${
              supplement ? "has-companion" : ""
            }`}
          >
            <div className="image-lightbox-toolbar">
              <div>
                <h3 id={imageDialogTitleId}>{title}</h3>
                <span>手機上可捲動查看圖片細節</span>
              </div>
              <button
                className="image-lightbox-close"
                type="button"
                aria-label="關閉放大圖片"
                autoFocus
                onClick={closeExpandedImage}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            <div
              className={`image-lightbox-body ${
                supplement ? "has-companion" : ""
              }`}
            >
              <div className="image-lightbox-visual">
                <div className="image-lightbox-canvas">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${publicBasePath}${image.src}`}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                  />
                </div>
                {(image.caption || image.captionItems?.length) && (
                  <div
                    className={`image-lightbox-caption ${
                      image.captionItems?.length
                        ? "image-lightbox-caption-list"
                        : ""
                    }`}
                  >
                    <LessonImageCaption image={image} />
                  </div>
                )}
              </div>
              {supplement && (
                <aside className="image-lightbox-companion">
                  <span className="image-lightbox-companion-kicker">
                    圖片補充
                  </span>
                  <h4>{supplement.title}</h4>
                  <p>{supplement.body}</p>
                  <CodeBlock
                    code={supplement.code.code}
                    language={supplement.code.language}
                    label={supplement.code.label}
                  />
                  {supplement.code.caption && (
                    <p className="image-lightbox-companion-caption">
                      {supplement.code.caption}
                    </p>
                  )}
                  {supplement.definitions && (
                    <DefinitionList
                      definitions={supplement.definitions}
                      className="image-lightbox-companion-definitions"
                      label="ORM、Core 與原生 SQL 的差異"
                    />
                  )}
                </aside>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function CalloutBlock({
  title,
  body,
  tone,
  highlightTerms,
  action,
  sectionId,
}: Extract<LessonBlock, { type: "callout" }> & { sectionId: string }) {
  const Icon =
    tone === "warning"
      ? AlertTriangle
      : tone === "success"
        ? CheckCircle2
        : tone === "review"
          ? BookOpen
          : Info;
  return (
    <aside id={sectionId} className={`callout callout-${tone}`}>
      <Icon aria-hidden="true" />
      <div className="callout-copy">
        <h3>{title}</h3>
        <p>
          <HighlightedText text={body} terms={highlightTerms} />
        </p>
      </div>
      {action && (
        <Link
          className="callout-action"
          href={action.href}
          aria-label={action.ariaLabel}
        >
          {action.label}
          <ArrowRight aria-hidden="true" />
        </Link>
      )}
    </aside>
  );
}

function FlowBlock({
  title,
  intro,
  steps,
  sectionId,
}: Extract<LessonBlock, { type: "flow" }> & { sectionId: string }) {
  const [selectedIndex, setSelectedIndex] = useState(() => {
    const flushIndex = steps.findIndex((step) =>
      step.title.toLowerCase().includes("flush"),
    );
    return flushIndex >= 0 ? flushIndex : 0;
  });

  return (
    <section id={sectionId} className="lesson-section flow-section">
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

function CodeLessonVisual({
  image,
  title,
}: {
  image: LessonImage;
  title: string;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const dialogTitleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);

  const closeExpandedImage = () => {
    setIsExpanded(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!isExpanded) {
      return;
    }

    const previousBodyOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsExpanded(false);
        triggerRef.current?.focus();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isExpanded]);

  return (
    <>
      <figure className="concept-visual code-lesson-visual">
        <button
          ref={triggerRef}
          className="concept-visual-trigger"
          type="button"
          aria-label={`放大圖片：${title}`}
          onClick={() => setIsExpanded(true)}
        >
          {/* The generated lesson graphic is already optimized and should render as-is. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${publicBasePath}${image.src}`}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading="lazy"
            decoding="async"
          />
          <span className="concept-visual-zoom" aria-hidden="true">
            <Maximize2 />
            點擊放大
          </span>
        </button>
        {(image.caption || image.captionItems?.length) && (
          <figcaption
            className={
              image.captionItems?.length
                ? "concept-visual-caption-list"
                : undefined
            }
          >
            <LessonImageCaption image={image} />
          </figcaption>
        )}
      </figure>
      {isExpanded ? (
        <div
          className="image-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby={dialogTitleId}
        >
          <button
            className="image-lightbox-backdrop"
            type="button"
            aria-label="關閉放大圖片"
            onClick={closeExpandedImage}
          />
          <div className="image-lightbox-panel">
            <div className="image-lightbox-toolbar">
              <div>
                <h3 id={dialogTitleId}>{title}</h3>
                <span>手機上可捲動查看圖片細節</span>
              </div>
              <button
                className="image-lightbox-close"
                type="button"
                aria-label="關閉放大圖片"
                autoFocus
                onClick={closeExpandedImage}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            <div className="image-lightbox-body">
              <div className="image-lightbox-visual">
                <div className="image-lightbox-canvas">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${publicBasePath}${image.src}`}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                  />
                </div>
                {(image.caption || image.captionItems?.length) && (
                  <div
                    className={`image-lightbox-caption ${
                      image.captionItems?.length
                        ? "image-lightbox-caption-list"
                        : ""
                    }`}
                  >
                    <LessonImageCaption image={image} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function CodeLessonBlock({
  title,
  intro,
  overview,
  tabs,
  initialTab,
  definitions,
  image,
  sectionId,
}: Extract<LessonBlock, { type: "code" }> & { sectionId: string }) {
  const defaultTab = initialTab ?? tabs[0].id;
  const [activeTab, setActiveTab] = useState(defaultTab);
  const active = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];

  return (
    <section
      id={sectionId}
      className={`lesson-section code-lesson ${
        image ? "code-lesson-with-visual" : ""
      }`}
    >
      <div className="section-heading">
        <h2>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      {overview && (
        <div
          className={`code-lesson-overview ${
            image
              ? `code-lesson-overview-${image.layout ?? "standard"}`
              : ""
          }`}
        >
          <div className="prose">
            <h3>{overview.title}</h3>
            {overview.paragraphs.map((paragraph) => (
              <p key={paragraph}>
                <HighlightedText
                  text={paragraph}
                  terms={overview.highlightTerms}
                />
              </p>
            ))}
            {overview.bullets && (
              <ul>
                {overview.bullets.map((bullet) => (
                  <li key={bullet}>
                    <HighlightedText
                      text={bullet}
                      terms={overview.highlightTerms}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
          {image && <CodeLessonVisual image={image} title={overview.title} />}
        </div>
      )}
      <div className={image && !overview ? "code-lesson-layout" : undefined}>
        <div className={image && !overview ? "code-lesson-main" : undefined}>
          <div
            className="code-tabs"
            role="tablist"
            aria-label={`${title}程式碼`}
          >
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
            {active.caption && (
              <p className="code-caption">{active.caption}</p>
            )}
            {definitions && (
              <DefinitionList
                definitions={definitions}
                className="code-comparison-definitions"
                label={`${title}的 ORM、Core 與原生 SQL 差異`}
              />
            )}
          </div>
        </div>
        {image && !overview && (
          <CodeLessonVisual image={image} title={title} />
        )}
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
  sectionId,
}: Extract<LessonBlock, { type: "matrix" }> & { sectionId: string }) {
  return (
    <section id={sectionId} className="lesson-section matrix-section">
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

function ReviewQuestionsBlock({
  title,
  intro,
  items,
  sectionId,
}: Extract<LessonBlock, { type: "review-questions" }> & {
  sectionId: string;
}) {
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());

  function toggleAnswer(id: string) {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <section id={sectionId} className="lesson-section review-section">
      <div className="section-heading">
        <h2>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      <div className="review-question-list">
        {items.map((item: ReviewQuestion, index: number) => {
          const expanded = openIds.has(item.id);
          const answerId = `review-answer-${item.id}`;
          return (
            <article
              className={`review-question-card ${expanded ? "is-open" : ""}`}
              key={item.id}
            >
              <button
                className="review-question-trigger"
                type="button"
                aria-expanded={expanded}
                aria-controls={answerId}
                onClick={() => toggleAnswer(item.id)}
              >
                <span className="review-question-number" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="review-question-copy">
                  <strong>{item.question}</strong>
                  <small>{expanded ? "隱藏答案" : "查看答案"}</small>
                </span>
                <ChevronDown className="review-chevron" aria-hidden="true" />
              </button>
              <div
                className="review-answer"
                id={answerId}
                role="region"
                aria-label={`${item.question}的答案`}
                hidden={!expanded}
              >
                <div className="review-answer-summary">
                  <Lightbulb aria-hidden="true" />
                  <div>
                    <strong>一句話答案</strong>
                    <p>{item.summary}</p>
                  </div>
                </div>
                <div className="review-answer-detail">
                  {item.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                {item.code && (
                  <CodeBlock
                    code={item.code.code}
                    language={item.code.language}
                    label={item.code.label}
                  />
                )}
                <a
                  className="review-answer-reference"
                  href={item.reference.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  官方依據：{item.reference.label}
                  <ExternalLink aria-hidden="true" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function LessonBlocks({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        const key = `${block.type}-${block.title}-${index}`;
        const sectionId = `lesson-section-${index + 1}`;
        if (block.type === "concept") {
          return <ConceptBlock {...block} sectionId={sectionId} key={key} />;
        }
        if (block.type === "callout") {
          return <CalloutBlock {...block} sectionId={sectionId} key={key} />;
        }
        if (block.type === "flow") {
          return <FlowBlock {...block} sectionId={sectionId} key={key} />;
        }
        if (block.type === "code") {
          return <CodeLessonBlock {...block} sectionId={sectionId} key={key} />;
        }
        if (block.type === "review-questions") {
          return (
            <ReviewQuestionsBlock
              {...block}
              sectionId={sectionId}
              key={key}
            />
          );
        }
        return <MatrixBlock {...block} sectionId={sectionId} key={key} />;
      })}
    </>
  );
}
