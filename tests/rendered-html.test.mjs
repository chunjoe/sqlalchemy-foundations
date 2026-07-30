import assert from "node:assert/strict";
import test from "node:test";

async function render(pathname = "/chapter/sql-to-sqlalchemy") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the SQLAlchemy course shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /SQLAlchemy 煉金術課堂/);
  assert.match(html, /從你熟悉的 SQL 開始/);
  assert.match(html, /本章目錄/);
  assert.match(html, /從 SQL 到 SQLAlchemy/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape/i);
});

test("renders the execution-timing chapter at its route", async () => {
  const response = await render("/chapter/when-sql-executes");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /SQL 到底什麼時候真的執行？/);
  assert.match(html, /session\.add/);
  assert.match(html, /flush/);
  assert.match(html, /commit/);
  assert.match(html, /session\.expire/);
  assert.match(html, /session\.refresh/);
  assert.match(html, /populate_existing/);
  assert.match(html, /重新查詢不能突破交易 snapshot/);
});

test("renders the textual SQL CRUD chapter", async () => {
  const response = await render("/chapter/textual-sql-crud");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /connection\.execute\(text\(\.\.\.\)\)/);
  assert.match(html, /SELECT 1/);
  assert.match(html, /scalar_one/);
  assert.match(html, /SELECT \*/);
  assert.match(html, /INSERT INTO user_account/);
  assert.match(html, /UPDATE user_account/);
  assert.match(html, /DELETE FROM user_account/);
  assert.match(html, /綁定參數/);
});

test("renders transaction execution methods with concrete result shapes", async () => {
  const response = await render("/chapter/transactions-and-session");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Connection\.execute/);
  assert.match(html, /Session\.execute/);
  assert.match(html, /Session\.scalars/);
  assert.match(html, /SAVEPOINT/);
});

test("renders the Alembic migration chapter", async () => {
  const response = await render("/chapter/alembic-migrations");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Alembic/);
  assert.match(html, /upgrade/);
  assert.match(html, /downgrade/);
  assert.match(html, /autogenerate/);
});

test("renders the PostgreSQL concurrency chapter", async () => {
  const response = await render("/chapter/mvcc-isolation-and-locks");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /MVCC/);
  assert.match(html, /READ COMMITTED/);
  assert.match(html, /REPEATABLE READ/);
  assert.match(html, /FOR UPDATE/);
});

test("renders concrete N+1 and eager-loading solutions", async () => {
  const response = await render("/chapter/relationships-and-n-plus-one");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /3 個 User，為什麼跑了 4 次 SELECT/);
  assert.match(html, /selectinload 到底是什麼/);
  assert.match(html, /ch10-selectinload-two-query-flow\.svg/);
  assert.match(html, /整批相關資料一次取回/);
  assert.match(html, /Python 記憶體中的物件整理，不是資料庫動作/);
  assert.match(html, /joinedload 透過 JOIN 一次載入/);
  assert.match(html, /真正可怕的是兩個 collection：1000 × 1000 rows/);
  assert.match(html, /1000 × 1000 = 1,000,000 rows/);
  assert.match(html, /SQL 有重複 User row，為什麼 Python 只看到一個 User/);
  assert.match(html, /Identity Map/);
  assert.match(html, /AddressA、AddressB 則被收進同一個/);
  assert.match(html, /contains_eager/);
  assert.match(html, /只寫 \.join\(User\.addresses\) 不一定能解決 N\+1/);
  assert.match(html, /raiseload\(\) 不是載入：它是 lazy loading 的警報器/);
  assert.match(html, /先載入允許的關聯，其餘一律禁止偷查/);
  assert.match(html, /隱藏的 N\+1 不再只是 production 才變慢/);
});
