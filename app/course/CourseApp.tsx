"use client";

import {
  ArrowLeft,
  ArrowRight,
  Beaker,
  Check,
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  Menu,
  Target,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ChapterTableOfContents,
  type ChapterTocItem,
} from "./ChapterTableOfContents";
import { courseChapters, getChapterBySlug } from "./course-data";
import { LessonBlocks } from "./LessonBlocks";
import { Sidebar } from "./Sidebar";
import type { ProgressState } from "./types";

const PROGRESS_KEY = "sqlalchemy-course-progress-v2";
const LEGACY_PROGRESS_KEY = "sqlalchemy-course-progress-v1";
const legacyChapterSlugs = [
  "sql-to-sqlalchemy",
  "engine-and-pool",
  "transactions-and-session",
  "when-sql-executes",
  "declarative-mapping",
  "select-join-crud",
  "relationships-and-n-plus-one",
];

const emptyProgress: ProgressState = {
  completedChapterSlugs: [],
  quizAnswers: {},
  updatedAt: "",
};

function readProgress(): ProgressState {
  try {
    const stored = window.localStorage.getItem(PROGRESS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<ProgressState>;
      const validSlugs = new Set(courseChapters.map((chapter) => chapter.slug));
      return {
        completedChapterSlugs: Array.isArray(parsed.completedChapterSlugs)
          ? [
              ...new Set(
                parsed.completedChapterSlugs.filter(
                  (slug): slug is string =>
                    typeof slug === "string" && validSlugs.has(slug),
                ),
              ),
            ]
          : [],
        quizAnswers:
          parsed.quizAnswers && typeof parsed.quizAnswers === "object"
            ? parsed.quizAnswers
            : {},
        updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
      };
    }

    const legacyStored = window.localStorage.getItem(LEGACY_PROGRESS_KEY);
    if (!legacyStored) return emptyProgress;

    const legacy = JSON.parse(legacyStored) as {
      completedChapterIds?: unknown;
      quizAnswers?: unknown;
      updatedAt?: unknown;
    };
    const completedChapterSlugs = Array.isArray(legacy.completedChapterIds)
      ? [
          ...new Set(
            legacy.completedChapterIds.flatMap((id) => {
              if (typeof id !== "number") return [];
              const slug = legacyChapterSlugs[id - 1];
              return slug ? [slug] : [];
            }),
          ),
        ]
      : [];
    const migrated: ProgressState = {
      completedChapterSlugs,
      quizAnswers:
        legacy.quizAnswers && typeof legacy.quizAnswers === "object"
          ? (legacy.quizAnswers as Record<string, string>)
          : {},
      updatedAt: typeof legacy.updatedAt === "string" ? legacy.updatedAt : "",
    };
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(migrated));
    return migrated;
  } catch {
    return emptyProgress;
  }
}

