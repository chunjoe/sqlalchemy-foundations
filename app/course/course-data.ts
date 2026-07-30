import chapter01Python from "../../course_examples/ch01_sql_to_sqlalchemy.py?raw";
import chapter02Python from "../../course_examples/ch02_engine.py?raw";
import chapter03Python from "../../course_examples/ch03_text_crud.py?raw";
import chapter04Python from "../../course_examples/ch04_transactions.py?raw";
import chapter05Python from "../../course_examples/ch05_execution_timing.py?raw";
import chapter06Python from "../../course_examples/ch06_mapping.py?raw";
import chapter07Python from "../../course_examples/ch07_migrations.py?raw";
import chapter08Python from "../../course_examples/ch08_query_crud.py?raw";
import chapter10Python from "../../course_examples/ch10_relationships.py?raw";
import type { CourseChapter } from "./types";

const unifiedTutorial = {
  label: "SQLAlchemy Unified Tutorial",
  href: "https://docs.sqlalchemy.org/en/20/tutorial/index.html",
};

const queryPerspectiveDefinitions = [
  {
    term: "原生 SQL",
    description: "直接手寫 SQL 字串。",
  },
  {
    term: "Core",
    description:
      "直接操作資料表物件 user_table、欄位與 SQL expression，查詢結果通常是 Row。",
  },
  {
    term: "ORM",
    description:
      "用 Python 類別 User 代表資料表，查詢結果直接得到 User 物件。",
  },
];

