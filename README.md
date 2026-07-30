# SQLAlchemy 煉金術課堂

一套以 SQLAlchemy 2.x 為核心的互動式繁體中文課程。內容從 SQL、Engine、
transaction 與 ORM Model，一路延伸到 Alembic migration、MVCC、隔離層級、
row lock、relationship 與 N+1。

課程網站右側的本章目錄可快速跳到各段內容；`course_examples/` 中的
Python 程式則是可執行、可由 pytest 驗證的教材來源。

## 環境需求

- Node.js `>=22.13.0`
- Python `>=3.10`
- Docker（只有 PostgreSQL MVCC／鎖章需要）

## 啟動課程網站

```bash
npm install
npm run dev
```

完整前端驗證：

```bash
npm run test:unit
npm run typecheck
npm run build
node --test tests/rendered-html.test.mjs
```

## 匯出靜態網站

產生不需要 Node.js 或 Cloudflare Worker 的靜態網站：

```bash
npm run build:static
```

輸出會放在 `out/`，可用任何靜態 HTTP server 預覽。完整靜態輸出驗證：

```bash
npm run test:static
```

若網站部署在子路徑（例如 GitHub Pages 的
`/sqlalchemy-foundations/`），建置時指定：

```bash
SITE_URL=https://USER.github.io/sqlalchemy-foundations \
PAGES_BASE_PATH=/sqlalchemy-foundations \
npm run build:static
```

推送至 `main` 後，GitHub Actions 會自動驗證靜態輸出並部署至
GitHub Pages。

## 安裝與執行 Python 教材

```bash
python -m venv .venv
.venv/bin/pip install -e '.[test,postgres]'
.venv/bin/python -m pytest -m 'not postgres'
```

第 1–8、10 章使用 SQLite，安裝後不需要啟動外部資料庫。

## Alembic migration

第 7 章的 Alembic 專案放在 `course_examples/migration_demo/`，與網站自身的
Drizzle／Cloudflare D1 設定完全分離。

一鍵執行教材的 upgrade、downgrade、再 upgrade 驗證：

```bash
.venv/bin/python -m course_examples.ch07_migrations
```

也可以直接操作 Alembic CLI。以下使用 `/tmp` 資料庫，不會在 repository
留下 `.db` 檔：

```bash
export COURSE_DATABASE_URL=sqlite:////tmp/sqlalchemy-course-migration.db
.venv/bin/alembic -c course_examples/migration_demo/alembic.ini current
.venv/bin/alembic -c course_examples/migration_demo/alembic.ini history
.venv/bin/alembic -c course_examples/migration_demo/alembic.ini upgrade head
.venv/bin/alembic -c course_examples/migration_demo/alembic.ini check
.venv/bin/alembic -c course_examples/migration_demo/alembic.ini downgrade -1
```

`revision --autogenerate` 產生的是候選 migration。套用前必須人工審查
`upgrade()`／`downgrade()`，並把 revision 與 Model 變更一起進版控。

## PostgreSQL MVCC／鎖

SQLite 適合基礎 transaction 範例，但其並行與鎖策略不能代表 PostgreSQL
的 row-level lock。因此第 9 章使用獨立 PostgreSQL 18 container：

```bash
docker compose up -d postgres
export COURSE_POSTGRES_URL='postgresql+psycopg://course:course@localhost:55432/sqlalchemy_course'
.venv/bin/python -m pytest -m postgres
docker compose down
```

整合測試會重現：

- `READ COMMITTED` 與 `REPEATABLE READ` 的 snapshot 差異
- lost update 與 atomic update
- `SELECT ... FOR UPDATE NOWAIT` 的鎖競爭與重試

未設定 `COURSE_POSTGRES_URL` 時，PostgreSQL integration test 會自動略過。

## 課程章節

1. 從 SQL 到 SQLAlchemy
2. Engine 與連線池
3. 傳統 SQL 與 `text()` CRUD
4. Transaction、Session 與執行方法
5. CRUD 何時真的執行
6. Database Model 與首次建表
7. Alembic Migration
8. SELECT、JOIN 與 CRUD
9. MVCC、隔離層級與鎖
10. Relationship 與 N+1
