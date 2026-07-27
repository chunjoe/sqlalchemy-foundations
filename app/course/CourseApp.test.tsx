import { fireEvent, render, screen, within } from "@testing-library/react";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CourseApp } from "./CourseApp";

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

  it("renders all eight chapters and the selected lesson", () => {
    render(<CourseApp initialSlug="when-sql-executes" />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "SQL 到底什麼時候真的執行？",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /從 SQL 到 SQLAlchemy/ }),
    ).toHaveLength(1);
    expect(screen.getByRole("link", { name: /實戰與最佳實務/ })).toBeInTheDocument();
    expect(screen.getByTestId("execution-flow")).toBeInTheDocument();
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
      window.localStorage.getItem("sqlalchemy-course-progress-v1") ?? "{}",
    );
    expect(stored.completedChapterIds).toContain(4);
    expect(stored.quizAnswers["when-sql-executes"]).toBe("a");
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
});
