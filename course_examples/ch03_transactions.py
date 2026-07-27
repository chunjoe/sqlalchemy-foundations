from sqlalchemy import create_engine, text


def run() -> int:
    engine = create_engine("sqlite+pysqlite:///:memory:", echo=True)

    with engine.begin() as connection:
        connection.execute(text("CREATE TABLE counter (value INTEGER NOT NULL)"))
        connection.execute(text("INSERT INTO counter VALUES (1)"))

    try:
        with engine.begin() as connection:
            connection.execute(text("UPDATE counter SET value = value + 1"))
            raise RuntimeError("模擬後續工作失敗")
    except RuntimeError:
        pass

    with engine.connect() as connection:
        value = connection.scalar(text("SELECT value FROM counter"))

    assert value == 1
    return value


if __name__ == "__main__":
    run()

