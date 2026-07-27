from sqlalchemy import create_engine, event, text


def run() -> int:
    events: list[str] = []

    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        echo=True,
        echo_pool="debug",
    )

    @event.listens_for(engine, "connect")
    def on_connect(*_args: object) -> None:
        events.append("DBAPI connection created")

    # 到這裡只建立 Engine，尚未建立 DBAPI connection。
    assert events == []

    with engine.connect() as connection:
        value = connection.scalar(text("SELECT 1"))

    assert value == 1
    assert events == ["DBAPI connection created"]
    return value


if __name__ == "__main__":
    run()

