from typing import Any

from sqlalchemy import create_engine, text


def run() -> dict[str, Any]:
    engine = create_engine("sqlite+pysqlite:///:memory:", echo=True)

    with engine.begin() as connection:
        connection.execute(
            text(
                """
                CREATE TABLE user_account (
                    id INTEGER PRIMARY KEY,
                    name VARCHAR(30) NOT NULL UNIQUE,
                    fullname VARCHAR(100)
                )
                """
            )
        )

        insert_result = connection.execute(
            text(
                """
                INSERT INTO user_account (name, fullname)
                VALUES (:name, :fullname)
                """
            ),
            [
                {"name": "sandy", "fullname": "Sandy Cheeks"},
                {"name": "patrick", "fullname": "Patrick Star"},
            ],
        )

        selected_rows = (
            connection.execute(
                text(
                    """
                    SELECT *
                    FROM user_account
                    WHERE name = :name
                    """
                ),
                {"name": "sandy"},
            )
            .mappings()
            .all()
        )

        update_result = connection.execute(
            text(
                """
                UPDATE user_account
                SET fullname = :fullname
                WHERE name = :name
                """
            ),
            {"name": "sandy", "fullname": "Sandy Squirrel"},
        )

        updated_fullname = connection.scalar(
            text(
                """
                SELECT fullname
                FROM user_account
                WHERE name = :name
                """
            ),
            {"name": "sandy"},
        )

        delete_result = connection.execute(
            text("DELETE FROM user_account WHERE name = :name"),
            {"name": "patrick"},
        )

    with engine.connect() as connection:
        remaining_names = connection.scalars(
            text("SELECT name FROM user_account ORDER BY id")
        ).all()

    result = {
        "created": insert_result.rowcount,
        "selected": [dict(row) for row in selected_rows],
        "updated": update_result.rowcount,
        "updated_fullname": updated_fullname,
        "deleted": delete_result.rowcount,
        "remaining_names": list(remaining_names),
    }
    assert result == {
        "created": 2,
        "selected": [
            {"id": 1, "name": "sandy", "fullname": "Sandy Cheeks"},
        ],
        "updated": 1,
        "updated_fullname": "Sandy Squirrel",
        "deleted": 1,
        "remaining_names": ["sandy"],
    }
    return result


if __name__ == "__main__":
    run()