export const courseChapters: CourseChapter[] = [
  {
    id: 1,
    slug: "sql-to-sqlalchemy",
    shortTitle: "從 SQL 到 SQLAlchemy",
    title: "從你熟悉的 SQL 開始",
    subtitle:
      "SQLAlchemy 不會取代 SQL 思維。它把連線、交易、語句組合與物件狀態整理成一套可預測的 Python API。",
    overviewNote:
      "本資料適合已具備 SQL 基礎的讀者；內容會直接從 SQL 思維銜接 SQLAlchemy，不會另外詳解基礎 SQL 語法。",
    objectives: [
      "分清楚 SQLAlchemy Core 與 ORM 的責任",
      "理解 Dialect、DBAPI 與資料庫之間的關係",
      "用 SQLAlchemy 2.0 的 select() 寫出第一個查詢",
    ],
    blocks: [
      {
        type: "flow",
        title: "先建立正確的心智模型",
        intro:
          "由上往下看，上層建立在下層之上，必要時仍可向下使用；ORM 並沒有把 SQL 藏起來。",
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
        supplement: {
          title: "「上層保留下層能力」是什麼意思？",
          body: "使用較高階的 ORM 時，仍然可以使用 Core、SQL，甚至必要時接觸底層連線；ORM 沒有把這些能力封死。點擊右方圖片可看範例程式碼。",
          code: {
            language: "python",
            label: "ORM、Core 與 SQL 可以並用",
            code: String.raw`# ORM：取得 User 物件
users = session.scalars(select(User)).all()

# Session 也能執行 Core expression
rows = session.execute(
    select(user_table.c.name)
).all()

# 必要時可以直接執行 SQL
rows = session.execute(
    text("SELECT name FROM user_account")
).all()

# 也可以不使用 ORM，直接使用 Core
with engine.connect() as connection:
    rows = connection.execute(
        select(user_table)
    ).all()`,
            caption:
              "這不是類別繼承，而是分層與組合：同一個應用程式可以依需求在 ORM、Core 與手寫 SQL 之間切換。",
          },
          definitions: queryPerspectiveDefinitions,
        },
        image: {
          src: "/course/ch01-core-orm-layers.png",
          alt: "SQLAlchemy 從 Python 程式、ORM、Core、Dialect 與 DBAPI 到資料庫的分層關係與 ORM 查詢執行順序",
          caption:
            "箭頭表示一次查詢往下執行的順序；「保留下層能力」表示沒有封死底層入口，不是繼承或複製全部 API。",
          width: 1672,
          height: 941,
          layout: "landscape",
        },
      },
      {
        type: "code",
        title: "同一個查詢，三種視角",
        intro:
          "前三個分頁只保留查詢的核心差異，方便逐行比較；「完整範例」則補上建表、測試資料與執行環境。",
        initialTab: "sql",
        definitions: queryPerspectiveDefinitions,
        tabs: [
          {
            id: "sql",
            label: "SQL",
            language: "python",
            code: String.raw`# 用 text() 把手寫 SQL 包裝成 SQLAlchemy 可執行的語句
statement = text("""
    SELECT id, name, fullname
    FROM user_account
    WHERE name = :name
""")

# 以參數字典安全地綁定 :name；all() 取回所有 Row
rows = session.execute(
    statement,
    {"name": "sandy"},
).all()`,
            caption: "傳統 SQL：用 text() 包裝手寫 SQL，再交給 Session.execute() 執行。",
          },
          {
            id: "core",
            label: "Core",
            language: "python",
            code: String.raw`# 用 Table 與 Column 物件組合 SELECT 與 WHERE
statement = select(user_table).where(
    user_table.c.name == "sandy"
)

# execute() 執行 Core 語句；one() 取回唯一一筆 Row
row = session.execute(statement).one()

# Row 是唯讀的查詢結果，可當 tuple 或 mapping 使用
print(row)
print(dict(row._mapping))

# row.fullname = "Sandy Squirrel"
# 上面這行不可行：Row 不是 User 物件，不能修改屬性

# 執行結果：
# (1, 'sandy', 'Sandy Cheeks')
# {'id': 1, 'name': 'sandy', 'fullname': 'Sandy Cheeks'}`,
            caption:
              "Core：取得唯讀的 Row，適合把查詢結果當作 tuple 或 mapping 處理；它不是由 Session 追蹤的 User 物件。",
          },
          {
            id: "orm",
            label: "ORM",
            language: "python",
            code: String.raw`# 用 mapped class 與其屬性組合 SELECT 與 WHERE
statement = select(User).where(
    User.name == "sandy"
)

# scalars().one() 直接取回唯一一個 User 物件
user = session.scalars(statement).one()

# User 能使用類別中定義的方法
print(user.display_label())

# 修改物件屬性後，Session 會自動追蹤這次變更
user.fullname = "Sandy Squirrel"
print(user in session.dirty)

# 執行結果：
# Sandy Cheeks (@sandy)
# True

# 呼叫 session.commit() 時，ORM 會自動產生對應的 UPDATE`,
            caption:
              "ORM：取得具有類別行為的 User 物件；修改屬性後，Session 會追蹤變更並在 commit() 時同步至資料庫。",
          },
          {
            id: "full",
            label: "完整範例",
            language: "python",
            code: chapter01Python,
            caption: "建立 SQLite 資料庫後依序執行三種查法，並驗證結果完全相同。",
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
      {
        type: "review-questions",
        title: "本章完成後，你應該能回答",
        intro: "先在心裡回答，再展開卡片核對。三題可以各自展開，答案預設不會顯示。",
        items: [
          {
            id: "engine-lazy-connect",
            question: "create_engine() 為什麼通常還沒有連上資料庫？",
            summary: "create_engine() 建立 Engine、Dialect 與 pool；第一次需要資料庫工作時，才向 pool checkout 或建立 DBAPI connection。",
            paragraphs: [
              "Engine 是連線工廠與連線池的管理入口，不代表某一條固定連線。建立 Engine 時，SQLAlchemy 可以先解析 URL、選擇 Dialect 與設定 pool，而不必立刻接觸資料庫。",
              "當 engine.connect()、engine.begin() 或其他操作第一次需要 Connection 時，pool 才會提供一條 DBAPI connection；池中沒有可用連線時才建立新連線。因此「Engine 已存在」與「資料庫連線已開啟」是兩個不同事件。",
            ],
            code: {
              language: "python",
              label: "Lazy connection",
              code: String.raw`engine = create_engine(DATABASE_URL)
# 通常還沒有 DBAPI connection

with engine.connect() as connection:
    connection.execute(text("SELECT 1"))
# 進入 connect() 才需要向 pool checkout`,
            },
            reference: {
              label: "Establishing Connectivity — the Engine",
              href: "https://docs.sqlalchemy.org/en/20/tutorial/engine.html",
            },
          },
          {
            id: "connection-close-pool",
            question: "離開 Connection context manager 時，實體連線發生什麼事？",
            summary: "未完成的交易會被結束，DBAPI connection 通常被 reset 後歸還 pool，而不是直接銷毀。",
            paragraphs: [
              "with engine.connect() 建立的是一段 Connection 使用範圍。離開區塊會 close SQLAlchemy Connection；若交易尚未 commit，通常先 rollback，避免下一位借用者看到前一段工作的交易狀態。",
              "對有連線池的 Engine 而言，close() 多半表示 checkin：底層 DBAPI connection 經過 reset-on-return 後回到 pool，之後可被重用。只有失效、dispose、超過池策略或其他特殊情況才可能真的關閉實體連線。",
            ],
            code: {
              language: "python",
              label: "Checkout 與 checkin",
              code: String.raw`with engine.connect() as connection:
    connection.execute(text("SELECT 1"))
    # checkout：本區塊正在使用一條 DBAPI connection

# rollback 未完成交易
# checkin：連線回到 pool，供下一次工作重用`,
            },
            reference: {
              label: "Connection Pooling",
              href: "https://docs.sqlalchemy.org/en/20/core/pooling.html",
            },
          },
          {
            id: "pool-sizing-engine-scope",
            question: "為什麼 Engine 應長期重用，而 pool_size 不該憑感覺調大？",
            summary: "重用 Engine 才能重用連線池；pool 大小要依實際並行量、等待時間與資料庫容量調整。",
            paragraphs: [
              "若每個 request 都重新 create_engine()，每次都會建立新的 pool，失去連線重用，也可能讓資料庫同時承受大量獨立連線。一般應用通常為每個資料庫建立少量、長生命週期的 Engine。",
              "pool_size 是保留的常態連線容量，不是越大越快。過大的 pool 可能超過資料庫的 connection limit 或增加伺服器負擔；過小才會在高並行時造成 checkout 等待。應先觀察 pool log、等待時間與資料庫負載，再搭配 max_overflow、pool_timeout 等設定調整。",
            ],
            code: {
              language: "python",
              label: "長生命週期 Engine",
              code: String.raw`# application scope：建立一次並重用
engine = create_engine(
    DATABASE_URL,
    pool_size=5,
    max_overflow=10,
    pool_timeout=30,
    pool_pre_ping=True,
)`,
            },
            reference: {
              label: "Connection Pool Configuration",
              href: "https://docs.sqlalchemy.org/en/20/core/pooling.html#constructing-a-pool",
            },
          },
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
    slug: "textual-sql-crud",
    shortTitle: "傳統 SQL CRUD",
    title: "用 connection.execute(text(...)) 手寫 CRUD",
    subtitle:
      "當既有 SQL、資料庫專屬語法或除錯需求適合直接寫 SQL 時，text() 讓你保留 SQL 的原貌，同時使用 SQLAlchemy 的連線、交易與參數綁定。",
    objectives: [
      "使用 connection.execute(text(...)) 執行傳統 SQL",
      "以綁定參數安全完成 Create、Read、Update、Delete",
      "讀懂 Result、Row、mappings、scalars 與 rowcount",
    ],
    blocks: [
      {
        type: "flow",
        title: "一條手寫 SQL 的執行路徑",
        intro: "text() 負責把字串包成 SQLAlchemy statement；execute() 才會真正把 SQL 與參數送到資料庫。",
        steps: [
          {
            title: "撰寫 SQL",
            detail: "SQL 保留原本的 SELECT、INSERT、UPDATE、DELETE 語法。",
            code: 'sql = "SELECT * FROM user_account WHERE name = :name"',
            tone: "neutral",
          },
          {
            title: "包成 TextClause",
            detail: "text() 讓 SQLAlchemy 辨認 statement 與 :name 綁定參數。",
            code: "statement = text(sql)",
            tone: "core",
          },
          {
            title: "交給 Connection",
            detail: "execute() 在目前交易中送出 SQL；參數另外傳入，不拼接到字串。",
            code: 'connection.execute(statement, {"name": "sandy"})',
            tone: "orm",
          },
          {
            title: "整理 Result",
            detail: "依用途使用 mappings()、scalars()、all() 或 rowcount。",
            code: "result.mappings().all()",
            tone: "commit",
          },
        ],
      },
      {
        type: "code",
        title: "先從 SELECT 1 開始",
        intro: "這是最小的傳統 SQL 範例：取得 Connection、執行 TextClause，再從 Result 取出唯一值。",
        initialTab: "python",
        tabs: [
          {
            id: "sql",
            label: "SQL",
            language: "sql",
            code: "SELECT 1;",
            caption: "資料庫只回傳一列、一欄，常用來確認連線與查詢路徑可用。",
          },
          {
            id: "python",
            label: "Python",
            language: "python",
            code: String.raw`from sqlalchemy import create_engine, text

engine = create_engine("sqlite+pysqlite:///:memory:")

with engine.connect() as connection:
    result = connection.execute(text("SELECT 1"))
    value = result.scalar_one()

assert value == 1`,
            caption: "text() 建立 statement，execute() 執行，scalar_one() 要求結果恰好是一個值。",
          },
          {
            id: "roles",
            label: "每一段的角色",
            language: "text",
            code: String.raw`text("SELECT 1")
└─ 建立 TextClause；尚未連線或執行

connection.execute(...)
└─ 在目前 Connection／Transaction 執行，回傳 Result

result.scalar_one()
└─ 不再送 SQL；從既有 Result 取出唯一的第一欄`,
            caption: "先分清楚建立、執行與取值，後面的 CRUD 都沿用同一個流程。",
          },
        ],
      },
      {
        type: "concept",
        title: "什麼時候適合直接寫傳統 SQL？",
        paragraphs: [
          "text() 適合已有一段經過驗證的 SQL、需要使用特定資料庫語法、執行維運查詢，或正把舊系統逐步移入 SQLAlchemy 的情境。你仍可使用 Engine、Connection、連線池與交易，不必直接操作底層 DBAPI cursor。",
          "代價是 SQLAlchemy 無法像 Expression Language 那樣替你組合欄位、推導 JOIN 或跨資料庫調整語法。text() 裡的 SQL 主要由你與目標資料庫負責，因此應搭配測試並清楚標示支援的 dialect。",
        ],
        bullets: [
          "適合：既有 SQL、報表查詢、CTE／window function、資料庫專屬功能。",
          "適合：逐步遷移舊程式，先保留 SQL，再整理交易與參數處理。",
          "不一定適合：需要大量動態條件、跨 dialect 或 ORM identity map 的查詢。",
          "text() 不代表自動 commit；DML 仍必須放在明確交易中。",
        ],
      },
      {
        type: "code",
        title: "用傳統 SQL 完成完整 CRUD",
        intro: "C 是 INSERT、R 是 SELECT、U 是 UPDATE、D 是 DELETE。每個分頁都顯示完整的 engine.begin() 交易邊界；所有外部值都以 :name 形式綁定，不使用 f-string 拼 SQL。",
        initialTab: "create",
        tabs: [
          {
            id: "create",
            label: "Create",
            language: "python",
            code: String.raw`from sqlalchemy import create_engine, text

engine = create_engine("sqlite+pysqlite:///course.db")

with engine.begin() as connection:
    statement = text("""
        INSERT INTO user_account (name, fullname)
        VALUES (:name, :fullname)
    """)
    result = connection.execute(
        statement,
        [
            {"name": "sandy", "fullname": "Sandy Cheeks"},
            {"name": "patrick", "fullname": "Patrick Star"},
        ],
    )

print(result.rowcount)  # 2`,
            caption: "傳入多個參數字典時，DBAPI 會以 executemany 方式執行；正常離開 begin 區塊後自動 COMMIT。",
          },
          {
            id: "read",
            label: "Read",
            language: "python",
            code: String.raw`from sqlalchemy import create_engine, text

engine = create_engine("sqlite+pysqlite:///course.db")

with engine.begin() as connection:
    result = connection.execute(
        text("""
            SELECT *
            FROM user_account
            WHERE name = :name
        """),
        {"name": "sandy"},
    )
    rows = result.mappings().all()

print(rows[0]["fullname"])  # Sandy Cheeks`,
            caption: "mappings() 把每列呈現為可用欄位名稱讀取的 RowMapping；Result 在 Connection 關閉前讀完。",
          },
          {
            id: "update",
            label: "Update",
            language: "python",
            code: String.raw`from sqlalchemy import create_engine, text

engine = create_engine("sqlite+pysqlite:///course.db")

with engine.begin() as connection:
    result = connection.execute(
        text("""
            UPDATE user_account
            SET fullname = :fullname
            WHERE name = :name
        """),
        {"name": "sandy", "fullname": "Sandy Squirrel"},
    )

print(result.rowcount)  # 1`,
            caption: "正常離開 begin 區塊後 UPDATE 自動 COMMIT；發生例外則整個交易自動 ROLLBACK。",
          },
          {
            id: "delete",
            label: "Delete",
            language: "python",
            code: String.raw`from sqlalchemy import create_engine, text

engine = create_engine("sqlite+pysqlite:///course.db")

with engine.begin() as connection:
    result = connection.execute(
        text("""
            DELETE FROM user_account
            WHERE name = :name
        """),
        {"name": "patrick"},
    )

print(result.rowcount)  # 1`,
            caption: "DELETE 同樣在明確交易中執行，rowcount 可用來確認實際刪除列數。",
          },
          {
            id: "full",
            label: "完整可執行範例",
            language: "python",
            code: chapter03Python,
            caption: "範例用 SQLite 實際執行建表、CRUD、COMMIT，並從新 Connection 驗證結果。",
          },
        ],
      },
      {
        type: "matrix",
        title: "Result 取值方式速查",
        intro: "execute() 一律先回傳 Result；再依 SELECT 的結果形狀選擇取值方法。",
        rows: [
          {
            action: "result.all()",
            sql: "不額外送 SQL",
            transaction: "沿用原交易",
            note: "保留每列完整 Row；可用位置或欄位名稱讀取",
            status: "none",
          },
          {
            action: "result.mappings().all()",
            sql: "不額外送 SQL",
            transaction: "沿用原交易",
            note: "每列是 RowMapping，適合轉成 dict 或 API 資料",
            status: "none",
          },
          {
            action: "connection.scalars(text(...))",
            sql: "立即送出",
            transaction: "Connection 交易",
            note: "只保留每列第一欄；適合單欄 SELECT",
            status: "sent",
          },
          {
            action: "result.rowcount",
            sql: "不額外送 SQL",
            transaction: "沿用原交易",
            note: "常用於 UPDATE／DELETE；SELECT 的 rowcount 不一定可靠",
            status: "none",
          },
        ],
      },
      {
        type: "concept",
        title: "值用綁定參數，不能直接拼進 SQL",
        paragraphs: [
          "把使用者輸入直接放進 f-string、字串加法或 format()，會讓引號與 SQL 語法混在一起，造成 SQL injection 風險。text() 使用 :name 作為跨 dialect 的命名參數，再把實際值以第二個參數傳給 execute()；Dialect 會轉成 DBAPI driver 所需的參數格式。",
          "綁定參數只能代表資料值，不能拿來替換 table name、column name、ASC／DESC 等 SQL 結構。若這些結構必須動態變化，應使用白名單選擇已知片段，或改用 SQLAlchemy Expression Language 組合。",
        ],
        bullets: [
          '正確：text("WHERE name = :name"), {"name": user_input}',
          '錯誤：text(f"WHERE name = \'{user_input}\'")',
          "多筆 INSERT：傳入 list[dict]，每個 dict 必須提供相同參數鍵。",
          "不要在 log、錯誤訊息或監控資料中洩漏密碼等敏感參數。",
        ],
      },
      {
        type: "callout",
        title: "CRUD 請放進明確交易",
        body: "使用 with engine.begin() as connection：正常離開自動 COMMIT，途中任何一步拋出例外則自動 ROLLBACK。若只用 engine.connect() 執行 INSERT／UPDATE／DELETE 卻沒有 commit，離開區塊時變更通常會被 rollback。",
        tone: "warning",
      },
      {
        type: "review-questions",
        title: "本章完成後，你應該能回答",
        intro: "先在心裡回答，再展開卡片核對。三題可以各自展開，答案預設不會顯示。",
        items: [
          {
            id: "text-vs-execute",
            question: "text() 與 connection.execute() 各自負責什麼？",
            summary: "text() 建立 TextClause；execute() 才在目前 Connection 與交易中執行它。",
            paragraphs: [
              "text(\"SELECT 1\") 只把 SQL 字串包裝成 SQLAlchemy 可執行的 TextClause，讓 SQLAlchemy 辨認綁定參數與 statement。這一步本身不會 checkout connection，也不會向資料庫送出 SQL。",
              "connection.execute(statement, parameters) 才把 statement 編譯成目標 DBAPI 接受的形式，在目前交易中送出，並回傳 Result。SELECT 可繼續取 Row；INSERT、UPDATE、DELETE 則常檢查 rowcount。",
            ],
            code: {
              language: "python",
              label: "建立與執行是兩步",
              code: String.raw`statement = text(
    "SELECT * FROM user_account WHERE name = :name"
)
# 到這裡仍沒有 SQL

result = connection.execute(statement, {"name": "sandy"})
rows = result.mappings().all()`,
            },
            reference: {
              label: "SQLAlchemy text()",
              href: "https://docs.sqlalchemy.org/en/20/core/sqlelement.html#sqlalchemy.sql.expression.text",
            },
          },
          {
            id: "text-bound-parameters",
            question: "為什麼值要用 :name 綁定，而不能用 f-string 拼接？",
            summary: "綁定參數讓 SQL 結構與資料值分離，可避免 SQL injection 並交由 driver 正確處理型別與跳脫。",
            paragraphs: [
              "若把 user_input 直接插入 SQL，輸入中的引號或 SQL 片段可能改變原查詢結構。命名參數 :name 會由 SQLAlchemy Dialect 轉成 driver 接受的 placeholder，實際值則透過 DBAPI 參數機制另外傳送。",
              "參數綁定適用於資料值，不適用於資料表名或排序方向。動態 identifier 必須從預先允許的名稱中選擇，或使用 Table、Column 等 expression object 安全組合。",
            ],
            code: {
              language: "python",
              label: "SQL 與值分開傳入",
              code: String.raw`statement = text(
    "UPDATE user_account "
    "SET fullname = :fullname "
    "WHERE name = :name"
)
connection.execute(
    statement,
    {"fullname": new_fullname, "name": username},
)`,
            },
            reference: {
              label: "Sending Parameters",
              href: "https://docs.sqlalchemy.org/en/20/tutorial/dbapi_transactions.html#sending-parameters",
            },
          },
          {
            id: "text-result-shapes-transactions",
            question: "如何選擇 mappings()、scalars() 與 rowcount，DML 又如何確保提交？",
            summary: "多欄資料用 mappings、單欄資料用 scalars、DML 影響列數看 rowcount；DML 放在 engine.begin() 交易中。",
            paragraphs: [
              "SELECT 多欄且希望依欄位名稱取值時，用 result.mappings()；只需要第一欄時，可用 connection.scalars(statement)。UPDATE 與 DELETE 通常不回傳資料列，可用 CursorResult.rowcount 檢查影響列數，但 SELECT 的 rowcount 可能依 driver 而異。",
              "engine.begin() 同時管理 Connection 與 Transaction：正常離開 commit，例外離開 rollback。這讓一組 CRUD 工作不會只成功一半；提交後再用新 Connection 查詢，也能驗證資料不是只存在原交易中。",
            ],
            code: {
              language: "python",
              label: "Result 與交易",
              code: String.raw`with engine.begin() as connection:
    changed = connection.execute(
        text("DELETE FROM user_account WHERE name = :name"),
        {"name": "patrick"},
    ).rowcount
# 正常離開已 COMMIT

with engine.connect() as connection:
    names = connection.scalars(
        text("SELECT name FROM user_account ORDER BY id")
    ).all()`,
            },
            reference: {
              label: "Working with Transactions and the DBAPI",
              href: "https://docs.sqlalchemy.org/en/20/tutorial/dbapi_transactions.html",
            },
          },
        ],
      },
    ],
    quiz: {
      question: "哪一種方式能安全地把使用者輸入傳入傳統 SQL？",
      options: [
        {
          id: "a",
          label: 'connection.execute(text("... WHERE name = :name"), {"name": value})',
        },
        { id: "b", label: 'connection.execute(text(f"... WHERE name = \'{value}\'"))' },
        { id: "c", label: 'connection.execute("... WHERE name = " + value)' },
      ],
      correctOption: "a",
      explanation:
        "SQL 結構與資料值應分開傳入；:name 是綁定參數，Dialect 與 DBAPI 會負責正確傳送實際值。",
    },
    references: [
      {
        label: "Using Textual SQL",
        href: "https://docs.sqlalchemy.org/en/20/tutorial/dbapi_transactions.html#using-textual-sql",
      },
      {
        label: "SQLAlchemy text()",
        href: "https://docs.sqlalchemy.org/en/20/core/sqlelement.html#sqlalchemy.sql.expression.text",
      },
    ],
    sqlLog: [
      { kind: "transaction", text: "BEGIN (implicit)" },
      {
        kind: "sql",
        text: "INSERT INTO user_account (name, fullname) VALUES (?, ?)",
      },
      {
        kind: "parameter",
        text: "[parameters] [('sandy', 'Sandy Cheeks'), ('patrick', 'Patrick Star')]",
      },
      {
        kind: "sql",
        text: "SELECT * FROM user_account WHERE name = ?",
      },
      { kind: "parameter", text: "[parameters] ('sandy',)" },
      {
        kind: "sql",
        text: "UPDATE user_account SET fullname = ? WHERE name = ?",
      },
      {
        kind: "parameter",
        text: "[parameters] ('Sandy Squirrel', 'sandy')",
      },
      {
        kind: "sql",
        text: "DELETE FROM user_account WHERE name = ?",
      },
      { kind: "parameter", text: "[parameters] ('patrick',)" },
      { kind: "transaction", text: "COMMIT" },
      { kind: "success", text: "-- remaining names: ['sandy']" },
    ],
  },
  {
    id: 4,
    slug: "transactions-and-session",
    shortTitle: "交易、Session 與執行",
    title: "選對執行入口，也要看見交易邊界",
    subtitle:
      "Connection.execute()、Session.execute() 與 Session.scalars() 都會送出 SQL，但回傳形狀、ORM identity map 與適用情境不同。",
    objectives: [
      "比較 commit-as-you-go 與 begin-once",
      "選擇 Connection.execute、Session.execute 或 Session.scalars",
      "處理 rollback、failed flush 與 SAVEPOINT",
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
        title: "三個執行入口不是同一種回傳值",
        paragraphs: [
          "Connection.execute() 是 Core 層入口，適合執行 Table、Column、text() 等 Core statement；它回傳欄位型 Row，不會替查詢結果建立或維護 ORM instances。",
          "Session.execute() 可以執行 Core 或 ORM statement。傳入 select(User) 時，每個 Row 的第一欄是 User instance；Session.scalars(statement) 則等同 session.execute(statement).scalars()，直接取出每列第一欄。",
          "Session 會維護 identity map，所以同一個 primary key 在同一 Session 內通常對應同一個 Python instance。這不是 Connection.execute() 會提供的能力。",
        ],
        bullets: [
          "connection.execute(select(user_table)) → Result[Row]，以 row.id／row.name 取欄位。",
          "session.execute(select(User)) → Result[Row[User]]，以 row[0] 取 User。",
          "session.scalars(select(User)) → ScalarResult[User]，直接迭代 User。",
        ],
      },
      {
        type: "code",
        title: "同一份資料，用三種方法執行",
        intro: "三段查詢都會送出 SELECT；差異在回傳形狀與 Session 是否參與 ORM 狀態管理。",
        initialTab: "comparison",
        tabs: [
          {
            id: "comparison",
            label: "並列比較",
            language: "python",
            code: String.raw`user_table = User.__table__

with engine.connect() as connection:
    core_rows = connection.execute(
        select(user_table).order_by(user_table.c.id)
    ).all()
    print(core_rows[0].name)  # "sandy"

with Session(engine) as session:
    orm_rows = session.execute(
        select(User).order_by(User.id)
    ).all()
    print(orm_rows[0][0].name)  # "sandy"

    users = session.scalars(
        select(User).order_by(User.id)
    ).all()
    print(users[0].name)  # "sandy"

    assert orm_rows[0][0] is users[0]  # identity map`,
            caption: "Connection 回傳欄位 Row；Session 可以回傳 ORM instance。",
          },
          {
            id: "result",
            label: "結果形狀",
            language: "text",
            code: String.raw`Connection.execute(select(user_table))
  → Result[Row]
  → row.id / row.name

Session.execute(select(User))
  → Result[Row[User]]
  → row[0] 是 User

Session.scalars(select(User))
  → ScalarResult[User]
  → 每個元素直接是 User`,
            caption: "先看 select() 選了什麼，再決定要保留 Row 還是只取第一欄。",
          },
          {
            id: "full",
            label: "完整可執行範例",
            language: "python",
            code: chapter04Python,
            caption: "完整範例也驗證 rollback、failed flush recovery 與 SAVEPOINT。",
          },
        ],
      },
      {
        type: "matrix",
        title: "執行方法與結果速查",
        intro: "Session.execute() 並非只能執行 ORM statement；選擇的重點是結果形狀與是否需要 ORM 狀態管理。",
        rows: [
          {
            action: "Connection.execute(select(table))",
            sql: "立即送出 SELECT",
            transaction: "Connection 交易",
            note: "回傳欄位 Row；不建立 ORM instance，也沒有 identity map",
            status: "sent",
          },
          {
            action: "Session.execute(select(User))",
            sql: "立即送出 SELECT",
            transaction: "Session 交易",
            note: "回傳含 User 的 Row；多欄結果也應保留 Row",
            status: "sent",
          },
          {
            action: "Session.scalars(select(User))",
            sql: "立即送出 SELECT",
            transaction: "Session 交易",
            note: "直接取每列第一欄；select(User) 時得到 User instances",
            status: "sent",
          },
          {
            action: "result.scalar_one()",
            sql: "不額外送 SQL",
            transaction: "沿用原交易",
            note: "要求結果恰好一筆；零筆或多筆都拋出例外",
            status: "none",
          },
        ],
      },
      {
        type: "concept",
        title: "先認識 flush：送出 SQL，但還沒有提交",
        paragraphs: [
          "session.add() 只把新物件交給 Session 追蹤，通常還沒有執行 INSERT。session.flush() 會把 Session 累積的新增、修改與刪除轉成 INSERT、UPDATE、DELETE，立即送到目前的資料庫交易中。",
          "flush 不等於 commit：交易仍然開著，所以剛送出的變更仍可 rollback。commit() 才會提交交易，而且在提交前會自動完成必要的 flush；許多 ORM 查詢前也可能觸發 autoflush。",
          "下面刻意手動呼叫 flush()，是要讓 UNIQUE 等資料庫限制立刻被檢查，以便在同一段程式裡示範 IntegrityError。若 flush 失敗，除了底層交易已回復，還要呼叫 session.rollback() 重設 Session 的失敗狀態，之後才能繼續使用它。",
        ],
        bullets: [
          "add()：Session 開始追蹤物件，通常尚未送出 SQL。",
          "flush()：在目前交易送出 DML；可取得資料庫產生的 id，也可能在此收到 constraint error。",
          "commit()：先完成必要的 flush，再永久提交交易。",
          "rollback()：取消目前交易，並讓 flush 失敗後的 Session 回到可用狀態。",
        ],
      },
      {
        type: "code",
        title: "成功就提交，失敗就回復",
        intro: "ORM 分頁手動 flush，讓重複 email 的 UNIQUE constraint 在 try 區塊內立刻被資料庫檢查；這一步仍未 commit。",
        initialTab: "orm",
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
            code: String.raw`try:
    with engine.begin() as connection:
        connection.execute(update_counter)
        raise RuntimeError("後續工作失敗")
except RuntimeError:
    pass
# context manager 已自動 ROLLBACK`,
            caption: "engine.begin() 會依離開方式自動 commit 或 rollback。",
          },
          {
            id: "orm",
            label: "ORM Session",
            language: "python",
            code: String.raw`with Session(engine) as session:
    session.add(User(email="duplicate@example.com"))
    try:
        session.flush()  # 送出 INSERT、觸發限制檢查；仍未 COMMIT
    except IntegrityError:
        session.rollback()  # 要重用同一 Session，必須先回復

    users = session.scalars(select(User)).all()
# 沒有 rollback 就繼續查詢，會得到 PendingRollbackError`,
            caption: "flush 讓錯誤現在發生；底層交易即使已中止，Session 仍需要顯式 rollback 重設狀態。",
          },
          {
            id: "savepoint",
            label: "SAVEPOINT",
            language: "python",
            code: String.raw`with Session(engine) as session, session.begin():
    for row in rows:
        try:
            with session.begin_nested():
                session.add(User(**row))
        except IntegrityError:
            rejected.append(row)
# 壞資料只回復到 SAVEPOINT；其他列仍可一起 COMMIT`,
            caption: "begin_nested() 適合整批資料中允許個別項目失敗的流程。",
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
        type: "review-questions",
        title: "本章完成後，你應該能回答",
        intro: "先在心裡回答，再展開卡片核對。三題可以各自展開，答案預設不會顯示。",
        items: [
          {
            id: "connection-session-execution-methods",
            question: "Connection.execute()、Session.execute() 與 Session.scalars() 的差異是什麼？",
            summary: "Connection 回傳 Core 欄位 Row；Session.execute 保留完整 Row 並參與 ORM 狀態管理；Session.scalars 直接取每列第一欄。",
            paragraphs: [
              "Connection.execute() 位於 Core 層，執行 Table、Column 或 text() statement 後回傳欄位型 Row，不建立 ORM instances。Session.execute() 可以接收 Core 或 ORM statement；select(User) 的結果 Row 會以 User instance 為第一欄，且該 instance 受 identity map 管理。",
              "Session.scalars(statement) 是 session.execute(statement).scalars() 的便利形式，只保留每列第一欄。select(User) 時直接得到 User；select(User.name, User.email) 若仍使用 scalars()，email 會被丟掉，所以多欄查詢應使用 execute() 保留 Row。",
            ],
            code: {
              language: "python",
              label: "依結果形狀選入口",
              code: String.raw`core_rows = connection.execute(
    select(User.__table__)
).all()

orm_rows = session.execute(
    select(User.name, User.email)
).all()

users = session.scalars(select(User)).all()`,
            },
            reference: {
              label: "Selecting ORM Entities and Attributes",
              href: "https://docs.sqlalchemy.org/en/20/orm/queryguide/select.html",
            },
          },
          {
            id: "implicit-begin-and-rollback",
            question: "log 裡的 BEGIN (implicit) 代表什麼，flush 失敗後為什麼仍要 rollback？",
            summary: "BEGIN (implicit) 表示 DBAPI 交易已納入管理；flush 失敗後要 rollback 取消變更並重設 Session 的失敗狀態。",
            paragraphs: [
              "Python DBAPI 通常沒有獨立的 begin() 方法：第一個需要資料庫工作的動作會讓交易自然開始。SQLAlchemy 將這個狀態記成 BEGIN (implicit)，但這行 log 通常不表示真的送出一條文字 BEGIN。",
              "context manager 會在例外離開時自動 rollback。若程式在同一個 Session 內自行捕捉 IntegrityError，底層交易雖已中止，仍必須呼叫 session.rollback() 重設 Session；否則後續查詢會得到 PendingRollbackError。begin_nested() 則可用 SAVEPOINT 把回復範圍縮小到單一項目。",
            ],
            code: {
              language: "python",
              label: "捕捉 flush 錯誤後恢復",
              code: String.raw`try:
    session.flush()
except IntegrityError:
    session.rollback()

users = session.scalars(select(User)).all()`,
            },
            reference: {
              label: "Session Basics — Flushing",
              href: "https://docs.sqlalchemy.org/en/20/orm/session_basics.html#flushing",
            },
          },
          {
            id: "session-unit-of-work-scope",
            question: "Session 的生命週期應該怎麼劃分，為什麼不能全域共用？",
            summary: "每個 request、job 或 command 應有自己的短生命週期 Session；Engine 與 sessionmaker 才適合長期重用。",
            paragraphs: [
              "Session 代表一段具體資料庫對話：它持有目前交易、identity map，以及 new、dirty、deleted 等物件狀態。將同一個 Session 永久共用，會讓不相關工作的交易與物件狀態混在一起。",
              "Session 也是可變且不支援多個 thread 或 task 同時使用的物件。常見做法是長期保留 Engine 與 sessionmaker，每個 use case 用 context manager 建立一個 Session，完成後 commit 或 rollback，再 close。",
            ],
            code: {
              language: "python",
              label: "Session per use case",
              code: String.raw`SessionFactory = sessionmaker(engine)

def handle_command() -> None:
    with SessionFactory.begin() as session:
        session.add(user)
        session.add(address)
# 交易與 Session 都在 use case 結束時關閉`,
            },
            reference: {
              label: "When do I construct a Session?",
              href: "https://docs.sqlalchemy.org/en/20/orm/session_basics.html#when-do-i-construct-a-session-when-do-i-commit-it-and-when-do-i-close-it",
            },
          },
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
    id: 5,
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
            code: chapter05Python,
            caption: "這份可執行範例會逐行收集並驗證真正送出的 SQL。",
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
      {
        type: "concept",
        title: "同一個物件，何時重新讀取資料庫？",
        paragraphs: [
          "Session 的 identity map 會保留已載入的 ORM instance，因此再次查到相同 primary key 時，通常仍取得同一個 Python 物件。若資料庫內容可能已改變，可以選擇把屬性標成過期，或立即把目前可見的資料重新載入。",
          "expire() 與 refresh() 都不會建立新的 instance；它們更新的是 identity map 中既有物件的屬性。差別在 SQL 發生的時點：expire() 延遲到下一次屬性存取，refresh() 則在呼叫時立即 SELECT。",
        ],
        bullets: [
          "session.expire(user, [\"name\"])：只讓指定屬性過期；現在沒有 SQL。",
          "session.refresh(user, [\"name\"])：立即重新讀取指定屬性。",
          "session.expire_all()：讓 Session 中所有 persistent objects 延遲重新載入。",
          "populate_existing=True：用一個查詢刷新所有符合條件的既有 instances。",
          "commit() 預設會自動 expire 所有 instances；可用 expire_on_commit=False 改變這項行為。",
        ],
      },
      {
        type: "matrix",
        title: "重新載入方式速查",
        intro: "先決定要立即取得新值，還是只在之後真的用到時才重新查詢。",
        rows: [
          {
            action: "session.expire(obj, attrs)",
            sql: "呼叫時沒有；存取時可能 SELECT",
            transaction: "存取時可能啟動或沿用交易",
            note: "延遲重新載入單一物件或指定屬性",
            status: "maybe",
          },
          {
            action: "session.refresh(obj, attrs)",
            sql: "立即 SELECT",
            transaction: "立即啟動或沿用交易",
            note: "現在就需要資料庫目前可見的值",
            status: "sent",
          },
          {
            action: "session.expire_all()",
            sql: "呼叫時沒有；之後視存取而定",
            transaction: "存取時可能啟動或沿用交易",
            note: "讓 Session 內所有 persistent objects 過期",
            status: "maybe",
          },
          {
            action: "populate_existing=True",
            sql: "執行查詢時 SELECT",
            transaction: "查詢所在的 Session 交易",
            note: "以查詢條件批次刷新 identity map 中的物件",
            status: "sent",
          },
        ],
      },
      {
        type: "callout",
        title: "先處理尚未 flush 的修改",
        body: "expire() 與 refresh() 會捨棄被重新載入屬性尚未 flush 的值。若那些修改需要保留，先呼叫 flush()；否則重新載入後，Python 中的草稿值會被資料庫值覆蓋。",
        tone: "warning",
      },
      {
        type: "callout",
        title: "重新查詢不能突破交易 snapshot",
        body: "refresh() 確實會送出 SELECT，但它只能取得目前交易在隔離層級下看得見的版本。例如 REPEATABLE READ 可能仍讀到原本的 snapshot；要看見另一個交易的新版本，可能必須先結束目前交易。",
        tone: "info",
      },
      {
        type: "review-questions",
        title: "本章完成後，你應該能回答",
        intro: "先在心裡回答，再展開卡片核對。三題可以各自展開，答案預設不會顯示。",
        items: [
          {
            id: "add-flush-commit",
            question: "session.add()、flush() 與 commit() 各自改變了什麼？",
            summary: "add() 只讓 Session 追蹤物件；flush() 在目前交易送出 DML；commit() 先完成必要 flush，再永久提交交易。",
            paragraphs: [
              "剛建立的 ORM instance 是 transient；session.add() 讓它成為 pending，加入 Unit of Work，但通常還沒有 INSERT。flush() 依物件依賴關係送出 INSERT、UPDATE、DELETE，並可取得資料庫產生的 primary key。",
              "flush 後交易仍然開著，所以 rollback 可以取消剛才送出的 DML。commit() 才結束並永久保存交易；它無論 autoflush 設定如何，都會先完成必要的 flush。預設 commit 後已載入的物件屬性會被標成 expired。",
            ],
            code: {
              language: "python",
              label: "三個不同時點",
              code: String.raw`user = User(name="Alice")  # transient，沒有 SQL
session.add(user)          # pending，沒有 SQL
session.flush()            # INSERT；user.id 可用，仍可 rollback
session.commit()           # COMMIT；資料永久化`,
            },
            reference: {
              label: "Data Manipulation with the ORM",
              href: "https://docs.sqlalchemy.org/en/20/tutorial/orm_data_manipulation.html",
            },
          },
          {
            id: "select-triggers-autoflush",
            question: "為什麼執行 SELECT 前，可能先出現 INSERT 或 UPDATE？",
            summary: "Session 會在許多 ORM 查詢前 autoflush，先讓資料庫交易與記憶體中的 pending／dirty 狀態同步。",
            paragraphs: [
              "假設你先修改 user.name，接著查詢相同條件。若直接 SELECT 而未同步變更，資料庫可能回傳與目前 Session 所知狀態矛盾的結果。因此 Session 在 execute()、scalars()、lazy load 等入口前，通常會先 autoflush。",
              "autoflush 只執行 Unit of Work 的 DML，不會 commit；所有語句仍在同一個交易裡。可以用 session.no_autoflush 暫時延後，但交易邊界方法在需要時仍會 flush，因此不應把關閉 autoflush 當成不寫入的保證。",
            ],
            code: {
              language: "python",
              label: "UPDATE 先於 SELECT",
              code: String.raw`user.name = "Alicia"              # dirty，沒有 SQL
users = session.scalars(select(User)).all()

# autoflush: UPDATE user_account ...
# execute:   SELECT user_account ...`,
            },
            reference: {
              label: "Session Basics — Flushing",
              href: "https://docs.sqlalchemy.org/en/20/orm/session_basics.html#flushing",
            },
          },
          {
            id: "attribute-read-may-query",
            question: "讀取 ORM 屬性為何可能 SELECT？expire() 與 refresh() 又有何差異？",
            summary: "未載入的 relationship 與 expired attribute 會按需載入；expire() 延遲查詢，refresh() 則立即重新讀取。",
            paragraphs: [
              "relationship 預設常採 lazy loading。第一次讀取尚未載入的 user.addresses 時，Session 需要另外 SELECT 關聯列。另一方面，commit 預設會 expire instance；之後讀取 user.name，可能啟動新交易並 SELECT 最新資料。",
              "session.expire(user, [\"name\"]) 只先把 name 標成過期，直到讀取時才 SELECT；session.refresh(user, [\"name\"]) 則立即 SELECT。兩者都更新 identity map 中的同一個 instance，而不是建立新物件。要一次處理多個物件，可選擇 expire_all() 或帶 populate_existing=True 的查詢。",
              "Session.get(User, id) 若找到未過期的 instance，能直接回傳同一個 Python 物件；若不存在或已過期，仍需查資料庫。expire()／refresh() 也會捨棄被重新載入屬性尚未 flush 的修改，而且查詢結果仍受目前交易 snapshot 限制。",
            ],
            code: {
              language: "python",
              label: "延遲與立即重新載入",
              code: String.raw`session.expire(user, ["name"])  # 目前沒有 SQL
print(user.name)                       # 現在才 SELECT

session.refresh(user, ["name"])       # 立即 SELECT

same_user = session.get(User, user.id)
assert same_user is user               # identity 不變`,
            },
            reference: {
              label: "Refreshing / Expiring",
              href: "https://docs.sqlalchemy.org/en/20/orm/session_state_management.html#refreshing-expiring",
            },
          },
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
      {
        label: "Refreshing / Expiring",
        href: "https://docs.sqlalchemy.org/en/20/orm/session_state_management.html#refreshing-expiring",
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
    id: 6,
    slug: "declarative-mapping",
    shortTitle: "Model 與首次建表",
    title: "從 Database Model 建立第一版 Schema",
    subtitle:
      "同一份 Declarative class，一邊讓程式操作 Python 物件，一邊讓 SQLAlchemy 看懂資料表結構；只有 create_all() 或 migration 才會真正改變資料庫。",
    objectives: [
      "看懂 Declarative class 的 Python 物件與資料表結構兩種視角",
      "把 Mapped、mapped_column 與傳統 SQL 欄位定義互相對照",
      "建立 nullable、unique、primary key、foreign key 與 relationship",
      "分清楚 Model、MetaData、create_all 與 migration",
    ],
    blocks: [
      {
        type: "flow",
        title: "先說清楚：兩個視角是哪兩個？",
        intro:
          "同一個 User class 是 Python 物件與 SQL 資料表之間的對照表。下面第 2、3 格才是「兩個視角」；第 4 格則是之後才發生的建表動作。",
        steps: [
          {
            title: "共同定義：Declarative class",
            detail:
              "先在 Python 記憶體中寫一份對照：User 對應 user_account，User.name 對應 name 欄位。此時資料庫還沒有被修改。",
            code: "class User(Base): __tablename__ = 'user_account'",
            tone: "neutral",
          },
          {
            title: "視角一：Python 物件",
            detail:
              "應用程式把 User 當一般類別使用：建立物件、讀寫屬性，也可以加入方法。這一側在意的是「程式如何操作一位使用者」。",
            code: "user = User(name='Amy'); user.name",
            tone: "orm",
          },
          {
            title: "視角二：資料表結構",
            detail:
              "SQLAlchemy 把同一份 class 讀成建表藍圖：表名、欄位型別、NULL、主鍵、唯一與外鍵規則。這一側在意的是「資料庫要存成什麼結構」。",
            code: "User.__table__.c.name",
            tone: "core",
          },
          {
            title: "真正執行：Database DDL",
            detail:
              "前兩個視角只是同一份定義的兩種讀法。直到呼叫 create_all() 或執行 migration，SQLAlchemy 才把建表藍圖翻成 CREATE TABLE 送給資料庫。",
            code: "Base.metadata.create_all(engine)",
            tone: "commit",
          },
        ],
      },
      {
        type: "concept",
        title: "Mapped[T] 不只是給型別檢查器",
        paragraphs: [
          "先從傳統 SQL 想：定義 name 欄位時，資料庫至少要知道它是 VARCHAR、最多多長、能不能是 NULL。Declarative mapping 只是把這些資訊改寫在 Python class 的屬性旁邊。",
          "以 name: Mapped[str] = mapped_column(String(50)) 為例，左邊的 Mapped[str] 同時告訴型別檢查器「user.name 應是字串」，也告訴 SQLAlchemy「name 是要交給 ORM 管理的欄位屬性」。右邊的 mapped_column(String(50)) 再補上資料庫專用細節，例如 VARCHAR 長度、primary key、ForeignKey 或 unique。",
          "Mapped 不會出現在資料庫的 SQL 裡，也不是執行時的資料驗證器。它是 SQLAlchemy 在 Python 端建立 Column metadata 的輸入；之後 create_all() 或 migration 才會把結果翻成 name VARCHAR(50) NOT NULL。",
        ],
        bullets: [
          "Mapped[str]：型別檢查器預期 Python 值是 str；沒有另寫 nullable 時，欄位通常推導成 NOT NULL。",
          "Mapped[str | None]：Python 值可以是 str 或 None；沒有另寫 nullable 時，欄位通常允許 NULL。",
          "Mapped[int] = mapped_column(primary_key=True)：Python 屬性是 int，資料庫欄位則是 PRIMARY KEY，因此也是 NOT NULL。",
          "明確寫 nullable=True／False 會決定資料庫規則；實務上應讓它和 Mapped 的 None 註記保持一致，免得程式與 schema 各說各話。",
        ],
        highlightTerms: [
          "name: Mapped[str] = mapped_column(String(50))",
          "Mapped[int] = mapped_column(primary_key=True)",
          "mapped_column(String(50))",
          "Mapped[str | None]",
          "Mapped[str]",
        ],
        image: {
          src: "/course/ch06-mapped-vs-sql.avif",
          alt: "name 欄位在 SQLAlchemy 中以 Mapped 與 mapped_column 定義，再建立成傳統 SQL 欄位的對照圖",
          caption:
            "上方是 Python／SQLAlchemy 寫法，下方是資料庫最後理解的傳統 SQL；Mapped 本身不會出現在 SQL 裡。",
          width: 1024,
          height: 1536,
        },
      },
      {
        type: "code",
        title: "實際程式碼：切換兩種寫法逐項對照",
        intro:
          "右上方圖片先建立整體關係；這裡再用可複製的完整程式碼，對照 id、name 與 fullname 三個欄位。",
        initialTab: "python",
        tabs: [
          {
            id: "python",
            label: "Declarative",
            language: "python",
            code: String.raw`class User(Base):
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(
        String(50),
        unique=True,
    )
    fullname: Mapped[str | None] = mapped_column(
        String(100)
    )`,
            caption:
              "name 不接受 NULL；fullname 的型別包含 None，因此在未覆寫 nullable 時會成為可為 NULL 的欄位。",
          },
          {
            id: "sql",
            label: "傳統 SQL",
            language: "sql",
            code: String.raw`CREATE TABLE user_account (
    id INTEGER NOT NULL,
    name VARCHAR(50) NOT NULL,
    fullname VARCHAR(100),

    CONSTRAINT pk_user_account PRIMARY KEY (id),
    CONSTRAINT uq_user_account_name UNIQUE (name)
);`,
            caption:
              "資料庫只看得到欄位與 constraints；它不認識 Python 的 Mapped。",
          },
        ],
      },
      {
        type: "concept",
        title: "替 constraints 建立可預測的名字",
        paragraphs: [
          "constraint 可以先白話理解成「由資料庫把關的規則」：PRIMARY KEY 不可重複、UNIQUE 不可重複、FOREIGN KEY 必須指向存在的資料。即使程式完全不用 ORM，資料庫仍會執行這些規則。",
          "在傳統 SQL 裡，CONSTRAINT uq_user_account_name UNIQUE (name) 的 uq_user_account_name 就是這條規則的名字。名字不會改變 UNIQUE 的效果；它像規則的標籤或把手，讓錯誤訊息可以指出是哪條規則，也讓 migration 能明確地 DROP CONSTRAINT uq_user_account_name。",
          "如果不命名，資料庫可能自動產生 SYS_C008472、user_email_key 等不同格式的名字。MetaData.naming_convention 則按照固定公式命名，讓本機、測試與正式環境得到相同結果，也讓 Alembic migration 比較容易閱讀與回復。",
          "要特別分清楚：naming_convention 只決定「已存在的 index 或 constraint 要叫什麼名字」，不會憑空新增主鍵、唯一、檢查或外鍵規則。仍然要在 mapped_column()、ForeignKey()、UniqueConstraint() 等地方宣告規則。",
        ],
        bullets: [
          "pk_user_account：pk 表示 primary key；後面是資料表 user_account。",
          "uq_user_account_name：uq 表示 unique；後面是資料表與欄位名稱。",
          "fk_address_user_id_user_account：fk 表示 foreign key；address.user_id 指向 user_account。",
          "命名規則應在第一個 migration 前確定，避免日後只為改名產生大量 schema 差異。",
        ],
        highlightTerms: [
          "pk_user_account",
          "uq_user_account_name",
          "fk_address_user_id_user_account",
        ],
      },
      {
        type: "code",
        title: "逐行拆解：naming_convention 在命名什麼（選項）？",
        intro:
          "naming_convention 是選用設定；不設定也能建立資料表，只是 constraint 或 index 的名稱可能由資料庫自動產生。字典左邊的 ix、uq、ck、fk、pk 代表要命名的物件類型；右邊是名稱模板。SQLAlchemy 遇到對應的 index 或 constraint 時，才會把模板中的資料表名、欄位名代入。",
        initialTab: "convention",
        tabs: [
          {
            id: "convention",
            label: "命名規則",
            language: "python",
            code: String.raw`class Base(DeclarativeBase):
    metadata = MetaData(
        naming_convention={
            "ix": "ix_%(column_0_label)s",
            "uq": "uq_%(table_name)s_%(column_0_name)s",
            "ck": "ck_%(table_name)s_%(constraint_name)s",
            "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
            "pk": "pk_%(table_name)s",
        }
    )`,
            caption:
              "把這份 MetaData 指定給 Base 後，所有繼承 Base 的 models 都共用同一套命名規則。",
          },
          {
            id: "result",
            label: "套用結果",
            language: "text",
            code: String.raw`規則類型  用途                         可能產生的名稱
ix        Index（索引）              ix_user_account_name
uq        UniqueConstraint（唯一）   uq_user_account_name
ck        CheckConstraint（檢查）    ck_user_account_age_positive
fk        ForeignKeyConstraint（外鍵） fk_address_user_id_user_account
pk        PrimaryKeyConstraint（主鍵） pk_user_account`,
            caption:
              "前綴只是方便閱讀的慣例；真正的資料庫效果仍由 Index、UNIQUE、CHECK、FOREIGN KEY 與 PRIMARY KEY 本身決定。",
          },
        ],
      },
      {
        type: "concept",
        title: "模板中的 %(...)s 要怎麼讀？",
        paragraphs: [
          "%(table_name)s 這種寫法是命名模板的代換符號，不是 SQL 語法。建立 metadata 中的 constraint 時，SQLAlchemy 會把括號內的 token 換成當下的資料表或欄位資訊。",
          "column_0 中的 0 表示「這個 constraint 涉及的第一個欄位」。例如 UniqueConstraint(\"first_name\", \"last_name\") 有兩個欄位，而目前這份 uq 模板只使用 column_0_name，因此名稱會以 first_name 組成。",
        ],
        bullets: [
          "%(table_name)s：目前的資料表名稱，例如 user_account。",
          "%(column_0_name)s：constraint 中第一個欄位的名稱，例如 name 或 user_id。",
          "%(column_0_label)s：第一個欄位的 SQL label；一般單表欄位可先把它理解成用來識別該欄位的名稱。",
          "%(referred_table_name)s：外鍵所指向的資料表名稱，例如 user_account。",
          "%(constraint_name)s：建立 constraint 時手動給它的原始名稱。",
        ],
      },
      {
        type: "callout",
        title: "ck 規則需要先提供 constraint_name",
        body: "目前的 ck 模板使用 %(constraint_name)s，因此 CheckConstraint 通常要先寫成 CheckConstraint(\"age >= 0\", name=\"age_positive\")；套用模板後，完整名稱才會成為 ck_user_account_age_positive。若沒有使用 CheckConstraint，這條 ck 規則就不會產生任何東西。",
        tone: "info",
        highlightTerms: ["ck_user_account_age_positive"],
        showInToc: false,
      },
      {
        type: "concept",
        title: "relationship() 是 Python 物件之間的導覽",
        paragraphs: [
          "ForeignKey 與 relationship() 處理的是不同層次。Address.user_id 上的 ForeignKey(\"user_account.id\") 會真的成為資料庫外鍵；relationship() 則建立 ORM 物件屬性，讓 Python 可以用 user.addresses 找到多個 Address，也可以用 address.user 回到所屬的 User。",
          "因此 relationship() 本身不會建立 user_id 欄位或 FOREIGN KEY，也不會出現在 CREATE TABLE 裡。資料庫用 user_id 保存關聯；ORM 再根據 ForeignKey 與 relationship() 的設定，把它呈現成方便操作的 Python 物件。",
          "Mapped[List[\"Address\"]] 表示 User.addresses 是多個 Address 組成的 collection；Mapped[User] 表示 Address.user 是單一 User。Address 加上引號，是因為宣告 User 時 Address class 還寫在後面。",
        ],
        bullets: [
          "User.addresses 的 back_populates=\"user\"：指向另一個 class 上的 Address.user 屬性。",
          "Address.user 的 back_populates=\"addresses\"：指回 User.addresses 屬性。",
          "back_populates 裡填的是對方的 Python 屬性名稱，不是資料表名稱，也不是外鍵欄位名稱。",
          "兩邊互相配對後，user.addresses.append(address) 會同步 address.user；反過來指定 address.user = user，也會維護對應的 collection。",
        ],
        highlightTerms: ["Mapped[List[\"Address\"]]", "Mapped[User]"],
        image: {
          src: "/course/ch06-relationship-back-populates.avif",
          alt: "ForeignKey 在資料庫層連接 address.user_id 與 user_account.id，relationship 與 back_populates 在 ORM 物件層配對 User.addresses 和 Address.user 的示意圖",
          caption:
            "橘色表示資料庫外鍵；藍色表示 ORM 物件屬性；紫色雙向箭頭表示 back_populates 配對兩側屬性並同步物件狀態。",
          width: 1536,
          height: 1024,
        },
      },
      {
        type: "code",
        title: "逐行拆解：relationship 與 back_populates",
        intro:
          "這是一個一對多關係：一位 User 可以有多個 Address，而每個 Address 屬於一位 User。先看 mapping 兩側如何互相指向，再看 instance 實際怎麼操作。",
        initialTab: "mapping",
        tabs: [
          {
            id: "mapping",
            label: "兩側 Mapping",
            language: "python",
            code: String.raw`class User(Base):
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(primary_key=True)

    # 一位 User 對應多個 Address。
    # "user" 指向下面的 Address.user。
    addresses: Mapped[List["Address"]] = relationship(
        back_populates="user"
    )


class Address(Base):
    __tablename__ = "address"

    id: Mapped[int] = mapped_column(primary_key=True)

    # 真正存進資料庫、建立 FOREIGN KEY 的欄位。
    user_id: Mapped[int] = mapped_column(
        ForeignKey("user_account.id")
    )

    # 一個 Address 對應一位 User。
    # "addresses" 指回上面的 User.addresses。
    user: Mapped[User] = relationship(
        back_populates="addresses"
    )`,
            caption:
              "兩個 back_populates 的字串交叉指向對方的 relationship 屬性：addresses → user，user → addresses。",
          },
          {
            id: "objects",
            label: "物件操作",
            language: "python",
            code: String.raw`user = User(name="sandy")
address = Address(email_address="sandy@example.com")

user.addresses.append(address)

assert address.user is user

session.add(user)
session.flush()

# flush 後 ORM 會用這段關係設定 address.user_id。
assert address.user_id == user.id`,
            caption:
              "back_populates 讓兩側 Python 屬性保持一致；flush 時仍然是 user_account.id 與 address.user_id 這組主鍵／外鍵寫進資料庫。",
          },
        ],
      },
      {
        type: "code",
        title: "完整例子：先讀熟悉的 SQL，再看 ORM 寫法",
        intro:
          "SQL DDL 是資料庫最後看到的結果；Declarative ORM 是同一份結構在 Python 裡的寫法。切換頁籤逐項對照 id、name、user_id、relationship 與三個 CONSTRAINT 名稱。",
        initialTab: "sql",
        tabs: [
          {
            id: "sql",
            label: "SQL DDL",
            language: "sql",
            code: String.raw`CREATE TABLE user_account (
    id INTEGER NOT NULL,
    name VARCHAR NOT NULL,
    fullname VARCHAR,
    CONSTRAINT pk_user_account PRIMARY KEY (id),
    CONSTRAINT uq_user_account_name UNIQUE (name)
);

CREATE TABLE address (
    id INTEGER NOT NULL,
    email_address VARCHAR NOT NULL,
    user_id INTEGER NOT NULL,
    CONSTRAINT pk_address PRIMARY KEY (id),
    CONSTRAINT uq_address_email_address UNIQUE (email_address),
    CONSTRAINT fk_address_user_id_user_account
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
            code: chapter06Python,
            caption: "完整範例也用 inspect(engine) 驗證 nullable、unique 與 foreign key 名稱；relationship 的註解則標示兩側如何配對。",
          },
        ],
      },
      {
        type: "callout",
        title: "定義 class 不會建立資料表",
        body: "class User(Base) 只建立 mapping 與 metadata。真正執行 DDL 的時點是 Base.metadata.create_all(engine)，它會先檢查資料表是否存在，再依外鍵順序送出 CREATE TABLE。",
        tone: "info",
        showInToc: false,
      },
      {
        type: "concept",
        title: "create_all 不是 migration 工具",
        paragraphs: [
          "create_all() 會檢查哪些資料表尚不存在並建立它們，適合教學、測試與全新 schema；它不會把既有欄位安全地改名、改型別或搬移資料。正式 schema 演進交給下一章的 Alembic migration。",
          "production 流程也不應用 drop_all() 加 create_all() 假裝升級，因為那會直接刪除現有資料。Model 是目標結構，migration 才是從舊版本走到新版本的可審查步驟。",
        ],
      },
      {
        type: "review-questions",
        title: "本章完成後，你應該能回答",
        intro: "先在心裡回答，再展開卡片核對。三題可以各自展開，答案預設不會顯示。",
        items: [
          {
            id: "mapping-vs-ddl",
            question: "定義 Declarative class 與真的建立資料表，分別發生在什麼時候？",
            summary: "class 宣告只建立 ORM mapping 與 MetaData；create_all(engine) 或 migration 才會對資料庫執行 DDL。",
            paragraphs: [
              "class User(Base) 完成後，Python 已有可建立 instance 的 User 類別，SQLAlchemy 也能從 User.__table__ 讀到欄位、型別與 constraints。這些都是程式記憶體中的 mapping 與 metadata definition，不需要資料庫連線。",
              "Base.metadata.create_all(engine) 才會連到資料庫，檢查表是否存在，再按 ForeignKey dependency order 發出必要的 CREATE TABLE。它適合建立全新 schema，但不會把既有表安全地修改成新 mapping；production schema 演進通常使用 migration。",
            ],
            code: {
              language: "python",
              label: "Definition 與 execution",
              code: String.raw`class User(Base):
    __tablename__ = "user_account"
    id: Mapped[int] = mapped_column(primary_key=True)
# 到這裡只有 mapping / MetaData，沒有 DDL

Base.metadata.create_all(engine)
# 現在才檢查並視需要執行 CREATE TABLE`,
            },
            reference: {
              label: "Working with Database Metadata",
              href: "https://docs.sqlalchemy.org/en/20/tutorial/metadata.html",
            },
          },
          {
            id: "mapped-type-nullability",
            question: "Mapped[T] 與 mapped_column() 如何一起描述 Python 型別和資料庫規則？",
            summary: "Mapped[T] 表示 ORM 屬性與 Python 型別；mapped_column() 補上 primary key、ForeignKey、nullable 等欄位設定。",
            paragraphs: [
              "SQLAlchemy 2.0 的 annotated declarative mapping 會讀取 Mapped[int]、Mapped[str] 等註記，辨識這是受 ORM 管理的屬性，也能在適用時推導欄位型別。這份註記同時讓型別檢查器知道 instance 上的值型別。",
              "資料庫約束仍由 mapped_column() 清楚表達。Mapped[str | None] 通常推導為 nullable，而 Mapped[str] 通常推導為 NOT NULL；也可以明確傳入 nullable 覆寫。primary_key=True、ForeignKey(...) 與 unique 等規則也應寫在欄位設定中。",
            ],
            code: {
              language: "python",
              label: "Typed columns",
              code: String.raw`class User(Base):
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]                    # 通常 NOT NULL
    fullname: Mapped[str | None]         # 通常允許 NULL

class Address(Base):
    user_id: Mapped[int] = mapped_column(
        ForeignKey("user_account.id")
    )`,
            },
            reference: {
              label: "ORM Annotated Declarative — mapped_column()",
              href: "https://docs.sqlalchemy.org/en/20/orm/declarative_tables.html#orm-annotated-declarative-automated-mapping-with-type-annotations",
            },
          },
          {
            id: "foreign-key-vs-relationship",
            question: "ForeignKey 與 relationship() 為什麼不能互相取代？",
            summary: "ForeignKey 是資料庫欄位約束與 JOIN 依據；relationship() 是 ORM 的物件導覽、同步與載入設定。",
            paragraphs: [
              "Address.user_id 上的 ForeignKey('user_account.id') 存在於 schema，要求 child key 指向 parent key，並讓 SQLAlchemy 可從 metadata 推導 table 之間的 JOIN condition。即使完全不用 ORM，這個資料庫規則仍然有意義。",
              "User.addresses 與 Address.user 則由 relationship() 建立 Python 物件間的導覽。它管理 back_populates、loader strategy 與 cascade 等 ORM 行為，但本身不會在 address 表中建立 user_id 欄位或 Foreign Key constraint。實務上一對多 mapping 通常兩者都需要。",
            ],
            code: {
              language: "python",
              label: "Schema 與物件關係",
              code: String.raw`class Address(Base):
    user_id: Mapped[int] = mapped_column(
        ForeignKey("user_account.id")  # database schema
    )
    user: Mapped["User"] = relationship(
        back_populates="addresses"     # ORM object behavior
    )`,
            },
            reference: {
              label: "Basic Relationship Patterns",
              href: "https://docs.sqlalchemy.org/en/20/orm/basic_relationships.html",
            },
          },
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
    id: 7,
    slug: "alembic-migrations",
    shortTitle: "Alembic Migration",
    title: "讓 Schema 變更可以審查、升級，也可以回復",
    subtitle:
      "Model 描述目前想要的結構；Alembic revision 記錄資料庫如何從一個版本走到下一個版本。",
    objectives: [
      "從空專案初始化 Alembic，並產生第一版 revision",
      "建立連結 Base.metadata 的 Alembic environment",
      "產生並審查 upgrade 與 downgrade",
      "用 current、history、check 與 inspector 驗證 schema",
    ],
    blocks: [
      {
        type: "concept",
        title: "第一版 migration 從哪裡來？",
        paragraphs: [
          "alembic init migrations 只在專案第一次導入 Alembic 時執行，用來建立 alembic.ini、env.py 與 versions 目錄。接著在 env.py 把 target_metadata 指向 Base.metadata，Alembic 才知道 Model 所描述的目標 schema。",
          "第一版也使用 revision --autogenerate 產生：Alembic 將空資料庫與當時的 Model 比較，寫出第一個 revision 檔。這個指令只產生檔案，不會修改資料庫；人工審查 upgrade() 與 downgrade() 後，仍要執行 upgrade head 才會真正建表。",
          "Alembic 預設會產生類似 a1b2c3d4e5f6 的 revision ID。教材為了讓版本順序容易閱讀，才把兩個示範檔整理成 0001 與 0002；實務上不必手動改成流水號。",
        ],
        bullets: [
          "init：建立 migration 環境，通常整個專案只做一次。",
          "revision --autogenerate：比較目前資料庫與 target_metadata，產生候選版本檔。",
          "upgrade head：執行已審查的 upgrade()，並更新 alembic_version。",
        ],
      },
      {
        type: "code",
        title: "從零產生第一版 User migration",
        intro:
          "以下假設資料庫是空的，而且第一版 Model 暫時只有 User。完成並套用第一版後，再加入 Address 產生下一版。",
        initialTab: "init",
        tabs: [
          {
            id: "init",
            label: "1. 初始化",
            language: "bash",
            code: String.raw`# 安裝 Alembic；已經加入專案依賴時不必重複執行
python -m pip install alembic

# 只在專案第一次導入 Alembic 時執行
# 這會建立 alembic.ini、migrations/env.py 與 migrations/versions/
alembic init migrations`,
            caption: "已經有 alembic.ini 與 migrations/ 的專案，不要再次執行 init。",
          },
          {
            id: "first-model",
            label: "2. 第一版 Model",
            language: "python",
            code: String.raw`# app/models.py
from sqlalchemy import String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


# 第一版先只定義 User；Address 會留到第二版再加入。
class User(Base):
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(50), unique=True)


# 此處不要先呼叫 Base.metadata.create_all()。
# 第一版要讓 Alembic 比較「空資料庫」與 Base.metadata 後產生。`,
            caption: "產生第一版時，Model 應只包含第一版預計建立的 schema。",
          },
          {
            id: "target-metadata",
            label: "3. 連接 metadata",
            language: "python",
            code: String.raw`# migrations/env.py
# 把 app.models 換成專案真正存放 Base 的 import path。
from app.models import Base

# 預設範本原本是 target_metadata = None；
# 改成 Base.metadata 後，--autogenerate 才能讀到 Model。
target_metadata = Base.metadata

# env.py 其餘由 alembic init 產生的連線程式保留。
# run_migrations_online() 內的 context.configure() 會使用：
context.configure(
    connection=connection,
    target_metadata=target_metadata,
    compare_type=True,  # 欄位型別改變時也產生候選差異
)`,
            caption: "alembic.ini 的 sqlalchemy.url 也必須指向要比較與升級的資料庫。",
          },
          {
            id: "generate-first",
            label: "4. 產生並套用",
            language: "bash",
            code: String.raw`# 先確認 alembic.ini 的 sqlalchemy.url 指向「空資料庫」
# -m 只是方便人閱讀的版本說明，不是 revision ID
alembic revision --autogenerate -m "create user account"

# 上一步只在 migrations/versions/ 產生 Python 檔，尚未建表
# 打開新檔，人工檢查 upgrade() 與 downgrade() 後再繼續
alembic upgrade head

# 確認資料庫已記錄目前的第一版 revision
alembic current
alembic history`,
            caption: "若 autogenerate 顯示沒有差異，先檢查 target_metadata、資料庫 URL，以及是否曾用 create_all() 建過表。",
          },
          {
            id: "generated-first",
            label: "5. 產生結果",
            language: "python",
            code: String.raw`# migrations/versions/a1b2c3d4e5f6_create_user_account.py
from alembic import op
import sqlalchemy as sa


# 真實 revision ID 由 Alembic 產生，每次執行都可能不同。
revision = "a1b2c3d4e5f6"

# None 代表這是 revision chain 的第一版，前面沒有舊版本。
down_revision = None

# 這個線性 migration 範例沒有分支或額外相依版本。
branch_labels = None
depends_on = None


def upgrade() -> None:
    # upgrade head 時建立第一版的 user_account。
    op.create_table(
        "user_account",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=50), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("name"),
    )


def downgrade() -> None:
    # downgrade base 時撤銷第一版建立的資料表。
    op.drop_table("user_account")`,
            caption: "Autogenerate 的實際輸出會依資料庫 dialect、Model 與 naming convention 略有不同。",
          },
        ],
      },
      {
        type: "callout",
        title: "教材範例已經初始化完成",
        body: "course_examples/migration_demo/ 已包含 alembic.ini、env.py、0001 與 0002，因此可以直接練習 upgrade／downgrade，不需要再執行 alembic init。若現在拿已包含 User 與 Address 的最終 models.py 對空資料庫執行 autogenerate，第一版會一次產生兩張表；要重現教材的兩版歷程，必須先只保留 User 產生並套用第一版，再加入 Address 產生第二版。",
        tone: "info",
      },
      {
        type: "flow",
        title: "從第一版繼續產生下一版",
        steps: [
          {
            title: "修改 Model",
            detail: "先把 Address 與 ForeignKey 加到目標 MetaData。",
            code: "class Address(Base):",
            tone: "orm",
          },
          {
            title: "產生候選 revision",
            detail: "Alembic 比較 target_metadata 與目前資料庫，但輸出仍需人工審查。",
            code: 'alembic revision --autogenerate -m "add address"',
            tone: "core",
          },
          {
            title: "審查雙向步驟",
            detail: "確認 upgrade 建立正確結構，downgrade 能回到上一個可用版本。",
            tone: "neutral",
          },
          {
            title: "套用並驗證",
            detail: "upgrade head 後查 current、schema 與實際資料，再把 revision 一起進版控。",
            code: "alembic upgrade head",
            tone: "commit",
          },
        ],
      },
      {
        type: "concept",
        title: "env.py 是 Model 與 migration 的橋",
        paragraphs: [
          "Alembic 的 env.py 會建立資料庫連線，並把 Base.metadata 設成 target_metadata。使用 --autogenerate 時，Alembic 反查目前 schema，再與這份 MetaData 比較，產生候選 upgrade／downgrade operations。",
          "正式執行的是已進版控的 revision 檔，不是應用程式啟動時臨時呼叫 create_all()。因此每個環境都能從相同 revision chain 得到可追蹤的 schema 版本。",
        ],
        bullets: [
          "alembic current：目前資料庫 revision。",
          "alembic history：revision chain 與先後關係。",
          "alembic upgrade head：升到最新版本。",
          "alembic downgrade -1：退回一個版本。",
          "alembic check：檢查 Model 是否還有未產生的 schema 差異。",
        ],
      },
      {
        type: "code",
        title: "從第一版 User 升級到 User／Address",
        initialTab: "commands",
        tabs: [
          {
            id: "commands",
            label: "操作指令",
            language: "bash",
            code: String.raw`alembic current
alembic history

# 修改 models.py 後產生候選檔
alembic revision --autogenerate -m "add address"

# 先人工審查 revision，再套用
alembic upgrade head
alembic check

# 驗證回復路徑
alembic downgrade -1
alembic upgrade head`,
            caption: "Migration revision 與 Model 變更必須在同一次程式碼審查中進版控。",
          },
          {
            id: "revision",
            label: "第二個 revision",
            language: "python",
            code: String.raw`# 這兩個值把本檔接到 Alembic 的 revision chain：
# 0002 的上一版是 0001。
revision = "0002"
down_revision = "0001"

# upgrade() 與 downgrade() 是 Alembic 規定的標準函式名稱，不是任意命名。
# 執行 alembic upgrade 時，Alembic 會自動呼叫 upgrade()。
def upgrade() -> None:
    # 從 0001 升到 0002：建立 Address 資料表及其外鍵。
    op.create_table(
        "address",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("email_address", sa.String(200), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(
            ["user_id"], ["user_account.id"],
            name=op.f("fk_address_user_id_user_account"),
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_address")),
    )

# 執行 alembic downgrade 時，Alembic 會自動呼叫 downgrade()。
def downgrade() -> None:
    # 從 0002 退回 0001：撤銷 upgrade() 建立的 Address 資料表。
    op.drop_table("address")`,
            caption: "upgrade 與 downgrade 都是明確、可審查的 schema 操作。",
          },
          {
            id: "runner",
            label: "完整驗證程式",
            language: "python",
            code: chapter07Python,
            caption: "範例使用暫存 SQLite 檔升級、降級、再升級，不會在專案留下資料庫檔。",
          },
        ],
      },
      {
        type: "callout",
        title: "autogenerate 不是 autopilot",
        body: "Autogenerate 會產生候選差異，但無法可靠判斷欄位或資料表是改名還是刪除後重建，也不知道資料應如何搬移。每個 revision 都必須人工審查，必要時補上 data migration。",
        tone: "warning",
      },
      {
        type: "matrix",
        title: "create_all 與 Alembic 的責任邊界",
        rows: [
          {
            action: "Base.metadata.create_all()",
            sql: "建立缺少的資料表",
            transaction: "首次建置",
            note: "適合教學、測試與全新資料庫；不修改既有欄位",
            status: "sent",
          },
          {
            action: "revision --autogenerate",
            sql: "反查並比較 schema",
            transaction: "不套用變更",
            note: "只產生候選 Python migration，必須人工審查",
            status: "maybe",
          },
          {
            action: "upgrade head",
            sql: "依 revision 執行 DDL",
            transaction: "更新版本",
            note: "套用已進版控且通過審查的變更",
            status: "committed",
          },
          {
            action: "downgrade -1",
            sql: "執行 downgrade DDL",
            transaction: "回到上一版",
            note: "先在測試資料庫驗證；有資料損失風險時需特別設計",
            status: "sent",
          },
        ],
      },
      {
        type: "review-questions",
        title: "本章完成後，你應該能回答",
        intro: "先在心裡回答，再展開卡片核對。三題可以各自展開，答案預設不會顯示。",
        items: [
          {
            id: "create-all-vs-alembic",
            question: "為什麼 production schema 演進不能只靠 create_all()？",
            summary: "create_all 只建立缺少的表；Alembic revision 才記錄既有 schema 如何逐步升級與回復。",
            paragraphs: [
              "create_all() 會檢查 Table 是否存在，但不會安全推導欄位改名、型別變更、constraint 調整或資料搬移。拿 drop_all() 重建更會刪除現有資料。",
              "Alembic 把每次變更寫成帶 revision 與 down_revision 的版本檔。部署環境依相同 chain 升級，團隊也能在程式碼審查中看見 upgrade、downgrade 與資料相容性。",
            ],
            code: {
              language: "bash",
              label: "部署套用已審查 revision",
              code: String.raw`alembic current
alembic upgrade head`,
            },
            reference: {
              label: "Alembic Tutorial",
              href: "https://alembic.sqlalchemy.org/en/latest/tutorial.html",
            },
          },
          {
            id: "target-metadata-autogenerate",
            question: "target_metadata 在 autogenerate 中扮演什麼角色？",
            summary: "它提供 Model 所描述的目標 schema，讓 Alembic 與資料庫目前反查結果比較並產生候選 operations。",
            paragraphs: [
              "env.py 將 Base.metadata 傳給 MigrationContext。當 revision --autogenerate 執行時，Alembic 讀取現有資料庫 schema，再找出相對於目標 MetaData 的 table、column、constraint 等差異。",
              "比較結果只是候選。改名常被判斷成 drop 加 create，資料轉換也無法從型別宣告推導，因此 revision 生成後必須閱讀並修正，不能未審查就 upgrade。",
            ],
            code: {
              language: "python",
              label: "env.py",
              code: String.raw`from app.models import Base

target_metadata = Base.metadata
context.configure(
    connection=connection,
    target_metadata=target_metadata,
    compare_type=True,
)`,
            },
            reference: {
              label: "Auto Generating Migrations",
              href: "https://alembic.sqlalchemy.org/en/latest/autogenerate.html",
            },
          },
          {
            id: "verify-migration-chain",
            question: "如何驗證一個 migration 不只升級成功，也能安全維護？",
            summary: "測試 upgrade、schema 結果、revision 版本、downgrade，再重新 upgrade，並以 check 防止漏掉 Model 差異。",
            paragraphs: [
              "測試應從空資料庫升到第一版，確認只有預期的表；再升到 head 驗證新增表、foreign key 與 alembic_version。接著 downgrade 一版確認舊結構可恢復，最後再升回 head。",
              "有正式資料時還要驗證資料保留與轉換，而不只檢查表名。alembic check 可在 CI 中偵測 Model 已變更但尚未建立 revision 的情況。",
            ],
            code: {
              language: "bash",
              label: "雙向驗證",
              code: String.raw`alembic upgrade head
alembic downgrade -1
alembic upgrade head
alembic check`,
            },
            reference: {
              label: "Running Alembic Check",
              href: "https://alembic.sqlalchemy.org/en/latest/autogenerate.html#running-alembic-check-to-test-for-new-upgrade-operations",
            },
          },
        ],
      },
    ],
    quiz: {
      question: "執行 alembic revision --autogenerate 後，下一步應該做什麼？",
      options: [
        { id: "a", label: "人工審查並修正 upgrade／downgrade" },
        { id: "b", label: "直接刪除舊資料庫" },
        { id: "c", label: "改用 create_all 覆蓋 schema" },
      ],
      correctOption: "a",
      explanation:
        "Autogenerate 只產生候選 migration；改名、資料搬移與複雜 constraint 必須人工確認。",
    },
    references: [
      {
        label: "Alembic Tutorial",
        href: "https://alembic.sqlalchemy.org/en/latest/tutorial.html",
      },
      {
        label: "Auto Generating Migrations",
        href: "https://alembic.sqlalchemy.org/en/latest/autogenerate.html",
      },
    ],
    sqlLog: [
      { kind: "comment", text: "# alembic upgrade 0001" },
      { kind: "sql", text: "CREATE TABLE user_account (...)" },
      { kind: "sql", text: "INSERT INTO alembic_version VALUES ('0001')" },
      { kind: "comment", text: "# alembic upgrade head" },
      { kind: "sql", text: "CREATE TABLE address (... FOREIGN KEY ...)" },
      { kind: "sql", text: "UPDATE alembic_version SET version_num='0002'" },
      { kind: "success", text: "-- current revision: 0002 (head)" },
    ],
  },
  {
    id: 8,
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
            code: chapter08Python,
            caption: "範例會建立資料、執行 JOIN 與 aggregate，並 assert 結果。",
          },
        ],
      },
      {
        type: "concept",
        title: "從結果集合取一個值時，也要表達基數契約",
        paragraphs: [
          "第 3 章已比較 execute() 與 scalars() 的結果形狀。本章更進一步區分「多列第一欄」、「第一列第一欄」與「必須剛好一筆」：API 的選擇應讓資料筆數異常明確失敗，而不是被悄悄忽略。",
        ],
        bullets: [
          "session.execute(select(User.name, User.fullname)) → Result[Row]。",
          "session.scalars(select(User)) → 多列第一欄，得到 ScalarResult[User]。",
          "session.scalar(select(func.count(User.id))) → 第一列第一欄。",
          "result.scalar_one() → 必須剛好一列一欄；零筆或多筆都報錯。",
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
      {
        type: "review-questions",
        title: "本章完成後，你應該能回答",
        intro: "先在心裡回答，再展開卡片核對。三題可以各自展開，答案預設不會顯示。",
        items: [
          {
            id: "statement-clause-composition",
            question: "如何把一段含 JOIN、GROUP BY 與 HAVING 的 SQL 翻成 SQLAlchemy statement？",
            summary: "保持原本 SQL 的結構，依序組合 select()、join()、group_by()、having() 與 order_by()，最後才交給 Session 執行。",
            paragraphs: [
              "SQLAlchemy Expression Language 沒有改變關聯式查詢的思考方式。select() 決定輸出欄位或 entity，join() 決定來源關係，where() 過濾輸入列，group_by() 建立分組，having() 過濾聚合結果，order_by() 決定順序。",
              "這些方法回傳可繼續組合的 statement object；組合階段不會送出 SQL。ForeignKey 或 relationship 可以協助推導常見 JOIN 的 ON clause，但遇到多條可能路徑或特殊條件時，仍應明確指定 join_from() 或 ON expression。",
            ],
            code: {
              language: "python",
              label: "可組合的 aggregate query",
              code: String.raw`statement = (
    select(User.name, func.count(Address.id).label("count"))
    .join(Address)
    .group_by(User.name)
    .having(func.count(Address.id) > 1)
    .order_by(User.name)
)
# 到這裡只有 statement；下一行才執行
rows = session.execute(statement).all()`,
            },
            reference: {
              label: "Using SELECT Statements",
              href: "https://docs.sqlalchemy.org/en/20/tutorial/data_select.html",
            },
          },
          {
            id: "execute-scalars-scalar-one",
            question: "execute()、scalars()、scalar() 與 scalar_one() 應該怎麼選？",
            summary: "需要完整 Row 用 execute()；只取每列第一個元素用 scalars()；只要一個值用 scalar()；必須剛好一筆則用 scalar_one()。",
            paragraphs: [
              "session.execute(select(User.name, User.fullname)) 會保留每列的多個元素，回傳可迭代 Row 的 Result。session.scalars(select(User)) 則只取每列第一個元素，因此直接得到 User instances；對單欄 scalar expression 也適用。",
              "session.scalar(statement) 方便取得結果第一列的第一個元素。若業務規則要求結果必須恰好一筆，scalar_one() 會在零筆或多筆時明確拋出例外，避免把資料異常默默當成正常結果。",
            ],
            code: {
              language: "python",
              label: "依結果形狀選 API",
              code: String.raw`rows = session.execute(
    select(User.name, User.fullname)
).all()

users = session.scalars(select(User)).all()
count = session.scalar(select(func.count(User.id)))
user = session.execute(
    select(User).where(User.id == user_id)
).scalar_one()`,
            },
            reference: {
              label: "Selecting ORM Entities and Attributes",
              href: "https://docs.sqlalchemy.org/en/20/orm/queryguide/select.html",
            },
          },
          {
            id: "unit-of-work-vs-direct-dml",
            question: "什麼時候該修改 ORM objects，什麼時候適合直接執行多筆 DML？",
            summary: "需要物件關係、cascade 與逐筆業務行為時用 Unit of Work；大量且規則單純的集合操作可考慮直接 DML。",
            paragraphs: [
              "建立或修改 ORM instances 時，Session 會追蹤物件狀態，在 flush 階段依 relationship dependency 排序 DML，並處理 cascade。這很適合需要完整物件圖與 Python 層業務規則的流程。",
              "session.execute(insert(User), rows) 或帶 where() 的 update()／delete() 可直接影響多列，避免為每列建立完整 instance，適合大量且規則單純的工作。但它們對 identity map 的同步方式、ORM event 與 cascade 行為不同，使用前要理解該 DML 的 synchronization 語意。",
              "兩種模式都仍在交易中，也都需要清楚的 commit 或 rollback。值應透過 SQL Expression API 或 bound parameters 傳入，不要以字串插值拼接使用者輸入。",
            ],
            code: {
              language: "python",
              label: "兩種寫入模式",
              code: String.raw`# Unit of Work：需要 object graph / cascade
user = User(name="sandy", addresses=[Address(email_address=email)])
session.add(user)

# Direct DML：大量且規則單純
session.execute(
    insert(User),
    [{"name": "spongebob"}, {"name": "patrick"}],
)

session.commit()`,
            },
            reference: {
              label: "ORM-Enabled INSERT, UPDATE, and DELETE",
              href: "https://docs.sqlalchemy.org/en/20/orm/queryguide/dml.html",
            },
          },
        ],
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
    id: 9,
    slug: "mvcc-isolation-and-locks",
    shortTitle: "MVCC、隔離與鎖",
    title: "兩個交易同時工作時，誰看得到什麼？",
    subtitle:
      "MVCC 決定 snapshot 可見性；atomic UPDATE、row lock 與 retry 則保護並行寫入的正確性。",
    objectives: [
      "比較 READ COMMITTED 與 REPEATABLE READ 的 snapshot",
      "重現 lost update 並選擇 atomic update 或 row lock",
      "使用 FOR UPDATE、NOWAIT、SKIP LOCKED 與 retry",
    ],
    blocks: [
      {
        type: "callout",
        title: "本章學習範圍",
        body: "本章不探討資料庫 MVCC 的內部機制，只專注於 SQLAlchemy 的語法與操作方式。",
        tone: "info",
        showInToc: false,
      },
      {
        type: "flow",
        title: "先把並行問題拆成四個問題",
        steps: [
          {
            title: "讀到哪個版本",
            detail: "隔離層級決定同一交易的後續 SELECT 使用新 snapshot 還是固定 snapshot。",
            tone: "core",
          },
          {
            title: "ORM 是否重載",
            detail: "即使資料庫允許看到新版本，Session identity map 也可能保留已載入 instance。",
            code: "session.refresh(account)",
            tone: "orm",
          },
          {
            title: "寫入是否競爭",
            detail: "read-modify-write 可能讓兩個工作根據同一個舊值覆蓋彼此。",
            tone: "neutral",
          },
          {
            title: "失敗如何恢復",
            detail: "NOWAIT、deadlock 或 serialization failure 都要 rollback，再依策略 retry。",
            tone: "commit",
          },
        ],
      },
      {
        type: "concept",
        title: "MVCC 讓 reader 與 writer 不必永遠互相阻塞",
        paragraphs: [
          "PostgreSQL 以多版本並行控制保存資料列版本。READ COMMITTED 的每個 statement 取得新的 snapshot，所以同一交易第二次 SELECT 可能看見別人剛 commit 的值；REPEATABLE READ 則讓整個交易維持第一次查詢建立的 snapshot。",
          "這是資料庫可見性，不等同 ORM instance 是否刷新。Session 已載入某個 primary key 後，identity map 會維持同一個 Python object；需要重新讀取時使用 expire()、refresh() 或 populate_existing，而且資料庫隔離層級仍然是最終上限。",
        ],
      },
      {
        type: "concept",
        title: "Lost update：兩個正確步驟組合成錯誤結果",
        paragraphs: [
          "假設兩個 transaction 都先讀到 balance 100，在 Python 各自計算 100 + 10，再依序 UPDATE balance = 110。兩次交易都成功 commit，資料庫最後卻只有 110；較晚的絕對值寫入覆蓋了先前結果。",
          "若操作只是遞增，最簡單的修正通常是單一 atomic UPDATE：SET balance = balance + 10，讓資料庫在鎖住最新 row version 後計算。只有必須先讀取多個欄位並執行複雜決策時，才考慮 SELECT ... FOR UPDATE 包住讀取與寫入。",
        ],
        bullets: [
          "優先：把條件與計算放進單一 UPDATE，並檢查 rowcount 或 RETURNING。",
          "需要 read-modify-write：在同一短交易中 SELECT ... FOR UPDATE，再更新並立即 commit。",
          "不要在持鎖期間呼叫外部 API、等待使用者輸入或做長時間運算。",
        ],
      },
      {
        type: "code",
        title: "從 lost update 到兩種修正",
        initialTab: "wrong",
        tabs: [
          {
            id: "wrong",
            label: "錯誤 read-modify-write",
            language: "python",
            code: String.raw`current = connection.scalar(
    select(account.c.balance).where(account.c.id == 1)
)
# 兩個 worker 都在這裡讀到 100
connection.execute(
    update(account)
    .where(account.c.id == 1)
    .values(balance=current + 10)
)
# 最後可能只有 110`,
            caption: "交易成功不代表業務結果一定正確。",
          },
          {
            id: "atomic",
            label: "Atomic UPDATE",
            language: "python",
            code: String.raw`result = connection.execute(
    update(account)
    .where(account.c.id == 1)
    .values(balance=account.c.balance + 10)
    .returning(account.c.balance)
)
new_balance = result.scalar_one()`,
            caption: "不需要先把舊值搬到 Python，競爭範圍更短。",
          },
          {
            id: "lock",
            label: "FOR UPDATE",
            language: "python",
            code: String.raw`account_row = session.scalar(
    select(Account)
    .where(Account.id == account_id)
    .with_for_update()
)
account_row.balance += 10
# transaction 結束前，其他 writer 無法取得同一列的衝突鎖`,
            caption: "需要根據目前資料做多步業務判斷時，再使用 pessimistic row lock。",
          },
        ],
      },
      {
        type: "matrix",
        title: "鎖等待策略怎麼選",
        rows: [
          {
            action: "with_for_update()",
            sql: "SELECT ... FOR UPDATE",
            transaction: "等待列鎖",
            note: "保護 read-modify-write；交易必須短",
            status: "sent",
          },
          {
            action: "with_for_update(nowait=True)",
            sql: "FOR UPDATE NOWAIT",
            transaction: "立即成功或失敗",
            note: "適合 UI／API 不應長時間等待，失敗後 rollback 並回應或 retry",
            status: "maybe",
          },
          {
            action: "with_for_update(skip_locked=True)",
            sql: "FOR UPDATE SKIP LOCKED",
            transaction: "略過已鎖列",
            note: "適合多 worker 工作佇列；不適合要求完整結果的查詢",
            status: "sent",
          },
          {
            action: "SERIALIZABLE + retry",
            sql: "可能 serialization failure",
            transaction: "整個交易重跑",
            note: "重試單位必須是完整 use case，而且操作需可安全重試",
            status: "maybe",
          },
        ],
      },
      {
        type: "callout",
        title: "SQLite 不是這一章的 PostgreSQL 替身",
        body: "SQLite 可以示範基本 commit／rollback，但其單 writer、檔案鎖與 WAL snapshot 行為不同，也不提供 PostgreSQL 式 SELECT FOR UPDATE row lock。本章的可執行結論以 PostgreSQL 為準。",
        tone: "warning",
      },
      {
        type: "review-questions",
        title: "本章完成後，你應該能回答",
        intro: "先在心裡回答，再展開卡片核對。三題可以各自展開，答案預設不會顯示。",
        items: [
          {
            id: "read-committed-repeatable-read",
            question: "READ COMMITTED 與 REPEATABLE READ 的第二次 SELECT 有何不同？",
            summary: "READ COMMITTED 每個 statement 取得新 snapshot；REPEATABLE READ 在整個交易維持第一次查詢建立的 snapshot。",
            paragraphs: [
              "在 PostgreSQL READ COMMITTED 中，Transaction B 在兩次 SELECT 之間 commit 後，Transaction A 的第二次 SELECT 可以看見新值。這是 PostgreSQL 的預設隔離層級。",
              "REPEATABLE READ 的 Transaction A 會繼續讀到原 snapshot；只有結束該交易並開始新交易後才看見 B 的版本。ORM identity map 可能再多一層快取，因此測 snapshot 時應先用 Core，或明確刷新 ORM instance。",
            ],
            code: {
              language: "python",
              label: "設定 Engine 隔離層級",
              code: String.raw`repeatable_engine = engine.execution_options(
    isolation_level="REPEATABLE READ"
)`,
            },
            reference: {
              label: "PostgreSQL Transaction Isolation",
              href: "https://www.postgresql.org/docs/current/transaction-iso.html",
            },
          },
          {
            id: "lost-update-fixes",
            question: "Lost update 為什麼會發生，應優先怎麼修正？",
            summary: "多個交易根據同一舊值寫回絕對值會互相覆蓋；能用單一 conditional／atomic UPDATE 時應優先採用。",
            paragraphs: [
              "交易隔離會防止讀到未提交資料，但不會自動理解 Python 中的業務計算。兩個交易都讀 100，再各自 UPDATE 110，最後就可能少掉一次加總。",
              "balance = balance + 10 讓資料庫在同一個 UPDATE 中讀取最新 row version 並計算，通常比先 SELECT 再鎖更簡單。如果判斷跨多欄或多表，才以 FOR UPDATE 鎖住真正需要的列並保持交易短。",
            ],
            code: {
              language: "python",
              label: "Atomic increment",
              code: String.raw`update(Account).where(
    Account.id == account_id
).values(
    balance=Account.balance + amount
)`,
            },
            reference: {
              label: "PostgreSQL Data Consistency Checks",
              href: "https://www.postgresql.org/docs/current/applevel-consistency.html",
            },
          },
          {
            id: "nowait-skip-locked-retry",
            question: "NOWAIT、SKIP LOCKED 與 retry 分別適合什麼情境？",
            summary: "NOWAIT 適合立即失敗；SKIP LOCKED 適合工作佇列；deadlock／serialization failure 則 rollback 後重跑完整交易。",
            paragraphs: [
              "NOWAIT 在無法立刻取得 row lock 時直接報錯，讓 API 決定回應衝突或做有限次 retry。SKIP LOCKED 不等待已被其他 worker 取走的列，適合多 consumer 從 queue 挑工作，但會刻意回傳不完整集合。",
              "Deadlock 與 SERIALIZABLE serialization failure 都表示目前交易不能繼續。程式必須 rollback，並從 use case 開頭重新執行，而不是只重送最後一條 SQL；重試次數也要有上限與退避。",
            ],
            code: {
              language: "python",
              label: "立即偵測鎖競爭",
              code: String.raw`select(Account).where(
    Account.id == account_id
).with_for_update(nowait=True)`,
            },
            reference: {
              label: "PostgreSQL Explicit Locking",
              href: "https://www.postgresql.org/docs/current/explicit-locking.html",
            },
          },
        ],
      },
    ],
    quiz: {
      question: "兩個交易都把讀到的 balance 100 加 10 後寫回，如何最簡單避免最後只剩 110？",
      options: [
        { id: "a", label: "使用 balance = balance + 10 的 atomic UPDATE" },
        { id: "b", label: "在 Python 多讀一次相同物件" },
        { id: "c", label: "把 Session 設成全域共用" },
      ],
      correctOption: "a",
      explanation:
        "單一 atomic UPDATE 讓資料庫基於最新 row version 計算，避免兩個 Python 舊值互相覆蓋。",
    },
    references: [
      {
        label: "PostgreSQL Concurrency Control",
        href: "https://www.postgresql.org/docs/current/mvcc.html",
      },
      {
        label: "SQLAlchemy Transaction Isolation",
        href: "https://docs.sqlalchemy.org/en/20/orm/session_transaction.html#setting-transaction-isolation-levels-dbapi-autocommit",
      },
    ],
    sqlLog: [
      { kind: "transaction", text: "BEGIN ISOLATION LEVEL REPEATABLE READ" },
      { kind: "sql", text: "SELECT balance FROM course_account WHERE id = 1" },
      { kind: "success", text: "-- 100 (snapshot established)" },
      { kind: "comment", text: "# another transaction UPDATEs to 120 and COMMITs" },
      { kind: "sql", text: "SELECT balance FROM course_account WHERE id = 1" },
      { kind: "success", text: "-- still 100 in this snapshot" },
      { kind: "transaction", text: "COMMIT" },
      { kind: "sql", text: "SELECT balance FROM course_account WHERE id = 1 FOR UPDATE NOWAIT" },
      { kind: "success", text: "-- lock acquired or lock_not_available immediately" },
    ],
  },
  {
    id: 10,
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
        intro:
          "這裡的 N 是第一個查詢回傳的 parent 數量。以下假設資料庫中有 3 個 User。",
        steps: [
          {
            title: "第 1 次：載入 3 個 User",
            detail: "第一個 SELECT 只取 user_account，addresses 尚未載入。",
            code: "users = session.scalars(select(User)).all()  # 1 次",
            tone: "core",
          },
          {
            title: "進入 Python 迴圈",
            detail: "第一次存取每個 user.addresses 時，預設 lazy loader 才開始查 Address。",
            tone: "neutral",
          },
          {
            title: "再查 3 次 Address",
            detail: "每個 User 各發出一次 WHERE address.user_id = ?。",
            code: "for user in users: print(user.addresses)",
            tone: "orm",
          },
          {
            title: "總數：1 + 3 = 4 次",
            detail: "若第一個查詢回傳 100 個 User，同一段程式最多會變成 101 次 SELECT。",
            tone: "commit",
          },
        ],
      },
      {
        type: "code",
        title: "先重現：3 個 User，為什麼跑了 4 次 SELECT？",
        intro:
          "問題不在 for 迴圈本身，而是迴圈中讀取了尚未載入的 relationship 屬性。結果仍然正確，所以 N+1 很容易被忽略。",
        image: {
          src: "/course/ch10-user-address-n-plus-one.png",
          alt: "三個 User 各自對應一個 Address collection，第一次讀取每個 user.addresses 會各發出一次 lazy SELECT，因此總共執行四次 SELECT",
          caption:
            "先載入 3 個 User，再為每個 user.addresses 各查一次；即使 collection 為空也需要查詢。",
          width: 1536,
          height: 1024,
        },
        initialTab: "python",
        tabs: [
          {
            id: "python",
            label: "Python",
            language: "python",
            code: String.raw`users = session.scalars(
    select(User).order_by(User.id)
).all()  # 第 1 次 SELECT：取得 3 個 User

for user in users:
    # addresses 預設是 lazy loading。
    # 每個 User 第一次存取時各多一次 SELECT。
    print(user.name, user.addresses)

# 1 次查 User + 3 次查 Address = 4 次 SELECT`,
            caption:
              "N+1 的 N 指 parent 數量，不是每個 parent 擁有幾筆 child。",
          },
          {
            id: "sql",
            label: "實際 SQL 形狀",
            language: "sql",
            code: String.raw`-- 1：先取得 3 個 User
SELECT id, name
FROM user_account
ORDER BY id;

-- +3：迴圈第一次讀取每個 user.addresses
SELECT * FROM address WHERE user_id = 1;
SELECT * FROM address WHERE user_id = 2;
SELECT * FROM address WHERE user_id = 3;

-- 總共 1 + N = 1 + 3 = 4 次 SELECT`,
            caption:
              "即使某個 User 沒有 Address，仍需要查一次才能知道 collection 是空的。",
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
        type: "callout",
        title: "先回想：relationship 屬性何時會查資料庫？",
        body: "如果「讀取 user.addresses 為什麼會多一個 SELECT」還不熟，可以先回顧第 5 章「CRUD 何時真的執行」中的 lazy loading 與 Session 狀態。理解屬性存取觸發 SQL 的時機後，再看本章的 N+1 會更直覺。",
        tone: "review",
        action: {
          label: "回顧第 5 章",
          href: "/chapter/when-sql-executes",
          ariaLabel: "前往第 5 章：CRUD 何時真的執行",
        },
        showInToc: false,
      },
      {
        type: "code",
        title: "解法一：selectinload 用第二個 IN 查詢整批載入",
        overview: {
          title: "selectinload 到底是什麼？",
          paragraphs: [
            "selectinload() 是 relationship 的 eager loader option（預先載入策略）。它告訴 SQLAlchemy：查完這批 parent 後，立刻把這批 parent 所需的關聯資料一次載入。",
            "以 3 個 User 為例，整個載入流程如下圖。重點是第二個 SELECT 服務整批 User，不是每個 User 各查一次。",
            "所以它不是把 1 + N 變成完全沒有額外查詢，而是通常把查詢數穩定成 2 次。當 parent 主鍵很多時，SQLAlchemy 也可能把 IN 清單分批，因此精確次數可能多於 2，但不會退回逐一查詢每個 parent。",
          ],
          bullets: [
            "one-to-many／many-to-many collection 通常可先考慮 selectinload()。",
            "parent 查詢保持原樣，不會因 JOIN 讓同一個 parent row 重複很多次。",
            "它與 joinedload() 都是 eager loading；差別主要在 SQL 形狀與查詢次數。",
          ],
        },
        image: {
          src: "/course/ch10-selectinload-two-query-flow.svg",
          alt: "selectinload 先查出三個 User 與主鍵，再用 WHERE user_id IN 1、2、3 一次取得所有 Address，最後由 ORM 依 user_id 填回各個 user.addresses",
          captionItems: [
            {
              label: "第二次 SELECT",
              text: "整批相關資料一次取回。",
              tone: "sql",
            },
            {
              label: "ORM 回填 collection",
              text: "Python 記憶體中的物件整理，不是資料庫動作。",
              tone: "orm",
            },
          ],
          width: 1600,
          height: 900,
          layout: "wide",
        },
        initialTab: "python",
        tabs: [
          {
            id: "sql",
            label: "產生的 SQL",
            language: "sql",
            code: String.raw`-- 第 1 次：取得所有 User
SELECT id, name
FROM user_account
ORDER BY id;

-- 第 2 次：一次取得這批 User 的所有 Address
SELECT id, email_address, user_id
FROM address
WHERE user_id IN (1, 2, 3);`,
            caption: "3 個 User 仍通常只有 2 次 SELECT。",
          },
          {
            id: "python",
            label: "Python",
            language: "python",
            code: String.raw`from sqlalchemy.orm import selectinload

statement = (
    select(User)
    .options(selectinload(User.addresses))
    .order_by(User.id)
)
users = session.scalars(statement).all()

# addresses 已由第二個 IN query 整批填好
for user in users:
    print(user.name, user.addresses)  # 不再發 SQL`,
            caption:
              "options() 只套用在這個 statement，沒有全域改掉 relationship。",
          },
        ],
      },
      {
        type: "code",
        title: "解法二：用 joinedload 透過 JOIN 一次載入",
        intro:
          "若希望同一個 SELECT 直接帶回 User 與 Address，可用 joinedload()。對 collection 必須呼叫 unique()，把 JOIN 產生的重複 User rows 合併回唯一的 User 物件。不過「只有 1 次查詢」不等於資料量一定比較小；還要看 JOIN 最後產生多少 rows。",
        initialTab: "joinedload",
        tabs: [
          {
            id: "joinedload",
            label: "joinedload",
            language: "python",
            code: String.raw`from sqlalchemy.orm import joinedload

statement = (
    select(User)
    .options(joinedload(User.addresses))
    .order_by(User.id)
)

users = (
    session.scalars(statement)
    .unique()  # collection joinedload 必須去除重複的 User rows
    .all()
)

for user in users:
    print(user.name, user.addresses)  # 不再發 SQL`,
            caption: "查詢數降為 1，但結果集的 row 數可能因 collection 大小而放大。",
          },
          {
            id: "sql",
            label: "產生的 SQL",
            language: "sql",
            code: String.raw`SELECT
    user_account.id,
    user_account.name,
    address_1.id,
    address_1.email_address,
    address_1.user_id
FROM user_account
LEFT OUTER JOIN address AS address_1
    ON user_account.id = address_1.user_id
ORDER BY user_account.id;`,
            caption:
              "LEFT OUTER JOIN 會保留沒有 Address 的 User；一個 User 有多個 Address 時，User 欄位會重複出現在多個 result rows。",
          },
          {
            id: "explicit-join",
            label: "自己寫 JOIN",
            language: "python",
            code: String.raw`from sqlalchemy.orm import contains_eager

statement = (
    select(User)
    .outerjoin(User.addresses)
    # 告訴 ORM：上面的 JOIN 也要用來填入 User.addresses
    .options(contains_eager(User.addresses))
    .order_by(User.id, Address.id)
)
users = session.scalars(statement).unique().all()`,
            caption:
              "需要用關聯欄位篩選或排序時，可明確寫 JOIN 並搭配 contains_eager()。",
          },
        ],
      },
      {
        type: "code",
        title: "真正可怕的是兩個 collection：1000 × 1000 rows",
        intro:
          "單一 User 有 1000 筆 Address，只 joinedload(User.addresses) 時，大致會得到 1000 個 result rows。真正危險的是同一層同時 joinedload 兩個 collection：若這個 User 另有 1000 筆 Order，資料庫必須把每筆 Address 與每筆 Order 配成一組，於是是 1000 × 1000 = 1,000,000 rows，而不是 1000 + 1000 = 2000 rows。這種 sibling collection 間的乘法放大，常被稱為 Cartesian explosion。",
        initialTab: "danger",
        tabs: [
          {
            id: "danger",
            label: "危險組合",
            language: "python",
            code: String.raw`statement = select(User).options(
    joinedload(User.addresses),  # 這位 User 有 1000 筆
    joinedload(User.orders),     # 這位 User 也有 1000 筆
)

users = session.scalars(statement).unique().all()

# SQL result rows（只算這一位 User）：
# 1 × 1000 addresses × 1000 orders
# = 1,000,000 rows`,
            caption:
              "查詢仍然只有 1 次，但資料庫產生、傳輸與 ORM 處理的 rows 已經爆炸。",
          },
          {
            id: "row-shape",
            label: "為何是相乘",
            language: "text",
            code: String.raw`同一位 User 的 JOIN 組合：

(Address 1, Order 1)
(Address 1, Order 2)
...
(Address 1, Order 1000)
(Address 2, Order 1)
...
(Address 1000, Order 1000)

總數 = 1000 × 1000 = 1,000,000 rows

每一筆 Address 會重複 1000 次；
每一筆 Order 也會重複 1000 次。`,
            caption:
              "這不是 ORM 建出一百萬個不同物件，而是 SQL result set 先出現一百萬種 JOIN 組合。",
          },
          {
            id: "safer",
            label: "較安全的 collection 載入",
            language: "python",
            code: String.raw`statement = select(User).options(
    selectinload(User.addresses),
    selectinload(User.orders),
)
users = session.scalars(statement).all()

# 通常是 3 次 SELECT：
# 1 次 User + 1 次整批 Address + 1 次整批 Order
# result rows 大致是 1 + 1000 + 1000，而不是 1,000,000`,
            caption:
              "collection 多或基數大時，寧可多幾次可預測的 SELECT，也常比一個巨大的 JOIN 便宜。",
          },
        ],
        definitions: [
          {
            term: "Cartesian explosion",
            description:
              "同一個 parent 同時 JOIN 多個 sibling collections 時，各 collection 的 row 數彼此相乘，導致 result set 急遽膨脹。",
          },
          {
            term: ".unique() 的界線",
            description:
              "它會把回傳結果中的重複 ORM entity 合併，卻不能讓資料庫少產生 rows，也不能省掉 rows 傳輸與 ORM 處理成本。",
          },
        ],
      },
      {
        type: "code",
        title: "SQL 有重複 User row，為什麼 Python 只看到一個 User？",
        intro:
          "JOIN 後，User 1 會因為有兩筆 Address 而出現在兩個 SQL result rows。ORM Identity Map 以「mapped class + primary key」辨認物件，所以兩列中的 User(id=1) 都會指向同一個 Python 物件；joinedload() 再把不同的 Address 填入它的 addresses collection。最後，.unique() 負責從回傳的 Result 中濾掉重複出現的 User 物件。",
        initialTab: "python-objects",
        tabs: [
          {
            id: "sql-rows",
            label: "SQL result rows",
            language: "text",
            code: String.raw`[
    (User 1, AddressA),
    (User 1, AddressB),
    (User 2, AddressC),
]`,
            caption:
              "SQL 的 row 數代表 JOIN 組合；User 1 有兩筆 Address，因此會重複兩次。",
          },
          {
            id: "python-objects",
            label: "ORM objects",
            language: "python",
            code: String.raw`users = (
    session.scalars(statement)
    .unique()
    .all()
)

# 概念上的物件圖
[
    User(
        id=1,
        addresses=[AddressA, AddressB],
    ),
    User(
        id=2,
        addresses=[AddressC],
    ),
]`,
            caption:
              "兩個 SQL rows 共用同一個 User(id=1) instance；AddressA、AddressB 則被收進同一個 addresses collection。",
          },
        ],
        definitions: [
          {
            term: "Identity Map",
            description:
              "Session 內以 mapped class 與 primary key 記住已載入物件，讓同一筆資料在同一個 Session 中維持同一個 Python object identity。",
          },
          {
            term: "Result.unique()",
            description:
              "過濾 Result 中因 collection JOIN 而重複出現的 ORM entity；它不是 Identity Map 本身。",
          },
        ],
      },
      {
        type: "callout",
        title: "只寫 .join(User.addresses) 不一定能解決 N+1",
        body: "select(User).join(User.addresses) 的主要作用是改變 FROM／WHERE 可用的資料，並不會自動把 JOIN 到的 Address 填進 User.addresses。之後讀取 user.addresses 仍可能觸發 lazy SELECT。若 JOIN 的目的包含載入 relationship，請用 joinedload()，或將明確 JOIN 搭配 contains_eager()。",
        tone: "warning",
      },
      {
        type: "concept",
        title: "raiseload() 不是載入：它是 lazy loading 的警報器",
        paragraphs: [
          "raiseload() 不會預先載入 relationship。它讓指定的 relationship 保持未載入，但把原本「第一次存取就偷偷發 SELECT」的行為改成直接拋出 InvalidRequestError。如此一來，隱藏的 N+1 不再只是 production 才變慢，而會在開發或測試中立刻失敗。",
          "它很適合用來建立查詢契約：先用 selectinload() 或 joinedload() 明確載入這段程式允許使用的關聯，再用 raiseload(\"*\") 禁止其餘 relationship 發生意外 lazy loading。若程式後來多讀了一個未準備的 relationship，測試會馬上指出問題。",
        ],
        bullets: [
          "raiseload(User.addresses) 只保護指定的 relationship。",
          "raiseload(\"*\") 是 wildcard，會套用到查詢路徑上的其餘 relationships。",
          "已經 eager load 完成的 relationship 可以正常讀取，不會因 raiseload(\"*\") 報錯。",
          "它只針對 relationship；而且 Session.flush() 為完成 Unit of Work 所需的內部載入不受它保證。",
        ],
      },
      {
        type: "code",
        title: "先載入允許的關聯，其餘一律禁止偷查",
        intro:
          "最直接的用法是保護單一屬性；更實用的測試寫法則是列出允許的 eager loads，再用 wildcard 封住其餘關聯。",
        initialTab: "single",
        tabs: [
          {
            id: "single",
            label: "保護單一 relationship",
            language: "python",
            code: String.raw`from sqlalchemy.orm import raiseload

statement = select(User).options(
    raiseload(User.addresses)
)
user = session.scalars(statement).first()

print(user.name)       # 可以：name 已經載入
print(user.addresses)  # InvalidRequestError
                         # 不會偷偷補一個 SELECT`,
            caption:
              "raiseload() 本身沒有載入資料；它只取代原本的 lazy loader。",
          },
          {
            id: "allow-list",
            label: "允許清單",
            language: "python",
            code: String.raw`from sqlalchemy.orm import raiseload, selectinload

statement = select(User).options(
    selectinload(User.addresses),  # 明確允許並預先載入
    raiseload("*"),                # 其餘 relationship 禁止 lazy load
)
users = session.scalars(statement).all()

for user in users:
    print(user.addresses)  # 可以：已由 selectinload() 載入

# 若後續程式存取其他未載入的 relationship，
# 會拋出 InvalidRequestError，而不是暗中發 SELECT。`,
            caption:
              "這種「eager-load allow list + raiseload wildcard」很適合查詢數測試與 API handler。",
          },
          {
            id: "pytest",
            label: "測試中的用途",
            language: "python",
            code: String.raw`def test_user_list_has_no_hidden_lazy_queries(session):
    users = session.scalars(
        select(User).options(
            selectinload(User.addresses),
            raiseload("*"),
        )
    ).all()

    # render_user_list 若誤讀未載入的 relationship，
    # 測試會直接收到 InvalidRequestError。
    render_user_list(users)`,
            caption:
              "raiseload() 把效能假設變成可執行的測試護欄，而不是靠 code review 猜測。",
          },
        ],
        definitions: [
          {
            term: "InvalidRequestError",
            description:
              "程式存取被 raiseload() 保護且尚未載入的 relationship 時，SQLAlchemy 拋出的 ORM 錯誤。",
          },
        ],
      },
      {
        type: "code",
        title: "可執行比較：4 次、1 次、2 次",
        initialTab: "python",
        tabs: [
          {
            id: "python",
            label: "完整 Python",
            language: "python",
            code: chapter10Python,
            caption:
              "事件監聽器實際計算 lazy、joinedload 與 selectinload 的 SELECT 次數。",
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
            note: "many-to-one 很合適；多個 sibling collections 可能讓 rows 彼此相乘",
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
      {
        type: "review-questions",
        title: "本章完成後，你應該能回答",
        intro: "先在心裡回答，再展開卡片核對。三題可以各自展開，答案預設不會顯示。",
        items: [
          {
            id: "relationship-schema-loading",
            question: "relationship 與 ForeignKey 各自控制哪一層，載入策略又屬於哪一層？",
            summary: "ForeignKey 控制資料庫參照規則；relationship 控制 ORM 物件導覽，loader strategy 則決定關聯資料何時、用幾次 SQL 載入。",
            paragraphs: [
              "ForeignKey 是 address.user_id 等欄位上的 schema constraint，存在於資料庫，也提供 JOIN 推導資訊。relationship 建立 User.addresses 與 Address.user 等 Python 屬性，負責兩側同步、cascade 與關聯載入。",
              "lazy、selectinload、joinedload、raiseload 都是 relationship 的載入策略，不會改變 ForeignKey constraint。改用 eager loading 的目標是改變取得相同物件圖所需的 SQL 形狀與時機，而不是改變資料模型的參照規則。",
            ],
            code: {
              language: "python",
              label: "三個不同責任",
              code: String.raw`user_id: Mapped[int] = mapped_column(
    ForeignKey("user_account.id")       # database constraint
)
user: Mapped["User"] = relationship(
    back_populates="addresses"          # object navigation
)

select(User).options(
    selectinload(User.addresses)        # loading strategy
)`,
            },
            reference: {
              label: "Working with ORM Related Objects",
              href: "https://docs.sqlalchemy.org/en/20/tutorial/orm_related_objects.html",
            },
          },
          {
            id: "recognize-n-plus-one",
            question: "N+1 查詢是怎麼形成的，為什麼資料少時不容易發現？",
            summary: "先用一次查詢載入 N 個 parent，再在迴圈中對每個 parent lazy load 關聯，總共形成 1 + N 次查詢。",
            paragraphs: [
              "select(User) 只載入 User 時，addresses collection 仍未初始化。之後每次存取 user.addresses，lazy loader 都需要以該 user_id 再查一次 Address；N 個 User 就可能多出 N 個網路往返。",
              "在開發資料只有兩三筆、資料庫就在本機時，額外查詢的延遲很小，畫面結果也完全正確，因此容易被忽略。到了 production，parent 數量與網路延遲放大後才顯著變慢。SQL echo、event query counter 與測試中的查詢數斷言能提早揭露它。",
            ],
            code: {
              language: "python",
              label: "典型 1 + N",
              code: String.raw`users = session.scalars(select(User)).all()  # 1 query

for user in users:
    print(user.addresses)  # 每個 User 最多再 1 query

# N 個 users → 最多 1 + N 個 SELECT`,
            },
            reference: {
              label: "Lazy Loading",
              href: "https://docs.sqlalchemy.org/en/20/orm/queryguide/relationships.html#lazy-loading",
            },
          },
          {
            id: "choose-loader-strategy",
            question: "selectinload、joinedload 與 raiseload 應該怎麼選？",
            summary: "collection 通常先考慮 selectinload；適合 JOIN 的關聯可用 joinedload；想禁止意外 lazy SQL 時用 raiseload。",
            paragraphs: [
              "selectinload() 通常先查 parent，再用 WHERE foreign_key IN (...) 一次載入整批 collection；查詢次數通常不會隨 parent 數量線性增加，也不會把 parent row 大量重複，常是 one-to-many collection 的好起點。",
              "joinedload() 把關聯放進同一個 SELECT，many-to-one 等 scalar relationship 常很合適；對 collection 則可能因 JOIN 放大 result rows，而且以 scalars() 讀取時需要 unique()。尤其同時 JOIN 兩個 sibling collections 時，row 數是兩邊基數相乘：1000 筆 Address 與 1000 筆 Order 可能先形成 1,000,000 個 SQL rows；unique() 只整理最後的 ORM 結果，無法省掉資料庫產生、傳輸與處理這些 rows 的成本。",
              "raiseload() 完全不載入關聯，而是在原本會 lazy load 的存取點直接拋出 InvalidRequestError。測試中可先明確 eager load 允許使用的關聯，再加 raiseload(\"*\")，讓任何未預期的 relationship 存取立即失敗。",
              "單獨的 select(User).join(User.addresses) 不等於 eager loading。若要讓 ORM 用 JOIN 結果填入 relationship，使用 joinedload()；需要自己控制 JOIN 來篩選或排序時，則把明確 JOIN 搭配 contains_eager()。",
            ],
            code: {
              language: "python",
              label: "依用途選 loader",
              code: String.raw`# collection：通常優先嘗試
select(User).options(selectinload(User.addresses))

# collection 也能用 JOIN，但讀取 Result 時要 unique()
users = session.scalars(
    select(User).options(joinedload(User.addresses))
).unique().all()

# 測試：意外 lazy load 立刻失敗
select(User).options(raiseload(User.addresses))`,
            },
            reference: {
              label: "Relationship Loading Techniques",
              href: "https://docs.sqlalchemy.org/en/20/orm/queryguide/relationships.html",
            },
          },
        ],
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
      { kind: "sql", text: "SELECT * FROM address WHERE ? = address.user_id" },
      { kind: "parameter", text: "[parameters] (3,)" },
      { kind: "comment", text: "# joinedload" },
      {
        kind: "sql",
        text: "SELECT user_account.*, address_1.* FROM user_account LEFT OUTER JOIN address AS address_1 ON user_account.id = address_1.user_id",
      },
      { kind: "comment", text: "# selectinload" },
      { kind: "sql", text: "SELECT id, name FROM user_account ORDER BY id" },
      {
        kind: "sql",
        text: "SELECT * FROM address WHERE address.user_id IN (?, ?, ?)",
      },
      {
        kind: "success",
        text: "-- lazy: 4 / joinedload: 1 / selectinload: 2 queries",
      },
    ],
  },
];

export const chapterSlugs = courseChapters.map((chapter) => chapter.slug);

export const firstChapterSlug = courseChapters[0].slug;

export function getChapterBySlug(slug: string): CourseChapter | undefined {
  return courseChapters.find((chapter) => chapter.slug === slug);
}
