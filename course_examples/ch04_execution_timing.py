from sqlalchemy import create_engine, event, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]


def run() -> list[str]:
    engine = create_engine("sqlite+pysqlite:///:memory:")
    Base.metadata.create_all(engine)
    emitted: list[str] = []

    @event.listens_for(engine, "before_cursor_execute")
    def record_sql(
        _connection: object,
        _cursor: object,
        statement: str,
        _parameters: object,
        _context: object,
        _executemany: bool,
    ) -> None:
        emitted.append(statement.split()[0].upper())

    with Session(engine) as session:
        user = User(name="Alice")  # transient：沒有 SQL
        session.add(user)  # pending：仍然沒有 SQL
        assert emitted == []

        session.flush()  # INSERT 已送出，但交易尚未提交
        assert emitted == ["INSERT"]

        user.name = "Alicia"  # dirty：先只改記憶體
        session.scalars(select(User)).all()  # autoflush UPDATE，再 SELECT
        assert emitted[-2:] == ["UPDATE", "SELECT"]

        session.commit()  # COMMIT 使交易永久化

        _ = user.name  # commit 後屬性過期；再次存取會 SELECT
        assert emitted[-1] == "SELECT"

    return emitted


if __name__ == "__main__":
    print(run())

