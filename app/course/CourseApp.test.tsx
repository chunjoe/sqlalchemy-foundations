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
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 0,
    });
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
    expect(screen.getByRole("link", { name: /傳統 SQL CRUD/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Alembic Migration/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /MVCC、隔離與鎖/ })).toBeInTheDocument();
    expect(screen.getByTestId("execution-flow")).toBeInTheDocument();
  });

  it("fills the top progress bar on the final chapter", () => {
    render(<CourseApp initialSlug="relationships-and-n-plus-one" />);

    const progressTrack = screen.getByLabelText("章節進度 100%");
    expect(progressTrack.firstElementChild).toHaveStyle({ width: "100%" });
  });

  it("shows the SQL prerequisite reminder in the first chapter overview", () => {
    render(<CourseApp initialSlug="sql-to-sqlalchemy" />);

    expect(screen.getByLabelText("適用對象提醒")).toHaveTextContent(
      "本資料適合已具備 SQL 基礎的讀者",
    );
  });

  it("shows a dedicated textual SQL CRUD lesson", () => {
    render(<CourseApp initialSlug="textual-sql-crud" />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "用 connection.execute(text(...)) 手寫 CRUD",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Create" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Read" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Update" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Delete" })).toBeInTheDocument();
    expect(screen.getAllByText(/SELECT \*/).length).toBeGreaterThan(0);
  });

  it("explains N+1 with lazy, joined, and select-in loading examples", () => {
    const { container } = render(
      <CourseApp initialSlug="relationships-and-n-plus-one" />,
    );

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "先重現：3 個 User，為什麼跑了 4 次 SELECT？",
      }),
    ).toBeInTheDocument();
    const selectinloadOverview = screen.getByRole("heading", {
      level: 3,
      name: "selectinload 到底是什麼？",
    });
    const selectinloadSolution = screen.getByRole("heading", {
      level: 2,
      name: "解法一：selectinload 用第二個 IN 查詢整批載入",
    });
    expect(selectinloadOverview).toBeInTheDocument();
    expect(selectinloadSolution).toBeInTheDocument();
    expect(selectinloadOverview.closest("section")).toBe(
      selectinloadSolution.closest("section"),
    );
    expect(
      screen.getByRole("img", {
        name: /selectinload 先查出三個 User 與主鍵/,
      }),
    ).toHaveAttribute(
      "src",
      "/course/ch10-selectinload-two-query-flow.svg",
    );
    expect(screen.getByText("第二次 SELECT")).toBeInTheDocument();
    expect(screen.getByText("整批相關資料一次取回。")).toBeInTheDocument();
    expect(screen.getByText("ORM 回填 collection")).toBeInTheDocument();
    expect(
      screen.getByText("Python 記憶體中的物件整理，不是資料庫動作。"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "先回想：relationship 屬性何時會查資料庫？",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "前往第 5 章：CRUD 何時真的執行" }),
    ).toHaveAttribute("href", "/chapter/when-sql-executes");
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "解法二：用 joinedload 透過 JOIN 一次載入",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "真正可怕的是兩個 collection：1000 × 1000 rows",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "SQL 有重複 User row，為什麼 Python 只看到一個 User？",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "只寫 .join(User.addresses) 不一定能解決 N+1",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "raiseload() 不是載入：它是 lazy loading 的警報器",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "先載入允許的關聯，其餘一律禁止偷查",
      }),
    ).toBeInTheDocument();
    expect(container).toHaveTextContent(
      "1 次查 User + 3 次查 Address = 4 次 SELECT",
    );
    expect(container).toHaveTextContent("通常把查詢數穩定成 2 次");
    expect(container).toHaveTextContent(
      "1000 × 1000 = 1,000,000 rows",
    );
    expect(container).toHaveTextContent(
      "兩列中的 User(id=1) 都會指向同一個 Python 物件",
    );
    expect(container).toHaveTextContent(
      "隱藏的 N+1 不再只是 production 才變慢",
    );

    const imageTrigger = screen.getByRole("button", {
      name: "放大圖片：先重現：3 個 User，為什麼跑了 4 次 SELECT？",
    });
    fireEvent.click(imageTrigger);
    expect(
      screen.getByRole("dialog", {
        name: "先重現：3 個 User，為什麼跑了 4 次 SELECT？",
      }),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(imageTrigger).toHaveFocus();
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

    const timingSection = screen
      .getByRole("heading", { name: "從 transient 一路走到 expired" })
      .closest("section");
    expect(timingSection).not.toBeNull();

    const sqlTab = within(timingSection!).getByRole("tab", {
      name: "你熟悉的 SQL",
    });
    fireEvent.click(sqlTab);
    expect(sqlTab).toHaveAttribute("aria-selected", "true");
    expect(within(timingSection!).getByRole("tabpanel")).toHaveTextContent(
      "INSERT INTO user_account",
    );
    fireEvent.click(
      within(timingSection!).getByRole("button", { name: "複製程式碼" }),
    );
    expect(navigator.clipboard.writeText).toHaveBeenCalled();
  });

  it("opens lesson images in a lightbox and closes them with Escape", async () => {
    const user = userEvent.setup();
    render(<CourseApp initialSlug="declarative-mapping" />);

    const imageTrigger = screen.getByRole("button", {
      name: "放大圖片：relationship() 是 Python 物件之間的導覽",
    });
    await user.click(imageTrigger);

    expect(
      screen.getByRole("dialog", {
        name: "relationship() 是 Python 物件之間的導覽",
      }),
    ).toBeInTheDocument();
    expect(document.body).toHaveStyle({ overflow: "hidden" });

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body).not.toHaveStyle({ overflow: "hidden" });
    expect(imageTrigger).toHaveFocus();
  });

  it("shows the Core and ORM companion beside the expanded chapter one image", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <CourseApp initialSlug="sql-to-sqlalchemy" />,
    );

    expect(
      screen.getByText("「上層保留下層能力」是什麼意思？"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/點擊右方圖片可看範例程式碼/),
    ).toBeInTheDocument();
    expect(
      container.querySelector(".concept-supplement .code-frame"),
    ).toBeNull();

    const comparisonSection = screen
      .getByRole("heading", { name: "同一個查詢，三種視角" })
      .closest("section");
    expect(comparisonSection).not.toBeNull();
    expect(
      within(comparisonSection!).getByText(
        "用 Python 類別 User 代表資料表，查詢結果直接得到 User 物件。",
      ),
    ).toBeInTheDocument();
    expect(
      comparisonSection!.querySelector(".code-comparison-definitions"),
    ).not.toBeNull();
    expect(
      Array.from(
        comparisonSection!.querySelectorAll(
          ".code-comparison-definitions dt",
        ),
        (term) => term.textContent,
      ),
    ).toEqual(["原生 SQL", "Core", "ORM"]);

    const coreTab = within(comparisonSection!).getByRole("tab", {
      name: "Core",
    });
    await user.click(coreTab);
    expect(coreTab).toHaveAttribute("aria-selected", "true");
    const comparisonPanel = within(comparisonSection!).getByRole("tabpanel");
    expect(comparisonPanel).toHaveTextContent("dict(row._mapping)");
    expect(comparisonPanel).toHaveTextContent(
      "Row 不是 User 物件，不能修改屬性",
    );
    expect(
      within(comparisonSection!).getByText("直接手寫 SQL 字串。"),
    ).toBeInTheDocument();

    const ormTab = within(comparisonSection!).getByRole("tab", {
      name: "ORM",
    });
    await user.click(ormTab);
    expect(comparisonPanel).toHaveTextContent(
      "user = session.scalars(statement).one()",
    );
    expect(comparisonPanel).toHaveTextContent("user.display_label()");
    expect(comparisonPanel).toHaveTextContent("user in session.dirty");
    expect(comparisonPanel).not.toHaveTextContent("create_engine");

    const fullExampleTab = within(comparisonSection!).getByRole("tab", {
      name: "完整範例",
    });
    await user.click(fullExampleTab);
    expect(comparisonPanel).toHaveTextContent("create_engine");
    expect(comparisonPanel).toHaveTextContent(
      "sql_names == core_names == orm_names",
    );

    const imageTrigger = screen.getByRole("button", {
      name: "放大圖片：Core 與 ORM 不是二選一",
    });
    await user.click(imageTrigger);

    const dialog = screen.getByRole("dialog", {
      name: "Core 與 ORM 不是二選一",
    });
    expect(
      within(dialog).getByText("「上層保留下層能力」是什麼意思？"),
    ).toBeInTheDocument();
    expect(dialog).toHaveTextContent("session.scalars");
    expect(
      within(dialog).getByText(
        "用 Python 類別 User 代表資料表，查詢結果直接得到 User 物件。",
      ),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        "直接操作資料表物件 user_table、欄位與 SQL expression，查詢結果通常是 Row。",
      ),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText("直接手寫 SQL 字串。"),
    ).toBeInTheDocument();
    expect(
      dialog.querySelector(".image-lightbox-body.has-companion"),
    ).not.toBeNull();
  });

  it("highlights generated constraint names as inline chips", () => {
    const { container } = render(
      <CourseApp initialSlug="declarative-mapping" />,
    );

    const highlightedTerms = Array.from(
      container.querySelectorAll("code.schema-name-chip"),
      (element) => element.textContent,
    );

    expect(highlightedTerms).toContain("pk_user_account");
    expect(highlightedTerms).toContain("uq_user_account_name");
    expect(highlightedTerms).toContain("fk_address_user_id_user_account");
    expect(highlightedTerms).toContain("ck_user_account_age_positive");
    expect(highlightedTerms).toContain(
      "name: Mapped[str] = mapped_column(String(50))",
    );
    expect(highlightedTerms).toContain(
      "Mapped[int] = mapped_column(primary_key=True)",
    );
    expect(highlightedTerms).toContain("mapped_column(String(50))");
    expect(highlightedTerms).toContain("Mapped[str]");
    expect(highlightedTerms).toContain("Mapped[str | None]");
    expect(highlightedTerms).toContain('Mapped[List["Address"]]');
    expect(highlightedTerms).toContain("Mapped[User]");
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
    ]);
    expect(migrated.quizAnswers).toEqual({ "select-join-crud": "a" });
    expect(migrated.completedChapterSlugs).not.toContain("alembic-migrations");
    expect(migrated.completedChapterSlugs).not.toContain(
      "mvcc-isolation-and-locks",
    );
  });

  it("links the chapter table of contents to lesson sections", async () => {
    const user = userEvent.setup();
    render(<CourseApp initialSlug="when-sql-executes" />);

    expect(screen.getAllByLabelText("本章目錄")).toHaveLength(2);
    const desktopToc = document.querySelector<HTMLElement>(
      ".chapter-toc-desktop",
    );
    expect(desktopToc).not.toBeNull();
    const desktopNavigation = document.getElementById("chapter-toc-desktop");
    expect(desktopNavigation).not.toBeNull();
    expect(desktopNavigation).not.toBeVisible();

    const desktopToggle = within(desktopToc!).getAllByRole("button", {
      name: "展開本章目錄",
    })[0];
    await user.click(desktopToggle);
    expect(desktopToggle).toHaveAttribute("aria-expanded", "true");
    expect(desktopNavigation).toBeVisible();

    const desktopTimingLink = within(desktopNavigation!).getByRole("link", {
      name: /一筆 ORM INSERT 的五個時刻/,
    });
    expect(desktopTimingLink).toHaveAttribute("href", "#lesson-section-1");
    expect(document.getElementById("lesson-section-1")).toHaveTextContent(
      "一筆 ORM INSERT 的五個時刻",
    );

    await user.click(desktopTimingLink);
    expect(desktopNavigation).not.toBeVisible();

    const mobileToc = document.querySelector<HTMLElement>(
      ".chapter-toc-mobile",
    );
    expect(mobileToc).not.toBeNull();
    const mobileToggle = within(mobileToc!).getByRole("button", {
      name: "展開本章目錄",
    });
    await user.click(mobileToggle);
    expect(mobileToggle).toHaveAttribute("aria-expanded", "true");
    const mobileNavigation = document.getElementById("chapter-toc-mobile");
    expect(mobileNavigation).not.toBeNull();
    await user.click(
      within(mobileNavigation!).getByRole("link", {
        name: /一筆 ORM INSERT 的五個時刻/,
      }),
    );
    expect(
      within(mobileToc!).getByRole("button", { name: "展開本章目錄" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps supporting callouts in chapter six out of the table of contents", () => {
    render(<CourseApp initialSlug="declarative-mapping" />);

    const desktopToc = document.querySelector<HTMLElement>(
      ".chapter-toc-desktop",
    );
    expect(desktopToc).not.toBeNull();
    expect(
      within(desktopToc!).queryByRole("link", {
        name: /ck 規則需要先提供 constraint_name/,
      }),
    ).not.toBeInTheDocument();
    expect(
      within(desktopToc!).queryByRole("link", {
        name: /定義 class 不會建立資料表/,
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "ck 規則需要先提供 constraint_name",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "定義 class 不會建立資料表",
      }),
    ).toBeInTheDocument();
  });

  it("keeps the chapter table of contents in sync with the visible section", async () => {
    render(<CourseApp initialSlug="sql-to-sqlalchemy" />);

    const sectionPositions = new Map([
      ["chapter-overview", -900],
      ["lesson-section-1", -600],
      ["lesson-section-2", -300],
      ["lesson-section-3", 240],
      ["lesson-section-4", 800],
      ["lesson-section-5", 900],
      ["chapter-objectives", 1000],
      ["chapter-quiz", 1100],
      ["chapter-references", 1200],
    ]);

    for (const [id, top] of sectionPositions) {
      vi.spyOn(document.getElementById(id)!, "getBoundingClientRect").mockReturnValue(
        {
          bottom: top + 100,
          height: 100,
          left: 0,
          right: 100,
          top,
          width: 100,
          x: 0,
          y: top,
          toJSON: () => ({}),
        },
      );
    }

    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 1024,
    });
    fireEvent.scroll(window);

    const desktopToc = document.querySelector<HTMLElement>(
      ".chapter-toc-desktop",
    );
    expect(desktopToc).not.toBeNull();
    fireEvent.click(
      within(desktopToc!).getAllByRole("button", {
        name: "展開本章目錄",
      })[0],
    );
    await waitFor(() => {
      expect(
        within(desktopToc!).getByRole("link", {
          name: /同一個查詢，三種視角/,
        }),
      ).toHaveAttribute("aria-current", "location");
    });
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
