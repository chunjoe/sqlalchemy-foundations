import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CourseApp } from "./CourseApp";
import { courseChapters } from "./course-data";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("CourseApp", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders all ten chapters in sequential order and the selected lesson", () => {
    render(<CourseApp initialSlug="when-sql-executes" />);

    expect(courseChapters).toHaveLength(10);
    expect(courseChapters.map((chapter) => chapter.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
    expect(new Set(courseChapters.map((chapter) => chapter.slug)).size).toBe(10);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "SQL 到底什麼時候真的執行？",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /從 SQL 到 SQLAlchemy/ }),
    ).toHaveLength(1);
    expect(screen.getByRole("link", { name: /Alembic Migration/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /MVCC、隔離與鎖/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /實戰與最佳實務/ })).toBeInTheDocument();
    expect(screen.getByTestId("execution-flow")).toBeInTheDocument();
  });

  it("gives every chapter three expandable review questions", () => {
    const reviewIds = new Set<string>();

    for (const chapter of courseChapters) {
      const reviewBlocks = chapter.blocks.filter(
        (block) => block.type === "review-questions",
      );

      expect(reviewBlocks, `chapter ${chapter.id}`).toHaveLength(1);
      const reviewBlock = reviewBlocks[0];
      expect(reviewBlock.title).toBe("本章完成後，你應該能回答");
      expect(reviewBlock.items, `chapter ${chapter.id}`).toHaveLength(3);

      for (const item of reviewBlock.items) {
        expect(reviewIds.has(item.id), `duplicate review id: ${item.id}`).toBe(
          false,
        );
        reviewIds.add(item.id);
        expect(item.question).not.toHaveLength(0);
        expect(item.summary).not.toHaveLength(0);
        expect(item.paragraphs.length).toBeGreaterThan(0);
        expect(item.reference.href).toMatch(
          /^https:\/\/(?:docs\.sqlalchemy\.org\/en\/20\/|alembic\.sqlalchemy\.org\/en\/latest\/|www\.postgresql\.org\/docs\/current\/)/,
        );
      }
    }
  });

  it("switches code tabs and copies the selected sample", () => {
    render(<CourseApp initialSlug="when-sql-executes" />);

    const codeTabs = screen.getAllByRole("tab");
    const sqlTab = codeTabs.find((tab) => tab.textContent === "你熟悉的 SQL");
    expect(sqlTab).toBeDefined();
    fireEvent.click(sqlTab!);

    expect(screen.getAllByText(/INSERT INTO user_account/).length).toBeGreaterThan(
      0,
    );
    const copyButtons = screen.getAllByRole("button", { name: "複製程式碼" });
    fireEvent.click(copyButtons[0]);
    expect(navigator.clipboard.writeText).toHaveBeenCalled();
  });

  it("stores quiz answers and completion in localStorage", () => {
    render(<CourseApp initialSlug="when-sql-executes" />);

    const quiz = screen.getByRole("heading", {
      name: "呼叫 session.add(user) 後，資料已寫入資料庫嗎？",
    }).parentElement?.parentElement;
    expect(quiz).not.toBeNull();

    fireEvent.click(
      within(quiz!).getByRole("button", {
        name: "還沒有；物件只是進入 pending 狀態",
      }),
    );
    expect(screen.getByText("答對了")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "完成本章" }));
    const stored = JSON.parse(
      window.localStorage.getItem("sqlalchemy-course-progress-v2") ?? "{}",
    );
    expect(stored.completedChapterSlugs).toContain("when-sql-executes");
    expect(stored.quizAnswers["when-sql-executes"]).toBe("a");
  });

  it("migrates completed chapter ids from v1 progress to stable slugs", async () => {
    window.localStorage.setItem(
      "sqlalchemy-course-progress-v1",
      JSON.stringify({
        completedChapterIds: [3, 6, 8],
        quizAnswers: { "select-join-crud": "a" },
        updatedAt: "2026-07-28T00:00:00.000Z",
      }),
    );

    render(<CourseApp initialSlug="transactions-and-session" />);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "已完成" })).toBeEnabled();
    });

    const migrated = JSON.parse(
      window.localStorage.getItem("sqlalchemy-course-progress-v2") ?? "{}",
    );
    expect(migrated.completedChapterSlugs).toEqual([
      "transactions-and-session",
      "select-join-crud",
      "address-book-practice",
    ]);
    expect(migrated.quizAnswers).toEqual({ "select-join-crud": "a" });
    expect(migrated.completedChapterSlugs).not.toContain("alembic-migrations");
    expect(migrated.completedChapterSlugs).not.toContain(
      "mvcc-isolation-and-locks",
    );
  });

  it("can hide and restore the SQL echo log", () => {
    render(<CourseApp initialSlug="when-sql-executes" />);
    const switches = screen.getAllByRole("switch", {
      name: "切換 SQL echo 顯示",
    });
    expect(switches).toHaveLength(2);
    fireEvent.click(switches[0]);
    expect(switches[0]).toHaveAttribute("aria-checked", "false");
  });

  it("keeps review answers hidden and expands questions independently", async () => {
    const user = userEvent.setup();
    render(<CourseApp initialSlug="sql-to-sqlalchemy" />);

    const ormButton = screen.getByRole("button", {
      name: /ORM 為什麼仍然需要 Core？/,
    });
    const dialectButton = screen.getByRole("button", {
      name: /Dialect 與 DBAPI 分別處理什麼？/,
    });
    const ormAnswer = document.getElementById(
      "review-answer-why-orm-needs-core",
    );
    const dialectAnswer = document.getElementById(
      "review-answer-dialect-vs-dbapi",
    );

    expect(ormAnswer).not.toBeNull();
    expect(dialectAnswer).not.toBeNull();
    expect(ormButton).toHaveAttribute("aria-expanded", "false");
    expect(ormAnswer).not.toBeVisible();
    expect(dialectAnswer).not.toBeVisible();

    await user.click(ormButton);
    await user.click(dialectButton);

    expect(ormButton).toHaveAttribute("aria-expanded", "true");
    expect(dialectButton).toHaveAttribute("aria-expanded", "true");
    expect(ormAnswer).toBeVisible();
    expect(dialectAnswer).toBeVisible();

    await user.click(ormButton);
    expect(ormAnswer).not.toBeVisible();
    expect(dialectAnswer).toBeVisible();
  });

  it("opens and closes a review answer from the keyboard", async () => {
    const user = userEvent.setup();
    render(<CourseApp initialSlug="sql-to-sqlalchemy" />);

    const selectButton = screen.getByRole("button", {
      name: /建立 select\(\) 與執行 select\(\) 有什麼不同？/,
    });
    const selectAnswer = document.getElementById(
      "review-answer-build-vs-execute-select",
    );

    expect(selectAnswer).not.toBeNull();
    selectButton.focus();
    await user.keyboard("{Enter}");
    expect(selectButton).toHaveAttribute("aria-expanded", "true");
    expect(selectAnswer).toBeVisible();

    await user.keyboard(" ");
    expect(selectButton).toHaveAttribute("aria-expanded", "false");
    expect(selectAnswer).not.toBeVisible();
  });
});