export function CourseApp({ initialSlug }: { initialSlug: string }) {
  const chapter = getChapterBySlug(initialSlug) ?? courseChapters[0];
  const chapterIndex = courseChapters.findIndex((item) => item.id === chapter.id);
  const previous = courseChapters[chapterIndex - 1];
  const next = courseChapters[chapterIndex + 1];
  const [progress, setProgress] = useState<ProgressState>(emptyProgress);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // localStorage is intentionally restored only after client hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(readProgress());
    setHydrated(true);
  }, []);

  function persistProgress(nextProgress: ProgressState) {
    setProgress(nextProgress);
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(nextProgress));
  }

  function answerQuiz(optionId: string) {
    persistProgress({
      ...progress,
      quizAnswers: {
        ...progress.quizAnswers,
        [chapter.slug]: optionId,
      },
      updatedAt: new Date().toISOString(),
    });
  }

  function toggleComplete() {
    const completed = progress.completedChapterSlugs.includes(chapter.slug);
    persistProgress({
      ...progress,
      completedChapterSlugs: completed
        ? progress.completedChapterSlugs.filter((slug) => slug !== chapter.slug)
        : [...progress.completedChapterSlugs, chapter.slug].sort(
            (first, second) =>
              courseChapters.findIndex((item) => item.slug === first) -
              courseChapters.findIndex((item) => item.slug === second),
          ),
      updatedAt: new Date().toISOString(),
    });
  }

  const selectedAnswer = progress.quizAnswers[chapter.slug];
  const answeredCorrectly = selectedAnswer === chapter.quiz.correctOption;
  const chapterCompleted = progress.completedChapterSlugs.includes(chapter.slug);
  const chapterPositionPercentage = Math.round(
    ((chapterIndex + 1) / courseChapters.length) * 100,
  );
  const chapterTocItems = useMemo<ChapterTocItem[]>(
    () => [
      { id: "chapter-overview", label: "章節概要" },
      ...chapter.blocks.flatMap((block, index) =>
        block.type === "callout" && block.showInToc === false
          ? []
          : [
              {
                id: `lesson-section-${index + 1}`,
                label: block.title,
              },
            ],
      ),
      { id: "chapter-objectives", label: "本章學習目標" },
      { id: "chapter-quiz", label: "知識檢核" },
      { id: "chapter-references", label: "官方參考" },
    ],
    [chapter.blocks],
  );

  return (
    <div className="course-app">
      <header className="topbar">
        <div className="brand-cluster">
          <button
            className="icon-button menu-button"
            type="button"
            aria-label="開啟課程目錄"
            onClick={() => setMenuOpen(true)}
          >
            <Menu aria-hidden="true" />
          </button>
          <Link className="brand" href="/chapter/sql-to-sqlalchemy">
            <span className="brand-mark">
              <Beaker aria-hidden="true" />
            </span>
            <span>
              <strong>SQLAlchemy</strong>
              <em>煉金術課堂</em>
            </span>
          </Link>
        </div>

        <div className="top-progress">
          <span>
            第 {chapter.id} 章・{chapter.shortTitle}
          </span>
          <div
            className="progress-track"
            aria-label={`章節進度 ${chapterPositionPercentage}%`}
          >
            <span style={{ width: `${chapterPositionPercentage}%` }} />
          </div>
          <small>
            {chapter.id} / {courseChapters.length}
          </small>
        </div>

        <button
          className={`complete-button ${chapterCompleted ? "is-complete" : ""}`}
          type="button"
          onClick={toggleComplete}
          disabled={!hydrated}
        >
          <CheckCircle2 aria-hidden="true" />
          {chapterCompleted ? "已完成" : "完成本章"}
        </button>
      </header>

      <div className="course-grid">
        <Sidebar
          chapters={courseChapters}
          activeChapterId={chapter.id}
          completedChapterSlugs={progress.completedChapterSlugs}
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
        />

        <main className="lesson-main">
          <article>
            <header className="lesson-hero" id="chapter-overview">
              <h1>{chapter.title}</h1>
              <p>{chapter.subtitle}</p>
              {chapter.overviewNote && (
                <aside
                  className="overview-note"
                  aria-label="適用對象提醒"
                >
                  <CircleAlert aria-hidden="true" />
                  <div>
                    <strong>適用對象</strong>
                    <span>{chapter.overviewNote}</span>
                  </div>
                </aside>
              )}
            </header>

            <ChapterTableOfContents items={chapterTocItems} mode="mobile" />

            <LessonBlocks blocks={chapter.blocks} />

            <section
              className="lesson-section objectives"
              id="chapter-objectives"
            >
              <div className="section-heading">
                <h2>
                  <Target aria-hidden="true" />
                  本章學習目標
                </h2>
              </div>
              <ol>
                {chapter.objectives.map((objective) => (
                  <li key={objective}>
                    <Check aria-hidden="true" />
                    {objective}
                  </li>
                ))}
              </ol>
            </section>

            <section
              className="knowledge-check"
              id="chapter-quiz"
              aria-labelledby="quiz-heading"
            >
              <div className="quiz-heading">
                <div>
                  <span>知識檢核</span>
                  {selectedAnswer && (
                    <strong
                      className={
                        answeredCorrectly ? "quiz-correct" : "quiz-incorrect"
                      }
                    >
                      {answeredCorrectly ? (
                        <CheckCircle2 aria-hidden="true" />
                      ) : (
                        <XCircle aria-hidden="true" />
                      )}
                      {answeredCorrectly ? "答對了" : "再想一下"}
                    </strong>
                  )}
                </div>
                <h2 id="quiz-heading">{chapter.quiz.question}</h2>
              </div>
              <div className="quiz-options">
                {chapter.quiz.options.map((option) => {
                  const selected = selectedAnswer === option.id;
                  const correct =
                    selected && option.id === chapter.quiz.correctOption;
                  return (
                    <button
                      className={`quiz-option ${selected ? "is-selected" : ""} ${
                        correct ? "is-correct" : ""
                      }`}
                      type="button"
                      aria-pressed={selected}
                      key={option.id}
                      onClick={() => answerQuiz(option.id)}
                    >
                      <span className="radio-dot" />
                      <span>{option.label}</span>
                      {correct && <Check aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
              {selectedAnswer && (
                <p
                  className={`quiz-explanation ${
                    answeredCorrectly ? "is-correct" : ""
                  }`}
                  aria-live="polite"
                >
                  {chapter.quiz.explanation}
                </p>
              )}
            </section>

            <section className="official-references" id="chapter-references">
              <h2>官方參考</h2>
              <div>
                {chapter.references.map((reference) => (
                  <a
                    href={reference.href}
                    target="_blank"
                    rel="noreferrer"
                    key={reference.href}
                  >
                    {reference.label}
                    <ExternalLink aria-hidden="true" />
                  </a>
                ))}
              </div>
            </section>

            <nav className="lesson-pagination" aria-label="前後章節">
              {previous ? (
                <Link href={`/chapter/${previous.slug}`} className="page-link">
                  <ArrowLeft aria-hidden="true" />
                  <span>
                    <small>上一章</small>
                    {previous.shortTitle}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link
                  href={`/chapter/${next.slug}`}
                  className="page-link page-link-next"
                  onClick={() => {
                    if (!chapterCompleted) {
                      toggleComplete();
                    }
                  }}
                >
                  <span>
                    <small>下一章</small>
                    {next.shortTitle}
                  </span>
                  <ArrowRight aria-hidden="true" />
                </Link>
              ) : (
                <button
                  className="page-link page-link-next"
                  type="button"
                  onClick={toggleComplete}
                >
                  <span>
                    <small>課程完成</small>
                    標記最後一章
                  </span>
                  <CheckCircle2 aria-hidden="true" />
                </button>
              )}
            </nav>
          </article>
        </main>

        <ChapterTableOfContents items={chapterTocItems} mode="desktop" />
      </div>
    </div>
  );
}
