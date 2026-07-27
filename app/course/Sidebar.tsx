"use client";

import {
  BookOpenText,
  Boxes,
  Braces,
  Check,
  CircleDot,
  Database,
  GitBranch,
  Layers3,
  TimerReset,
  X,
} from "lucide-react";
import Link from "next/link";
import type { CourseChapter } from "./types";

const chapterIcons = [
  Braces,
  Database,
  Layers3,
  TimerReset,
  Boxes,
  GitBranch,
  CircleDot,
  BookOpenText,
];

interface SidebarProps {
  chapters: CourseChapter[];
  activeChapterId: number;
  completedChapterIds: number[];
  open: boolean;
  onClose: () => void;
}

export function Sidebar({
  chapters,
  activeChapterId,
  completedChapterIds,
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
          {chapters.map((chapter, index) => {
            const Icon = chapterIcons[index];
            const active = chapter.id === activeChapterId;
            const completed = completedChapterIds.includes(chapter.id);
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
            <p>先預測 SQL，再打開右側觀察窗驗證。</p>
          </div>
        </div>
      </nav>
    </>
  );
}

