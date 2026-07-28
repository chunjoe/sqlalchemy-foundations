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
  assert.match(html, /SQL 觀察窗/);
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
