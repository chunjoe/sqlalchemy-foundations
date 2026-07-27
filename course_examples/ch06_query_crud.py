from sqlalchemy import ForeignKey, create_engine, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "user_account"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]


class Address(Base):
    __tablename__ = "address"
    id: Mapped[int] = mapped_column(primary_key=True)
    email_address: Mapped[str]
    user_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"))


def run() -> list[tuple[str, int]]:
    engine = create_engine("sqlite+pysqlite:///:memory:", echo=True)
    Base.metadata.create_all(engine)

    with Session(engine) as session, session.begin():
        sandy = User(name="sandy")
        patrick = User(name="patrick")
        session.add_all([sandy, patrick])
        session.flush()
        session.add_all(
            [
                Address(email_address="sandy@example.com", user_id=sandy.id),
                Address(email_address="sandy@work.test", user_id=sandy.id),
            ]
        )

    statement = (
        select(User.name, func.count(Address.id).label("address_count"))
        .join(Address)
        .group_by(User.name)
        .having(func.count(Address.id) > 1)
        .order_by(User.name)
    )
    with Session(engine) as session:
        rows = list(session.execute(statement))

    assert rows == [("sandy", 2)]
    return rows


if __name__ == "__main__":
    run()

