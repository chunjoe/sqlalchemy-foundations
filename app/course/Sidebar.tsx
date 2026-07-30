"use client";

import {
  BookOpenText,
  Boxes,
  Braces,
  Check,
  CircleDot,
  FileCode2,
  Database,
  GitBranch,
  History,
  Layers3,
  LockKeyhole,
  TimerReset,
  X,
} from "lucide-react";
import Link from "next/link";
import type { CourseChapter } from "./types";

const chapterIcons = {
  "sql-to-sqlalchemy": Braces,
  "engine-and-pool": Database,
  "textual-sql-crud": FileCode2,
  "transactions-and-session": Layers3,
  "when-sql-executes": TimerReset,
  "declarative-mapping": Boxes,
  "alembic-migrations": History,
  "select-join-crud": GitBranch,
  "mvcc-isolation-and-locks": LockKeyhole,
  "relationships-and-n-plus-one": CircleDot,
};

interface SidebarProps {
  chapters: CourseChapter[];
  activeChapterId: number;
  completedChapterSlugs: string[];
  open: boolean;
  onClose: () => void;
}

export function Sidebar({
  chapters,
  activeChapterId,
  completedChapterSlugs,
  open,
  onClose,
}: SidebarProps) {
  return (
    <>
      <button
        className={`sidebar-backdrop ${open ? "is-open" : ""}`}
        type="button"
        aria-label="關閉課程目錄"
        onClick={onClose}
      />
      <nav
        className={`course-sidebar ${open ? "is-open" : ""}`}
        aria-label="課程章節"
      >
        <div className="sidebar-mobile-head">
          <strong>課程目錄</strong>
          <button
            className="icon-button"
            type="button"
            aria-label="關閉課程目錄"
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </button>
        </div>
        <div className="chapter-nav">
          {chapters.map((chapter) => {
            const Icon =
              chapterIcons[chapter.slug as keyof typeof chapterIcons] ?? BookOpenText;
            const active = chapter.id === activeChapterId;
            const completed = completedChapterSlugs.includes(chapter.slug);
            return (
              <Link
                href={`/chapter/${chapter.slug}`}
                className={`chapter-link ${active ? "is-active" : ""}`}
                aria-current={active ? "page" : undefined}
                key={chapter.slug}
                onClick={onClose}
              >
                <Icon aria-hidden="true" />
                <span>
                  <small>{chapter.id}</small>
                  {chapter.shortTitle}
                </span>
                {completed && <Check className="chapter-check" aria-label="已完成" />}
              </Link>
            );
          })}
        </div>
        <div className="sidebar-note">
          <BookOpenText aria-hidden="true" />
          <div>
            <strong>學習方法</strong>
            <p>善用右側本章目錄，隨時跳到想複習的段落。</p>
          </div>
        </div>
      </nav>
    </>
  );
}
