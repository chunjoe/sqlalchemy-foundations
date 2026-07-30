import os

import pytest
from sqlalchemy import select
from sqlalchemy.dialects import postgresql

from course_examples import (
    ch01_sql_to_sqlalchemy,
    ch02_engine,
    ch03_text_crud,
    ch04_transactions,
    ch05_execution_timing,
    ch06_mapping,
    ch07_migrations,
    ch08_query_crud,
    ch09_mvcc_locks,
    ch10_relationships,
)


def test_chapter_01() -> None:
    assert ch01_sql_to_sqlalchemy.run() == ["Sandy Cheeks"]


def test_chapter_02() -> None:
    assert ch02_engine.run() == 1


def test_chapter_03() -> None:
    assert ch03_text_crud.run() == {
        "created": 2,
        "selected": [
            {"id": 1, "name": "sandy", "fullname": "Sandy Cheeks"},
        ],
        "updated": 1,
        "updated_fullname": "Sandy Squirrel",
        "deleted": 1,
        "remaining_names": ["sandy"],
    }


def test_chapter_04() -> None:
    result = ch04_transactions.run()
    assert result["result_shapes"] == {
        "connection_execute": [(1, "sandy")],
        "session_execute": ["sandy"],
        "session_scalars": ["sandy"],
        "same_identity": True,
    }
    assert result["core_name_after_rollback"] == "sandy"
    assert result["recovery"]["blocked_before_rollback"] is True
    assert result["recovery"]["patrick_exists"] == 0
    assert result["names_after_savepoint"] == ["sandy", "squidward", "gary"]


def test_chapter_05() -> None:
    assert ch05_execution_timing.run() == [
        "INSERT",
        "UPDATE",
        "SELECT",
        "SELECT",
    ]


def test_chapter_06() -> None:
    result = ch06_mapping.run()
    assert result["tables"] == ["address", "user_account"]
    assert result["user_columns"] == {
        "id": False,
        "name": False,
        "fullname": True,
    }
    assert result["foreign_key"] == "fk_address_user_id_user_account"


def test_chapter_07() -> None:
    result = ch07_migrations.run()
    assert result["first_revision"]["tables"] == ["user_account"]
    assert result["head_revision"]["tables"] == ["address", "user_account"]
    assert result["downgraded"]["tables"] == ["user_account"]
    assert result["restored"]["revision"] == "0002"


def test_chapter_08() -> None:
    assert ch08_query_crud.run() == [("sandy", 2)]


@pytest.mark.postgres
def test_chapter_09() -> None:
    database_url = os.getenv("COURSE_POSTGRES_URL")
    if not database_url:
        pytest.skip("COURSE_POSTGRES_URL is not configured")

    assert ch09_mvcc_locks.run(database_url) == {
        "read_committed": (100, 120, 120),
        "repeatable_read": (100, 100, 120),
        "lost_update": 110,
        "atomic_update": 120,
        "nowait_failed": True,
    }


def test_chapter_09_compiles_postgresql_row_lock_without_a_database() -> None:
    statement = (
        select(ch09_mvcc_locks.account)
        .where(ch09_mvcc_locks.account.c.id == 1)
        .with_for_update(nowait=True)
    )
    sql = str(statement.compile(dialect=postgresql.dialect()))
    assert "FOR UPDATE NOWAIT" in sql


def test_chapter_10() -> None:
    assert ch10_relationships.run() == {
        "lazy": 4,
        "joinedload": 1,
        "selectinload": 2,
    }
