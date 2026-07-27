from sqlalchemy import create_engine, select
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

    statement = select(User).where(User.name == "sandy")
    with Session(engine) as session:
        names = [user.fullname for user in session.scalars(statement)]

    assert names == ["Sandy Cheeks"]
    return names


if __name__ == "__main__":
    run()

