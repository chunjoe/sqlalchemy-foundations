from sqlalchemy import create_engine, select, text
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "user_account"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    fullname: Mapped[str]


def run() -> list[str]:
    engine = create_engine("sqlite+pysqlite:///:memory:", echo=True)
    Base.metadata.create_all(engine)

    with Session(engine) as session, session.begin():
        session.add(User(name="sandy", fullname="Sandy Cheeks"))

    user_table = User.__table__

    with Session(engine) as session:
        sql_rows = session.execute(
            text(
                """
                SELECT id, name, fullname
                FROM user_account
                WHERE name = :name
                """
            ),
            {"name": "sandy"},
        ).all()

        core_rows = session.execute(
            select(user_table).where(user_table.c.name == "sandy")
        ).all()

        orm_users = session.scalars(
            select(User).where(User.name == "sandy")
        ).all()

    sql_names = [row.fullname for row in sql_rows]
    core_names = [row.fullname for row in core_rows]
    orm_names = [user.fullname for user in orm_users]

    assert sql_names == core_names == orm_names == ["Sandy Cheeks"]
    return orm_names


if __name__ == "__main__":
    run()
