"use client";

import {
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  List,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

export interface ChapterTocItem {
  id: string;
  label: string;
}

interface ChapterTableOfContentsProps {
  items: ChapterTocItem[];
  mode: "desktop" | "mobile";
}

export function ChapterTableOfContents({
  items,
  mode,
}: ChapterTableOfContentsProps) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const sections = items.flatMap((item) => {
      const section = document.getElementById(item.id);
      return section ? [section] : [];
    });

    if (!sections.length) {
      return;
    }

    const updateActiveSection = () => {
      if (window.scrollY <= 1) {
        setActiveId(sections[0].id);
        return;
      }

      const activationLine = Math.min(
        Math.max(window.innerHeight * 0.38, 180),
        320,
      );
      let currentSection = sections[0];

      for (const section of sections) {
        if (section.getBoundingClientRect().top > activationLine) {
          break;
        }
        currentSection = section;
      }

      setActiveId(currentSection.id);
    };

    let animationFrameId: number | null = null;
    const scheduleUpdate = () => {
      if (
        animationFrameId !== null ||
        typeof window.requestAnimationFrame !== "function"
      ) {
        if (typeof window.requestAnimationFrame !== "function") {
          updateActiveSection();
        }
        return;
      }

      animationFrameId = window.requestAnimationFrame(() => {
        animationFrameId = null;
        updateActiveSection();
      });
    };

    updateActiveSection();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (
        animationFrameId !== null &&
        typeof window.cancelAnimationFrame === "function"
      ) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [items]);

  useEffect(() => {
    if (!expanded) {
      return;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setExpanded(false);
      }
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [expanded]);

  const navigationId = `chapter-toc-${mode}`;
  const toggleLabel = expanded ? "收合本章目錄" : "展開本章目錄";

  return (
    <aside
      className={`chapter-toc chapter-toc-${mode} ${
        expanded ? "is-expanded" : ""
      }`}
      aria-label="本章目錄"
    >
      {mode === "desktop" ? (
        <button
          className="chapter-toc-drawer-trigger"
          type="button"
          aria-label={toggleLabel}
          aria-expanded={expanded}
          aria-controls={navigationId}
          onClick={() => setExpanded(true)}
        >
          <List aria-hidden="true" />
          <span>本章目錄</span>
          <ChevronLeft aria-hidden="true" />
        </button>
      ) : null}

      <div
        className="chapter-toc-header"
        hidden={mode === "desktop" && !expanded}
      >
        <div>
          <List aria-hidden="true" />
          <span>
            <strong>本章目錄</strong>
            <small>{items.length} 個段落</small>
          </span>
        </div>
        <button
          className="icon-button"
          type="button"
          aria-label={toggleLabel}
          aria-expanded={expanded}
          aria-controls={navigationId}
          onClick={() => setExpanded((value) => !value)}
        >
          {mode === "desktop" ? (
            <X aria-hidden="true" />
          ) : expanded ? (
            <ChevronUp aria-hidden="true" />
          ) : (
            <ChevronDown aria-hidden="true" />
          )}
        </button>
      </div>

      <nav
        id={navigationId}
        className="chapter-toc-nav"
        aria-label="本章段落"
        hidden={!expanded}
      >
        <ol>
          {items.map((item, index) => {
            const active = item.id === activeId;
            return (
              <li key={item.id}>
                <a
                  className={active ? "is-active" : undefined}
                  href={`#${item.id}`}
                  aria-current={active ? "location" : undefined}
                  onClick={() => {
                    setActiveId(item.id);
                    setExpanded(false);
                  }}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {item.label}
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      {mode === "desktop" && expanded ? (
        <p className="chapter-toc-hint">選擇段落即可快速跳轉</p>
      ) : null}
    </aside>
  );
}
