from course_examples import (
    ch01_sql_to_sqlalchemy,
    ch02_engine,
    ch03_transactions,
    ch04_execution_timing,
    ch05_mapping,
    ch06_query_crud,
    ch07_relationships,
    ch08_address_book,
)


def test_chapter_01() -> None:
    assert ch01_sql_to_sqlalchemy.run() == ["Sandy Cheeks"]


def test_chapter_02() -> None:
    assert ch02_engine.run() == 1


def test_chapter_03() -> None:
    assert ch03_transactions.run() == 1


def test_chapter_04() -> None:
    assert ch04_execution_timing.run() == [
        "INSERT",
        "UPDATE",
        "SELECT",
        "SELECT",
    ]


def test_chapter_05() -> None:
    assert ch05_mapping.run() == ["address", "user_account"]


def test_chapter_06() -> None:
    assert ch06_query_crud.run() == [("sandy", 2)]


def test_chapter_07() -> None:
    assert ch07_relationships.run() == (3, 2)


def test_chapter_08() -> None:
    assert ch08_address_book.run() == ["sandy"]

