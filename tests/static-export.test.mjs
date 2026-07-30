import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const outputUrl = new URL("../out/", import.meta.url);

async function readOutput(relativePath) {
  return readFile(new URL(relativePath, outputUrl), "utf8");
}

test("exports the home page as the first course chapter", async () => {
  const html = await readOutput("index.html");

  assert.match(html, /SQLAlchemy 煉金術課堂/);
  assert.match(html, /從你熟悉的 SQL 開始/);
  assert.match(html, /本章目錄/);
});

test("exports every chapter as a directory index", async () => {
  const chapters = [
    "sql-to-sqlalchemy",
    "engine-and-pool",
    "textual-sql-crud",
    "transactions-and-session",
    "when-sql-executes",
    "declarative-mapping",
    "alembic-migrations",
    "select-join-crud",
    "mvcc-isolation-and-locks",
    "relationships-and-n-plus-one",
  ];

  for (const slug of chapters) {
    const html = await readOutput(`chapter/${slug}/index.html`);
    assert.match(html, /SQLAlchemy 煉金術課堂/, slug);
  }
});

test("includes assets required by static hosting", async () => {
  await access(new URL(".nojekyll", outputUrl));
  await access(new URL("favicon.svg", outputUrl));
  await access(new URL("og-course-v2.png", outputUrl));

  const html = await readOutput("index.html");
  assert.match(html, /\/_next\/static\//);
});
