import chapter01Python from "../../course_examples/ch01_sql_to_sqlalchemy.py?raw";
import chapter02Python from "../../course_examples/ch02_engine.py?raw";
import chapter03Python from "../../course_examples/ch03_transactions.py?raw";
import chapter04Python from "../../course_examples/ch04_execution_timing.py?raw";
import chapter05Python from "../../course_examples/ch05_mapping.py?raw";
import chapter06Python from "../../course_examples/ch06_query_crud.py?raw";
import chapter07Python from "../../course_examples/ch07_relationships.py?raw";
import chapter08Python from "../../course_examples/ch08_address_book.py?raw";
import type { CourseChapter } from "./types";

const unifiedTutorial = {
  label: "SQLAlchemy Unified Tutorial",
  href: "https://docs.sqlalchemy.org/en/20/tutorial/index.html",
};

export const courseChapters: CourseChapter[] = [
  {
    id: 1,
    slug: "sql-to-sqlalchemy",
    shortTitle: "從 SQL 到 SQLAlchemy",
    title: "從你熟悉的 SQL 開始",
    subtitle:
      "SQLAlchemy 不會取代 SQL 思維。它把連線、交易、語句組合與物件狀態整理成一套可預測的 Python API。",
    objectives: [
      "分清楚 SQLAlchemy Core 與 ORM 的責任",
      "理解 Dialect、DBAPI 與資料庫之間的關係",
      "用 SQLAlchemy 2.0 的 select() 寫出第一個查詢",
    ],
    blocks: [
      {
        type: "flow",
        title: "先建立正確的心智模型",
        intro: "由上往下看，每一層都保留了下一層的能力，而 ORM 並沒有把 SQL 藏起來。",
        steps: [
          {
            title: "你的 Python 程式",
            detail: "用類別、函式與型別描述資料工作。",
            tone: "neutral",
          },
          {
            title: "ORM",
            detail: "把 Python 物件與資料表列連在一起，並追蹤物件變更。",
            code: "Session / Mapped / relationship",
            tone: "orm",
          },
          {
            title: "SQLAlchemy Core",
            detail: "提供 Engine、Connection、Transaction 與 SQL Expression Language。",
            code: "select() / insert() / update() / delete()",
            tone: "core",
          },
          {
            title: "Dialect + DBAPI",
            detail: "把通用語句翻成 SQLite、PostgreSQL 或 MySQL 驅動能理解的形式。",
            tone: "commit",
          },
        ],
      },
      {
        type: "concept",
        title: "Core 與 ORM 不是二選一",
        paragraphs: [
          "Core 是底層資料庫工具箱；ORM 建立在 Core 上。現代 SQLAlchemy 2.0 的 ORM 查詢也使用 select()，因此先理解 Core 的連線、交易與語句模型，之後學 ORM 會更自然。",
          "如果你已熟悉 SQL，可以把 select(User) 想成「建立 SELECT 語句」，把 Session.execute() 或 Session.scalars() 想成「真的把語句送給資料庫」。",
        ],
        bullets: [
          "Table／Column 對應資料表與欄位。",
          "Mapped class／instance 對應資料表結構與某一列資料。",
          "Session 不只是連線包裝；它還有 identity map 與 Unit of Work。",
        ],
      },
      {
        type: "code",
        title: "同一個查詢，三種視角",
        intro: "先讀你熟悉的 SQL，再觀察 Core 與 ORM 只是換了一種組合語句的方式。",
        initialTab: "sql",
        tabs: [
          {
            id: "sql",
            label: "SQL",
            language: "sql",
            code: String.raw`SELECT id, name, fullname
FROM user_account
WHERE name = :name;`,
            caption: "傳統 SQL：直接描述要取回哪些列與欄位。",
          },
          {
            id: "core",
            label: "Core",
            language: "python",
            code: String.raw`statement = (
    select(user_table)
    .where(user_table.c.name == "sandy")
)

with engine.connect() as connection:
    rows = connection.execute(statement).all()`,
            caption: "Core：建立語句，再交給 Connection.execute() 執行。",
          },
          {
            id: "orm",
            label: "ORM",
            language: "python",
            code: chapter01Python,
            caption: "這份程式碼就是網站測試時實際執行的範例。",
          },
        ],
      },
      {
        type: "callout",
        title: "2.0 風格提醒",
        body: "本課程只教 select(User) 搭配 Session.execute()／Session.scalars() 的 2.0 寫法，不使用舊式 session.query(User)。",
        tone: "info",
      },
      {
        type: "review-questions",
        title: "本章完成後，你應該能回答",
        intro: "先在心裡回答，再展開卡片核對。三題可以各自展開，答案預設不會顯示。",
        items: [
          {
            id: "why-orm-needs-core",
            question: "ORM 為什麼仍然需要 Core？",
            summary: "ORM 建立在 Core 上；ORM 管理物件，Core 提供 SQL 與資料庫互動的底層能力。",
            paragraphs: [
              "ORM 讓你使用 User、Address、relationship 與 Unit of Work 描述物件狀態；但真正要組合 SQL、取得連線與管理交易時，仍會使用 Core 的 SQL Expression、Engine、Connection、Transaction 與 Dialect。",
              "例如 select(User) 產生的仍是 Core Select statement。Session.scalars(statement) 執行它後，ORM 才把資料列轉成 User instance，並透過 identity map 確保同一個 primary key 在同一個 Session 內對應同一個 Python 物件。",
            ],
            code: {
              language: "python",
              label: "ORM 使用 Core statement",
              code: String.raw`statement = select(User)          # 建立 Core Select；沒有 SQL
users = session.scalars(statement) # Session 執行並產生 User objects`,
            },
            reference: {
              label: "SQLAlchemy Unified Tutorial",
              href: "https://docs.sqlalchemy.org/en/20/tutorial/index.html",
            },
          },
          {
            id: "dialect-vs-dbapi",
            question: "Dialect 與 DBAPI 分別處理什麼？",
            summary: "Dialect 負責理解特定資料庫；DBAPI driver 負責真正與資料庫通訊。",
            paragraphs: [
              "Dialect 知道 PostgreSQL、SQLite、MySQL 等資料庫的 SQL 語法、資料型別、identifier quoting、參數格式、RETURNING 支援與 schema reflection 行為。它把同一套 SQLAlchemy expression 編譯成目標資料庫能理解的形式。",
              "DBAPI 是實際的 Python driver，例如 psycopg、pysqlite 或 PyMySQL。它提供 connection 與 cursor，負責開啟網路連線或資料庫檔案、傳送 SQL 與 bound parameters，並接收資料列或資料庫錯誤。",
              "因此完整路徑是：SQLAlchemy API → Dialect → DBAPI driver → Database。URL 中 postgresql 是 Dialect，psycopg 是 DBAPI driver。",
            ],
            code: {
              language: "text",
              label: "Database URL 拆解",
              code: String.raw`postgresql + psycopg :// user:password@localhost/app
└─ Dialect   └─ DBAPI driver

SQLAlchemy → PostgreSQL Dialect → psycopg → PostgreSQL`,
            },
            reference: {
              label: "Establishing Connectivity — the Engine",
              href: "https://docs.sqlalchemy.org/en/20/tutorial/engine.html",
            },
          },
          {
            id: "build-vs-execute-select",
            question: "建立 select() 與執行 select() 有什麼不同？",
            summary: "select() 只建立 statement；execute() 或 scalars() 才可能取得連線並把 SQL 送到資料庫。",
            paragraphs: [
              "statement = select(User) 只在 Python 記憶體中建立可組合的 statement object。你可以繼續加上 where()、join() 或 order_by()；這個階段不會 checkout connection，也不會送出 SELECT。",
              "呼叫 Session.execute(statement) 或 Session.scalars(statement) 時，Session 才會在需要時從 Engine 取得 Connection、autobegin 一個交易，並把編譯後的 SQL 交給 DBAPI。若 Session 有 pending 或 dirty 物件，ORM 查詢前還可能先 autoflush，再執行 SELECT。",
            ],
            code: {
              language: "python",
              label: "SQL 執行時機",
              code: String.raw`statement = select(User).where(User.name == "sandy")
# 沒有 SQL：只建立 statement

users = session.scalars(statement).all()
# 可能先 autoflush，然後真正送出 SELECT`,
            },
            reference: {
              label: "Session Basics — Flushing",
              href: "https://docs.sqlalchemy.org/en/20/orm/session_basics.html#flushing",
            },
          },
        ],
      },
    ],
    quiz: {
      question: "在 SQLAlchemy 2.0 ORM 中，建立一般 SELECT 查詢的標準方式是哪一個？",
      options: [
        { id: "a", label: "select(User)" },
        { id: "b", label: "session.query(User)" },
        { id: "c", label: "User.fetch_all()" },
      ],
      correctOption: "a",
      explanation:
        "SQLAlchemy 2.0 以 select() 作為 Core 與 ORM 共用的 SELECT 建構方式，再交給 Session 執行。",
    },
    references: [
      unifiedTutorial,
      {
        label: "ORM Quick Start",
        href: "https://docs.sqlalchemy.org/en/20/orm/quickstart.html",
      },
    ],
    sqlLog: [
      { kind: "comment", text: "# 建立 select(User) 時沒有 SQL" },
      { kind: "transaction", text: "BEGIN (implicit)" },
      {
        kind: "sql",
        text: "SELECT user_account.id, user_account.name, user_account.fullname",
      },
      { kind: "sql", text: "FROM user_account WHERE user_account.name = ?" },
      { kind: "parameter", text: "[parameters] ('sandy',)" },
      { kind: "success", text: "-- 1 row returned" },
      { kind: "transaction", text: "ROLLBACK" },
    ],
  },
  {
    id: 2,
    slug: "engine-and-pool",
    shortTitle: "Engine 與連線池",
    title: "Engine 不是一條永遠開著的連線",
    subtitle:
      "把 Engine 想成「連線工廠＋連線池」。create_engine() 建立管理中心，真正的 DBAPI connection 會等到第一次工作才出現。",
    objectives: [
      "看懂 SQLAlchemy Database URL",
      "理解 lazy connection 與 connection pool",
      "正確使用 Connection 的 context manager",
    ],
    blocks: [
      {
        type: "flow",
        title: "一次資料庫工作的連線路徑",
        steps: [
          {
            title: "Engine",
            detail: "通常每個資料庫建立一個長生命週期 Engine。",
            code: 'create_engine("sqlite+pysqlite:///:memory:")',
            tone: "core",
          },
          {
            title: "Pool checkout",
            detail: "需要工作時才向連線池借出一條 DBAPI connection。",
            tone: "neutral",
          },
          {
            title: "Connection",
            detail: "Connection 代表本次資料庫互動與目前交易。",
            code: "with engine.connect() as connection:",
            tone: "orm",
          },
          {
            title: "Pool checkin",
            detail: "區塊結束會結束未完成交易，並把連線歸還池中供下次重用。",
            tone: "commit",
          },
        ],
      },
      {
        type: "concept",
        title: "Database URL 拆解",
        paragraphs: [
          "URL 的基本格式是 dialect+driver://username:password@host/database。Dialect 決定資料庫語法差異，driver 指定實際使用的 Python DBAPI。",
        ],
        bullets: [
          "SQLite 記憶體：sqlite+pysqlite:///:memory:",
          "PostgreSQL：postgresql+psycopg://user:password@localhost/app",
          "MySQL：mysql+pymysql://user:password@localhost/app",
        ],
      },
      {
        type: "code",
        title: "觀察 lazy connection",
        intro:
          "事件監聽器讓我們確認：建立 Engine 後 events 還是空的，直到 engine.connect() 才建立 DBAPI connection。",
        initialTab: "orm",
        tabs: [
          {
            id: "sql",
            label: "SQL",
            language: "sql",
            code: "SELECT 1;",
            caption: "測試連線時真正送出的 SQL。",
          },
          {
            id: "core",
            label: "連線設定",
            language: "python",
            code: String.raw`engine = create_engine(
    "postgresql+psycopg://user:password@localhost/app",
    pool_size=5,
    max_overflow=10,
    pool_timeout=30,
    pool_pre_ping=True,
)`,
            caption: "伺服器型資料庫常見的 QueuePool 設定。",
          },
          {
            id: "orm",
            label: "可執行範例",
            language: "python",
            code: chapter02Python,
            caption: "SQLite 免安裝資料庫伺服器，很適合用來觀察連線生命週期。",
          },
        ],
      },
      {
        type: "callout",
        title: "close() 通常不是關閉實體網路連線",
        body: "Connection.close() 多半是把 DBAPI connection 歸還 pool。歸還前會清理未完成的交易狀態，預設通常會 rollback-on-return。",
        tone: "warning",
      },
      {
        type: "concept",
        title: "連線池不用一開始就調大",
        paragraphs: [
          "大多數 create_engine() 建立的 Engine 已帶有合理的 pool 預設值，而且 pool 不會預先建立所有連線；它只會隨實際並行需求成長。",
        ],
        bullets: [
          "先量測 checkout 等待與資料庫承載，再調 pool_size。",
          "echo=True 看 SQL；echo_pool='debug' 看 checkout、checkin 與 reset。",
          "Engine 與 sessionmaker 通常放在模組層級重用，不要每次請求都重建。",
        ],
      },
    ],
    quiz: {
      question: "執行 engine = create_engine(url) 後，SQLAlchemy 一定已連上資料庫了嗎？",
      options: [
        { id: "a", label: "還沒有；通常等到第一次需要資料庫工作" },
        { id: "b", label: "是；create_engine() 一定立即開五條連線" },
      ],
      correctOption: "a",
      explanation:
        "Engine 與 pool 都採 lazy initialization；create_engine() 本身通常不會立刻建立 DBAPI connection。",
    },
    references: [
      {
        label: "Establishing Connectivity — the Engine",
        href: "https://docs.sqlalchemy.org/en/20/tutorial/engine.html",
      },
      {
        label: "Connection Pooling",
        href: "https://docs.sqlalchemy.org/en/20/core/pooling.html",
      },
    ],
    sqlLog: [
      { kind: "comment", text: "# create_engine(): 尚未連線" },
      { kind: "time", text: "DEBUG QueuePool Created new connection" },
      { kind: "time", text: "DEBUG Connection checked out from pool" },
      { kind: "transaction", text: "BEGIN (implicit)" },
      { kind: "sql", text: "SELECT 1" },
      { kind: "parameter", text: "[parameters] ()" },
      { kind: "transaction", text: "ROLLBACK" },
      { kind: "time", text: "DEBUG Connection returned to pool" },
    ],
  },
  {
    id: 3,
    slug: "transactions-and-session",
    shortTitle: "Transaction 與 Session",
    title: "每一次資料庫對話，都在交易裡",
    subtitle:
      "Connection 管理 Core 交易；Session 是 ORM 的交易入口，內部仍會向 Engine 取得 Connection。兩者的 begin、commit、rollback 語意相同。",
    objectives: [
      "比較 commit-as-you-go 與 begin-once",
      "理解 implicit BEGIN 與 rollback",
      "選擇正確的 Session 範圍",
    ],
    blocks: [
      {
        type: "flow",
        title: "建議的交易框架：begin once",
        steps: [
          {
            title: "進入 begin 區塊",
            detail: "取得連線並準備一個交易邊界。",
            code: "with engine.begin() as connection:",
            tone: "core",
          },
          {
            title: "執行一組工作",
            detail: "所有語句屬於同一個交易；中途失敗就不應保留一半結果。",
            tone: "orm",
          },
          {
            title: "正常離開",
            detail: "context manager 自動 COMMIT。",
            tone: "commit",
          },
          {
            title: "例外離開",
            detail: "context manager 自動 ROLLBACK，再把例外往外傳。",
            tone: "neutral",
          },
        ],
      },
      {
        type: "concept",
        title: "Connection 與 Session 對照",
        paragraphs: [
          "Connection.execute() 適合 Core；Session.execute()、Session.scalars() 適合 ORM。Session 用到資料庫時，會從 Engine 取出 Connection 並開始交易。",
          "Session 還會維護 identity map 與待處理變更，因此它應該是一個清楚、有開始也有結束的工作單位，不是全域共用的資料容器。",
        ],
        bullets: [
          "Engine／sessionmaker：通常是應用程式層級的長生命週期 factory。",
          "Connection／Session：通常是一個 request、job 或 command 的短生命週期工作範圍。",
          "Session 不是 thread-safe；不要讓同一個 Session 被多個並行工作共用。",
        ],
      },
      {
        type: "code",
        title: "成功就提交，失敗就回復",
        initialTab: "core",
        tabs: [
          {
            id: "sql",
            label: "SQL",
            language: "sql",
            code: String.raw`BEGIN;
UPDATE counter SET value = value + 1;
-- 後續工作失敗
ROLLBACK;`,
            caption: "整組工作要嘛全部成功，要嘛全部取消。",
          },
          {
            id: "core",
            label: "Core",
            language: "python",
            code: chapter03Python,
            caption: "engine.begin() 會依離開方式自動 commit 或 rollback。",
          },
          {
            id: "orm",
            label: "ORM Session",
            language: "python",
            code: String.raw`SessionFactory = sessionmaker(engine)

with SessionFactory.begin() as session:
    session.add(user)
    session.add(address)
# 正常離開：flush + COMMIT + close
# 發生例外：ROLLBACK + close`,
            caption: "SessionFactory.begin() 同時管理 Session 與交易範圍。",
          },
        ],
      },
      {
        type: "callout",
        title: "BEGIN (implicit) 不一定是送出的 SQL",
        body: "SQL log 的 BEGIN (implicit) 表示 SQLAlchemy 把 DBAPI 的隱含交易視為已開始；官方文件特別說明，這一行通常不是實際送往資料庫的 BEGIN 指令。",
        tone: "info",
      },
      {
        type: "concept",
        title: "Result 要怎麼取值？",
        paragraphs: [
          "execute() 回傳 Result。選多欄時得到 Row；只需要 ORM entity 時，Session.scalars() 可以直接得到 ScalarResult，省去 row[0]。",
        ],
        bullets: [
          "result.all()：取回所有 Row。",
          "result.mappings()：改成類似唯讀 dict 的 RowMapping。",
          "session.scalars(select(User))：直接迭代 User 物件。",
          "scalar_one()：預期剛好一筆；零筆或多筆都會明確報錯。",
        ],
      },
    ],
    quiz: {
      question: "使用 with engine.begin() as connection 時，區塊內拋出例外會怎樣？",
      options: [
        { id: "a", label: "自動 ROLLBACK，例外繼續往外傳" },
        { id: "b", label: "仍然自動 COMMIT" },
        { id: "c", label: "資料庫進入 autocommit" },
      ],
      correctOption: "a",
      explanation:
        "begin-once context manager 在正常離開時 commit，在例外離開時 rollback。",
    },
    references: [
      {
        label: "Working with Transactions and the DBAPI",
        href: "https://docs.sqlalchemy.org/en/20/tutorial/dbapi_transactions.html",
      },
      {
        label: "Session Basics",
        href: "https://docs.sqlalchemy.org/en/20/orm/session_basics.html",
      },
    ],
    sqlLog: [
      { kind: "transaction", text: "BEGIN (implicit)" },
      { kind: "sql", text: "UPDATE counter SET value = value + 1" },
      { kind: "parameter", text: "[parameters] ()" },
      { kind: "comment", text: "# RuntimeError: 模擬後續工作失敗" },
      { kind: "transaction", text: "ROLLBACK" },
      { kind: "transaction", text: "BEGIN (implicit)" },
      { kind: "sql", text: "SELECT value FROM counter" },
      { kind: "success", text: "-- value remains 1" },
    ],
  },
  {
    id: 4,
    slug: "when-sql-executes",
    shortTitle: "CRUD 何時真的執行",
    title: "SQL 到底什麼時候真的執行？",
    subtitle: "建立物件不等於送出 SQL；請盯著 execute、flush 與 commit。",
    objectives: [
      "精準判斷每個 ORM 動作是否送出 SQL",
      "區分 flush 與 commit",
      "理解 autoflush、identity map、expiration 與 lazy load",
    ],
    blocks: [
      {
        type: "flow",
        title: "一筆 ORM INSERT 的五個時刻",
        steps: [
          {
            title: "建立物件",
            detail: "只在 Python 記憶體中建立 transient object。",
            code: 'user = User(name="Alice")',
            tone: "neutral",
          },
          {
            title: "session.add()",
            detail: "物件成為 pending，Session 記住它，但仍未 INSERT。",
            code: "session.add(user)",
            tone: "core",
          },
          {
            title: "flush / autoflush",
            detail: "Session 依賴關係排序並送出 INSERT；交易仍然開著。",
            code: "session.flush()",
            tone: "orm",
          },
          {
            title: "commit",
            detail: "先補做最後一次 flush，再提交交易，資料才永久化。",
            code: "session.commit()",
            tone: "commit",
          },
          {
            title: "屬性再次存取",
            detail: "預設 commit 後物件過期，再讀屬性可能啟動新交易並 SELECT。",
            code: "print(user.name)",
            tone: "neutral",
          },
        ],
      },
      {
        type: "matrix",
        title: "執行時機矩陣",
        intro: "這張表是 ORM 除錯時最重要的速查表。",
        rows: [
          {
            action: "create_engine()",
            sql: "沒有",
            transaction: "沒有",
            note: "只建立 Engine 與 pool 設定",
            status: "none",
          },
          {
            action: "select() / insert() / update() / delete()",
            sql: "沒有",
            transaction: "沒有",
            note: "只建立可組合的 statement object",
            status: "none",
          },
          {
            action: "Connection.execute() / Session.execute()",
            sql: "立即送出",
            transaction: "交易中",
            note: "SELECT 或直接 DML 在這裡執行",
            status: "sent",
          },
          {
            action: "User() / add() / 修改屬性 / delete()",
            sql: "通常沒有",
            transaction: "可能尚未開始",
            note: "Session 只追蹤 new、dirty、deleted 狀態",
            status: "none",
          },
          {
            action: "flush() / autoflush",
            sql: "送出 DML",
            transaction: "仍未提交",
            note: "資料庫同一交易內可看見，仍可 rollback",
            status: "sent",
          },
          {
            action: "commit()",
            sql: "必要時先 flush",
            transaction: "COMMIT",
            note: "資料永久化；預設使物件屬性 expired",
            status: "committed",
          },
          {
            action: "Session.get() / relationship 屬性存取",
            sql: "視情況",
            transaction: "可能啟動",
            note: "identity map 命中可不查；未載入關聯會 lazy SELECT",
            status: "maybe",
          },
        ],
      },
      {
        type: "code",
        title: "從 transient 一路走到 expired",
        intro: "範例用 SQL event 收集真正送出的第一個關鍵字，逐行 assert 執行時機。",
        initialTab: "orm",
        tabs: [
          {
            id: "sql",
            label: "你熟悉的 SQL",
            language: "sql",
            code: String.raw`INSERT INTO user_account (name) VALUES ('Alice');
UPDATE user_account SET name = 'Alicia' WHERE id = 1;
SELECT id, name FROM user_account;
COMMIT;
SELECT id, name FROM user_account WHERE id = 1;`,
            caption: "ORM 會在不同時間點替你送出這些語句。",
          },
          {
            id: "core",
            label: "Core",
            language: "python",
            code: String.raw`statement = insert(user_table).values(name="Alice")
# 上一行只有建 statement，沒有 SQL

with engine.begin() as connection:
    connection.execute(statement)  # INSERT 在這裡送出
# 正常離開 with：COMMIT`,
            caption: "Core 的 execute 時點相對直接。",
          },
          {
            id: "orm",
            label: "ORM",
            language: "python",
            code: chapter04Python,
            caption: "網站右側 SQL 觀察窗對應這份可執行範例。",
          },
        ],
      },
      {
        type: "callout",
        title: "flush 不等於 commit",
        body: "flush 後 SQL 已到資料庫，而且可以取得自動產生的 primary key；但它仍在目前交易中，rollback 會把結果全部取消。只有 commit 才是永久保存。",
        tone: "warning",
      },
      {
        type: "concept",
        title: "為什麼只要求 SELECT，log 卻先出現 UPDATE？",
        paragraphs: [
          "Session 在許多查詢之前會 autoflush，先把記憶體中的 pending／dirty／deleted 狀態同步到目前交易，再執行 SELECT，避免同一個 Session 查到與自身狀態矛盾的結果。",
          "Session.get(User, id) 會先查 identity map。如果該 primary key 已有未過期物件，它直接回傳同一個 Python instance，不必再發 SELECT。",
        ],
        bullets: [
          "手動 session.flush()：立即同步，但不提交。",
          "查詢前 autoflush：可能出現你沒有直接要求的 INSERT／UPDATE／DELETE。",
          "commit()：無論 autoflush 是否關閉，都會先做必要的 flush。",
          "relationship lazy load 或 expired attribute：單純讀屬性也可能 SELECT。",
        ],
      },
    ],
    quiz: {
      question: "呼叫 session.add(user) 後，資料已寫入資料庫嗎？",
      options: [
        { id: "a", label: "還沒有；物件只是進入 pending 狀態" },
        { id: "b", label: "已經 INSERT 並 COMMIT" },
      ],
      correctOption: "a",
      explanation:
        "add() 只把物件加入 Session 的 Unit of Work。INSERT 要等 flush／autoflush／commit 觸發 flush。",
    },
    references: [
      {
        label: "Data Manipulation with the ORM",
        href: "https://docs.sqlalchemy.org/en/20/tutorial/orm_data_manipulation.html",
      },
      {
        label: "Flushing",
        href: "https://docs.sqlalchemy.org/en/20/orm/session_basics.html#flushing",
      },
    ],
    sqlLog: [
      { kind: "comment", text: "# User() + add(): 尚未執行 SQL" },
      { kind: "transaction", text: "BEGIN (implicit)" },
      { kind: "sql", text: "INSERT INTO user_account (name) VALUES (?)" },
      { kind: "parameter", text: "[parameters] ('Alice',)" },
      { kind: "success", text: "-- flush: id = 1, transaction still open" },
      { kind: "sql", text: "UPDATE user_account SET name=? WHERE id=?" },
      { kind: "parameter", text: "[parameters] ('Alicia', 1)" },
      { kind: "sql", text: "SELECT id, name FROM user_account" },
      { kind: "transaction", text: "COMMIT" },
      { kind: "transaction", text: "BEGIN (implicit)" },
      {
        kind: "sql",
        text: "SELECT id, name FROM user_account WHERE id = ?",
      },
      { kind: "success", text: "-- expired attribute refreshed" },
    ],
  },
  {
    id: 5,
    slug: "declarative-mapping",
    shortTitle: "ORM Mapping",
    title: "把資料表規則寫成有型別的 Python 類別",
    subtitle:
      "Declarative mapping 同時建立 Python 類別行為與 Table metadata。類別描述結構，instance 代表某一列在目前 Session 交易中的狀態。",
    objectives: [
      "使用 DeclarativeBase、Mapped 與 mapped_column",
      "建立 primary key、foreign key 與 relationship",
      "分清楚 metadata definition 與 DDL execution",
    ],
    blocks: [
      {
        type: "flow",
        title: "一份 Declarative class 同時提供兩個視角",
        steps: [
          {
            title: "Python class",
            detail: "User 是可建立 instance、加方法與型別提示的 Python 類別。",
            code: "class User(Base):",
            tone: "orm",
          },
          {
            title: "Table metadata",
            detail: "User.__table__ 是 Core 的 Table 物件，含欄位與 constraints。",
            code: "User.__table__",
            tone: "core",
          },
          {
            title: "Database DDL",
            detail: "只有 create_all(engine) 才檢查並送出 CREATE TABLE。",
            code: "Base.metadata.create_all(engine)",
            tone: "commit",
          },
        ],
      },
      {
        type: "concept",
        title: "Mapped[T] 不只是給型別檢查器",
        paragraphs: [
          "Mapped[int]、Mapped[str] 讓 SQLAlchemy 2.0 同時取得 Python 型別與 ORM mapping 意圖。primary key、foreign key、nullable 等資料庫規則則由 mapped_column() 補充。",
        ],
        bullets: [
          "Mapped[int] + primary_key=True 通常推導為不可為 NULL。",
          "Mapped[str | None] 表示 Python 與欄位都允許 None。",
          "ForeignKey('user_account.id') 建立資料庫 constraint，也協助 SQLAlchemy 推導 JOIN。",
          "relationship() 描述物件間導覽與載入方式，不等同於 ForeignKey。",
        ],
      },
      {
        type: "code",
        title: "User 與 Address 的完整 typed mapping",
        initialTab: "orm",
        tabs: [
          {
            id: "sql",
            label: "SQL DDL",
            language: "sql",
            code: String.raw`CREATE TABLE user_account (
    id INTEGER NOT NULL,
    name VARCHAR NOT NULL,
    fullname VARCHAR NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE address (
    id INTEGER NOT NULL,
    email_address VARCHAR NOT NULL,
    user_id INTEGER NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY(user_id) REFERENCES user_account (id)
);`,
            caption: "metadata.create_all() 會依 dependency order 產生對應 DDL。",
          },
          {
            id: "core",
            label: "Core Metadata",
            language: "python",
            code: String.raw`metadata = MetaData()
user_table = Table(
    "user_account",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String, nullable=False),
)

metadata.create_all(engine)`,
            caption: "ORM 底下仍然是相同的 MetaData／Table／Column 系統。",
          },
          {
            id: "orm",
            label: "Declarative ORM",
            language: "python",
            code: chapter05Python,
            caption: "inspect(engine) 會向資料庫反查已建立的 table names。",
          },
        ],
      },
      {
        type: "callout",
        title: "定義 class 不會建立資料表",
        body: "class User(Base) 只建立 mapping 與 metadata。真正執行 DDL 的時點是 Base.metadata.create_all(engine)，它會先檢查資料表是否存在，再依外鍵順序送出 CREATE TABLE。",
        tone: "info",
      },
      {
        type: "concept",
        title: "create_all 不是 migration 工具",
        paragraphs: [
          "create_all() 適合教學、測試與建立全新 schema。它不會安全地推導既有 production schema 應如何演進；正式 migration 通常交給 Alembic，本課程第一版不展開。",
        ],
      },
    ],
    quiz: {
      question: "只執行 class User(Base): ... 會立刻在資料庫建立 user_account 嗎？",
      options: [
        { id: "a", label: "不會；只建立 mapping 與 metadata" },
        { id: "b", label: "會；宣告 class 就自動執行 DDL" },
      ],
      correctOption: "a",
      explanation:
        "需要呼叫 Base.metadata.create_all(engine) 或透過 migration 才會真正執行 DDL。",
    },
    references: [
      {
        label: "Working with Database Metadata",
        href: "https://docs.sqlalchemy.org/en/20/tutorial/metadata.html",
      },
      {
        label: "Declarative Mapping Styles",
        href: "https://docs.sqlalchemy.org/en/20/orm/declarative_styles.html",
      },
    ],
    sqlLog: [
      { kind: "comment", text: "# class declarations: 沒有 SQL" },
      { kind: "transaction", text: "BEGIN (implicit)" },
      {
        kind: "sql",
        text: "PRAGMA main.table_info(\"user_account\")",
      },
      { kind: "sql", text: "PRAGMA main.table_info(\"address\")" },
      { kind: "sql", text: "CREATE TABLE user_account (...)" },
      { kind: "sql", text: "CREATE TABLE address (... FOREIGN KEY ...)" },
      { kind: "transaction", text: "COMMIT" },
      { kind: "success", text: "-- tables: address, user_account" },
    ],
  },
  {
    id: 6,
    slug: "select-join-crud",
    shortTitle: "SELECT、JOIN 與 CRUD",
    title: "把 SQL 結構翻成可組合的 Python Expression",
    subtitle:
      "WHERE、JOIN、GROUP BY 與 HAVING 的思考方式不變；差別在於每個 SQL 片段現在是可重用、可綁定參數的 Python 物件。",
    objectives: [
      "用 select() 組合常見查詢",
      "選擇 execute、scalars 與 scalar_one",
      "比較 Unit of Work 與直接多筆 DML",
    ],
    blocks: [
      {
        type: "flow",
        title: "讀一段 SQLAlchemy statement 的順序",
        steps: [
          {
            title: "選什麼",
            detail: "select(User) 取 entity；select(User.name) 只取欄位。",
            code: "select(User.name, func.count(Address.id))",
            tone: "core",
          },
          {
            title: "從哪裡 JOIN",
            detail: "ForeignKey 或 relationship 可協助決定 ON clause。",
            code: ".join(Address)",
            tone: "orm",
          },
          {
            title: "如何過濾與彙總",
            detail: "where、group_by、having、order_by 對應熟悉的 SQL clause。",
            tone: "neutral",
          },
          {
            title: "何時執行",
            detail: "最後交給 Connection 或 Session，才真的送出 SQL。",
            code: "session.execute(statement)",
            tone: "commit",
          },
        ],
      },
      {
        type: "code",
        title: "找出擁有兩個以上地址的使用者",
        initialTab: "sql",
        tabs: [
          {
            id: "sql",
            label: "SQL",
            language: "sql",
            code: String.raw`SELECT u.name, count(a.id) AS address_count
FROM user_account AS u
JOIN address AS a ON u.id = a.user_id
GROUP BY u.name
HAVING count(a.id) > :minimum
ORDER BY u.name;`,
            caption: "傳統 SQL 的 clause 順序完整保留。",
          },
          {
            id: "core",
            label: "Core / ORM Expression",
            language: "python",
            code: String.raw`statement = (
    select(User.name, func.count(Address.id).label("address_count"))
    .join(Address)
    .group_by(User.name)
    .having(func.count(Address.id) > 1)
    .order_by(User.name)
)

rows = session.execute(statement).all()`,
            caption: "選 individual columns 時，execute() 會回傳 Row。",
          },
          {
            id: "orm",
            label: "完整範例",
            language: "python",
            code: chapter06Python,
            caption: "範例會建立資料、執行 JOIN 與 aggregate，並 assert 結果。",
          },
        ],
      },
      {
        type: "concept",
        title: "execute 還是 scalars？",
        paragraphs: [
          "選多個欄位或需要 Row 時用 Session.execute()。只選一個 entity 或一個 scalar expression 時，Session.scalars() 會直接取出每列第一個元素。",
        ],
        bullets: [
          "session.execute(select(User.name, User.fullname)) → Result[Row]。",
          "session.scalars(select(User)) → ScalarResult[User]。",
          "session.scalar(select(func.count(User.id))) → 單一 scalar 值。",
          "scalar_one() 適合業務規則明確要求「剛好一筆」的查詢。",
        ],
      },
      {
        type: "matrix",
        title: "兩種寫入模式怎麼選",
        rows: [
          {
            action: "建立／修改 ORM objects",
            sql: "flush 時送出",
            transaction: "Unit of Work",
            note: "適合需要 relationship、cascade 與物件狀態的業務流程",
            status: "sent",
          },
          {
            action: "session.execute(insert(User), rows)",
            sql: "execute 時送出",
            transaction: "直接 DML",
            note: "適合大量、規則單純且不需要建立完整物件圖的工作",
            status: "sent",
          },
          {
            action: "session.execute(update(User).where(...))",
            sql: "execute 時送出",
            transaction: "直接 DML",
            note: "可一次影響多列；要理解 Session synchronization",
            status: "sent",
          },
          {
            action: "session.commit()",
            sql: "必要時 flush",
            transaction: "永久提交",
            note: "兩種模式最終都必須有清楚交易邊界",
            status: "committed",
          },
        ],
      },
      {
        type: "callout",
        title: "永遠使用 bound parameters",
        body: "不要用 f-string 把使用者輸入拼進 SQL。text('... WHERE name=:name') 搭配參數 dict，或使用 SQL Expression API，讓 Dialect／DBAPI 正確處理 quoting、型別與 SQL injection 防護。",
        tone: "warning",
      },
    ],
    quiz: {
      question: "select(User) 只選一個 ORM entity，希望直接得到 User 物件時，哪個方法最方便？",
      options: [
        { id: "a", label: "session.scalars(statement)" },
        { id: "b", label: "str(statement)" },
        { id: "c", label: "session.add(statement)" },
      ],
      correctOption: "a",
      explanation:
        "Session.scalars() 執行 statement 並直接產生每列第一個元素；select(User) 時就是 User instances。",
    },
    references: [
      {
        label: "Using SELECT Statements",
        href: "https://docs.sqlalchemy.org/en/20/tutorial/data_select.html",
      },
      {
        label: "ORM-Enabled INSERT, UPDATE, and DELETE",
        href: "https://docs.sqlalchemy.org/en/20/orm/queryguide/dml.html",
      },
    ],
    sqlLog: [
      { kind: "transaction", text: "BEGIN (implicit)" },
      {
        kind: "sql",
        text: "SELECT user_account.name, count(address.id) AS address_count",
      },
      {
        kind: "sql",
        text: "FROM user_account JOIN address ON user_account.id = address.user_id",
      },
      { kind: "sql", text: "GROUP BY user_account.name" },
      { kind: "sql", text: "HAVING count(address.id) > ? ORDER BY user_account.name" },
      { kind: "parameter", text: "[parameters] (1,)" },
      { kind: "success", text: "-- ('sandy', 2)" },
      { kind: "transaction", text: "ROLLBACK" },
    ],
  },
  {
    id: 7,
    slug: "relationships-and-n-plus-one",
    shortTitle: "Relationship 與 N+1",
    title: "最危險的 SQL，常藏在屬性存取裡",
    subtitle:
      "relationship 讓物件導覽很自然，但預設 lazy loading 可能在迴圈裡默默發出額外 SELECT。先看 log，再選 loader strategy。",
    objectives: [
      "理解 relationship 與 ForeignKey 的差異",
      "重現並辨認 N+1",
      "使用 selectinload、joinedload 與 raiseload",
    ],
    blocks: [
      {
        type: "flow",
        title: "N+1 是怎麼出現的",
        steps: [
          {
            title: "先載入 N 個 User",
            detail: "第一個 SELECT 只取 user_account。",
            code: "users = session.scalars(select(User)).all()",
            tone: "core",
          },
          {
            title: "進入 Python 迴圈",
            detail: "每次存取尚未載入的 user.addresses。",
            tone: "neutral",
          },
          {
            title: "每個 User 再一個 SELECT",
            detail: "N 個 parent 可能再產生 N 次 lazy load。",
            code: "for user in users: print(user.addresses)",
            tone: "orm",
          },
          {
            title: "總查詢數 1 + N",
            detail: "資料量增加時，網路往返與延遲快速放大。",
            tone: "commit",
          },
        ],
      },
      {
        type: "concept",
        title: "ForeignKey 與 relationship 各做什麼",
        paragraphs: [
          "ForeignKey 是資料庫 schema constraint，也讓 SQLAlchemy 能推導 table JOIN。relationship 是 ORM 的物件屬性設定，控制 User.addresses／Address.user 如何同步、載入與 cascade。",
        ],
        bullets: [
          "back_populates 讓兩側物件屬性在記憶體中同步。",
          "save-update cascade 可讓 session.add(user) 一併加入新 address。",
          "delete-orphan 可在 child 從 collection 移除後將其刪除；必須明確設定。",
          "資料庫 ON DELETE CASCADE 與 ORM cascade 是不同層次的規則。",
        ],
      },
      {
        type: "code",
        title: "從 3 次 SELECT 降成 2 次",
        initialTab: "orm",
        tabs: [
          {
            id: "sql",
            label: "Lazy SQL",
            language: "sql",
            code: String.raw`SELECT * FROM user_account ORDER BY id; -- 1 次
SELECT * FROM address WHERE user_id = 1; -- +1
SELECT * FROM address WHERE user_id = 2; -- +1`,
            caption: "兩個 User 產生 1 + 2 = 3 次 SELECT。",
          },
          {
            id: "core",
            label: "selectinload",
            language: "python",
            code: String.raw`statement = (
    select(User)
    .options(selectinload(User.addresses))
    .order_by(User.id)
)
users = session.scalars(statement).all()

# 第 1 次：查 User
# 第 2 次：WHERE address.user_id IN (?, ?)
# 後續存取 user.addresses 不再查詢`,
            caption: "集合關聯通常優先考慮 selectinload()。",
          },
          {
            id: "orm",
            label: "可執行比較",
            language: "python",
            code: chapter07Python,
            caption: "事件監聽器實際計算 lazy 與 selectin load 的 SELECT 次數。",
          },
        ],
      },
      {
        type: "matrix",
        title: "Loader strategy 速查",
        rows: [
          {
            action: "lazy loading",
            sql: "屬性存取時 SELECT",
            transaction: "隱含發生",
            note: "方便但容易形成 N+1；async 中尤其要避免隱含 IO",
            status: "maybe",
          },
          {
            action: "selectinload()",
            sql: "通常額外一個 IN SELECT",
            transaction: "查詢時載入",
            note: "官方 tutorial 稱它為現代 SQLAlchemy 最實用的集合 loader",
            status: "sent",
          },
          {
            action: "joinedload()",
            sql: "同一 SELECT 加 JOIN",
            transaction: "查詢時載入",
            note: "many-to-one 很合適；collection 可能放大 result rows",
            status: "sent",
          },
          {
            action: "contains_eager()",
            sql: "重用你明確寫出的 JOIN",
            transaction: "查詢時載入",
            note: "同一 JOIN 既負責條件，也填入 relationship",
            status: "sent",
          },
          {
            action: "raiseload()",
            sql: "阻止意外 lazy SQL",
            transaction: "存取時報錯",
            note: "測試時把隱藏的 N+1 變成明確失敗",
            status: "none",
          },
        ],
      },
      {
        type: "callout",
        title: "第一步不是猜 loader，而是看 SQL",
        body: "開啟 echo、在測試中計算查詢次數，先確認哪個 relationship 真的造成額外 SELECT，再選 loader strategy。不要把所有 relationship 一律 joinedload。",
        tone: "success",
      },
    ],
    quiz: {
      question: "載入一批 User 及其 addresses collection，通常首先應考慮哪個 strategy？",
      options: [
        { id: "a", label: "selectinload(User.addresses)" },
        { id: "b", label: "每次都依賴 lazy loading" },
        { id: "c", label: "關閉所有 ForeignKey" },
      ],
      correctOption: "a",
      explanation:
        "selectinload() 通常用一個額外 IN query 一次載入整批 parent 的 collection，能解決常見 N+1。",
    },
    references: [
      {
        label: "Working with ORM Related Objects",
        href: "https://docs.sqlalchemy.org/en/20/tutorial/orm_related_objects.html",
      },
      {
        label: "Relationship Loading Techniques",
        href: "https://docs.sqlalchemy.org/en/20/orm/queryguide/relationships.html",
      },
    ],
    sqlLog: [
      { kind: "comment", text: "# lazy loading" },
      { kind: "sql", text: "SELECT id, name FROM user_account ORDER BY id" },
      { kind: "sql", text: "SELECT * FROM address WHERE ? = address.user_id" },
      { kind: "parameter", text: "[parameters] (1,)" },
      { kind: "sql", text: "SELECT * FROM address WHERE ? = address.user_id" },
      { kind: "parameter", text: "[parameters] (2,)" },
      { kind: "comment", text: "# selectinload" },
      { kind: "sql", text: "SELECT id, name FROM user_account ORDER BY id" },
      {
        kind: "sql",
        text: "SELECT * FROM address WHERE address.user_id IN (?, ?)",
      },
      { kind: "success", text: "-- lazy: 3 queries / selectin: 2 queries" },
    ],
  },
  {
    id: 8,
    slug: "address-book-practice",
    shortTitle: "實戰與最佳實務",
    title: "把觀念組成一個可靠的資料存取層",
    subtitle:
      "最後用 User／Address 完成通訊錄：Engine 與 sessionmaker 長期重用，每個 use case 擁有自己的 Session 與交易邊界。",
    objectives: [
      "整合 mapping、CRUD、transaction 與 eager loading",
      "建立清楚的 Engine／Session scope",
      "用 SQL log 與測試驗證資料層",
    ],
    blocks: [
      {
        type: "flow",
        title: "一個 production-minded 同步資料流程",
        steps: [
          {
            title: "應用程式啟動",
            detail: "建立一次 Engine 與 sessionmaker，供後續工作重用。",
            code: "SessionFactory = sessionmaker(engine)",
            tone: "core",
          },
          {
            title: "use case 開始",
            detail: "建立新的 Session 與清楚交易邊界。",
            code: "with SessionFactory.begin() as session:",
            tone: "orm",
          },
          {
            title: "執行業務工作",
            detail: "新增、查詢、修改關聯；必要時 flush 取得 primary key。",
            tone: "neutral",
          },
          {
            title: "離開交易",
            detail: "成功 commit，失敗 rollback，最後 close 並歸還連線。",
            tone: "commit",
          },
        ],
      },
      {
        type: "code",
        title: "小型通訊錄資料層",
        initialTab: "orm",
        tabs: [
          {
            id: "sql",
            label: "行為契約",
            language: "text",
            code: String.raw`create_user(name, email)
  → 同一交易新增 user 與 address
  → 回傳資料庫產生的 user.id

list_users()
  → 一次載入 users
  → selectinload 一次載入 addresses
  → 離開 Session 前完成必要資料載入`,
            caption: "先定義交易與查詢行為，再決定函式形狀。",
          },
          {
            id: "core",
            label: "Scope 規則",
            language: "python",
            code: String.raw`# 長生命週期：module / application scope
engine = create_engine(DATABASE_URL)
SessionFactory = sessionmaker(engine)

def one_use_case() -> None:
    # 短生命週期：request / command / job scope
    with SessionFactory.begin() as session:
        ...`,
            caption: "Factory 可以重用；Session 不跨並行工作共用。",
          },
          {
            id: "orm",
            label: "完整實作",
            language: "python",
            code: chapter08Python,
            caption: "這份範例由 pytest 實際建立資料表、寫入並查回。",
          },
        ],
      },
      {
        type: "matrix",
        title: "上線前檢查表",
        rows: [
          {
            action: "Engine / sessionmaker",
            sql: "啟動時不一定有 SQL",
            transaction: "factory scope",
            note: "集中設定 URL、pool、logging；不要在每個函式重建",
            status: "none",
          },
          {
            action: "Session",
            sql: "依 use case 發出",
            transaction: "一個清楚工作單位",
            note: "使用 context manager；不要跨 thread／task 共用",
            status: "maybe",
          },
          {
            action: "寫入 use case",
            sql: "flush 時 DML",
            transaction: "成功 commit／失敗 rollback",
            note: "交易邊界放在 orchestration 層，不散落在 model method",
            status: "committed",
          },
          {
            action: "讀取 use case",
            sql: "execute + loader SQL",
            transaction: "讀取也在交易中",
            note: "在 Session 關閉前載入畫面真正需要的關聯",
            status: "sent",
          },
          {
            action: "除錯與效能",
            sql: "echo / event 計數",
            transaction: "測試驗證",
            note: "檢查 N+1、意外 autoflush、長交易與 pool 等待",
            status: "maybe",
          },
        ],
      },
      {
        type: "concept",
        title: "失敗路徑也要設計",
        paragraphs: [
          "可靠的資料層不只展示成功新增。應測試 constraint error 或中途例外後，整個交易確實 rollback，Session 能被關閉，連線也回到 pool。",
        ],
        bullets: [
          "測試成功 commit 後資料存在。",
          "測試例外 rollback 後不留下半套資料。",
          "測試 selectinload 後在 Session 關閉外仍能讀取已載入 collection。",
          "測試 query count，避免重構後重新引入 N+1。",
        ],
      },
      {
        type: "callout",
        title: "你現在應該先問的問題",
        body: "看到任何 SQLAlchemy 程式碼時，依序問：現在有 Engine 還是 Connection？Session 的交易邊界在哪裡？這一行只是改記憶體、會 flush，還是會 commit？讀這個屬性可能發出 SELECT 嗎？",
        tone: "success",
      },
    ],
    quiz: {
      question: "哪一種 scope 最符合一般同步應用程式的建議？",
      options: [
        {
          id: "a",
          label: "Engine／sessionmaker 長期重用；每個 use case 建立自己的 Session",
        },
        {
          id: "b",
          label: "所有請求永久共用同一個 Session",
        },
        {
          id: "c",
          label: "每執行一行 SQL 就重新 create_engine()",
        },
      ],
      correctOption: "a",
      explanation:
        "Engine 與 sessionmaker 是可重用 factory；Session 表示一段具體工作與交易，應有清楚且有限的生命週期。",
    },
    references: [
      {
        label: "When do I construct a Session?",
        href: "https://docs.sqlalchemy.org/en/20/orm/session_basics.html#when-do-i-construct-a-session-when-do-i-commit-it-and-when-do-i-close-it",
      },
      unifiedTutorial,
    ],
    sqlLog: [
      { kind: "transaction", text: "BEGIN (implicit)" },
      {
        kind: "sql",
        text: "INSERT INTO user_account (name) VALUES (?) RETURNING id",
      },
      { kind: "parameter", text: "[parameters] ('sandy',)" },
      {
        kind: "sql",
        text: "INSERT INTO address (email_address, user_id) VALUES (?, ?)",
      },
      {
        kind: "parameter",
        text: "[parameters] ('sandy@example.com', 1)",
      },
      { kind: "transaction", text: "COMMIT" },
      { kind: "sql", text: "SELECT id, name FROM user_account" },
      {
        kind: "sql",
        text: "SELECT * FROM address WHERE address.user_id IN (?)",
      },
      { kind: "success", text: "-- use case complete: 2 SELECT statements" },
    ],
  },
];

export const chapterSlugs = courseChapters.map((chapter) => chapter.slug);

export const firstChapterSlug = courseChapters[0].slug;

export function getChapterBySlug(slug: string): CourseChapter | undefined {
  return courseChapters.find((chapter) => chapter.slug === slug);
}
