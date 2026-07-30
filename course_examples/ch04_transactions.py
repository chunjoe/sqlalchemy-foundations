from typing import Any

from sqlalchemy import String, create_engine, func, select, update
from sqlalchemy.exc import IntegrityError, PendingRollbackError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(50))
    email: Mapped[str] = mapped_column(String(200), unique=True)


def demonstrate_result_shapes(engine: Any) -> dict[str, Any]:
    user_table = User.__table__

    with engine.connect() as connection:
        # Core Connection 不建立 ORM instances；每列是欄位型 Row。
        core_rows = connection.execute(
            select(user_table).order_by(user_table.c.id)
        ).all()

    with Session(engine) as session:
        # Session.execute(select(User)) 的每個 Row 以 User instance 為第一欄。
        orm_rows = session.execute(select(User).order_by(User.id)).all()
        execute_users = [row[0] for row in orm_rows]

        # Session.scalars(statement) 等同 session.execute(statement).scalars()。
        scalar_users = session.scalars(select(User).order_by(User.id)).all()
        same_identity = execute_users[0] is scalar_users[0]

    return {
        "connection_execute": [(row.id, row.name) for row in core_rows],
        "session_execute": [user.name for user in execute_users],
        "session_scalars": [user.name for user in scalar_users],
        "same_identity": same_identity,
    }


def demonstrate_core_rollback(engine: Any) -> str:
    try:
        with engine.begin() as connection:
            connection.execute(
                update(User).where(User.name == "sandy").values(name="changed")
            )
            raise RuntimeError("模擬後續工作失敗")
    except RuntimeError:
        pass

    with engine.connect() as connection:
        return connection.scalar(select(User.name).where(User.email == "sandy@example.com"))


def demonstrate_orm_rollback_and_recovery(engine: Any) -> dict[str, Any]:
    # begin() context manager 內任一步失敗，整個 use case 都不會留下半套資料。
    try:
        with Session(engine) as session, session.begin():
            session.add(User(name="patrick", email="patrick@example.com"))
            session.add(User(name="duplicate", email="sandy@example.com"))
    except IntegrityError:
        pass

    with Session(engine) as session:
        patrick_exists = session.scalar(
            select(func.count()).select_from(User).where(User.name == "patrick")
        )

    # flush 把 pending 變更送入目前交易，但不 commit；這裡用它立即觸發
    # UNIQUE constraint。若自行捕捉錯誤又要重用同一個 Session，必須先 rollback()。
    with Session(engine) as session:
        session.add(User(name="duplicate", email="sandy@example.com"))
        try:
            session.flush()
        except IntegrityError:
            pass

        blocked_before_rollback = False
        try:
            session.scalar(select(func.count()).select_from(User))
        except PendingRollbackError:
            blocked_before_rollback = True

        session.rollback()
        usable_after_rollback = session.scalar(
            select(func.count()).select_from(User)
        )

    return {
        "patrick_exists": patrick_exists,
        "blocked_before_rollback": blocked_before_rollback,
        "usable_after_rollback": usable_after_rollback,
    }


def demonstrate_savepoint(engine: Any) -> list[str]:
    rejected: list[str] = []

    with Session(engine) as session, session.begin():
        session.add(User(name="squidward", email="squidward@example.com"))

        for name, email in [
            ("duplicate", "sandy@example.com"),
            ("gary", "gary@example.com"),
        ]:
            try:
                # begin_nested() 建立 SAVEPOINT；失敗只回復這一筆。
                with session.begin_nested():
                    session.add(User(name=name, email=email))
            except IntegrityError:
                rejected.append(email)

    with Session(engine) as session:
        names = session.scalars(select(User.name).order_by(User.id)).all()

    assert rejected == ["sandy@example.com"]
    return list(names)


def run() -> dict[str, Any]:
    engine = create_engine("sqlite+pysqlite:///:memory:", echo=True)
    Base.metadata.create_all(engine)

    with Session(engine) as session, session.begin():
        session.add(User(name="sandy", email="sandy@example.com"))

    result_shapes = demonstrate_result_shapes(engine)
    core_name_after_rollback = demonstrate_core_rollback(engine)
    recovery = demonstrate_orm_rollback_and_recovery(engine)
    names_after_savepoint = demonstrate_savepoint(engine)

    assert result_shapes == {
        "connection_execute": [(1, "sandy")],
        "session_execute": ["sandy"],
        "session_scalars": ["sandy"],
        "same_identity": True,
    }
    assert core_name_after_rollback == "sandy"
    assert recovery == {
        "patrick_exists": 0,
        "blocked_before_rollback": True,
        "usable_after_rollback": 1,
    }
    assert names_after_savepoint == ["sandy", "squidward", "gary"]

    return {
        "result_shapes": result_shapes,
        "core_name_after_rollback": core_name_after_rollback,
        "recovery": recovery,
        "names_after_savepoint": names_after_savepoint,
    }


if __name__ == "__main__":
    run()
