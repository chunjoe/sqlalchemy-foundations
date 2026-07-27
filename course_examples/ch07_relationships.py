from typing import List

from sqlalchemy import ForeignKey, create_engine, event, select
from sqlalchemy.orm import (
    DeclarativeBase,
    Mapped,
    Session,
    mapped_column,
    relationship,
    selectinload,
)


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "user_account"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    addresses: Mapped[List["Address"]] = relationship(back_populates="user")


class Address(Base):
    __tablename__ = "address"
    id: Mapped[int] = mapped_column(primary_key=True)
    email_address: Mapped[str]
    user_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
    user: Mapped[User] = relationship(back_populates="addresses")


def run() -> tuple[int, int]:
    engine = create_engine("sqlite+pysqlite:///:memory:")
    Base.metadata.create_all(engine)

    with Session(engine) as session, session.begin():
        session.add_all(
            [
                User(
                    name="sandy",
                    addresses=[Address(email_address="sandy@example.com")],
                ),
                User(
                    name="patrick",
                    addresses=[Address(email_address="patrick@example.com")],
                ),
            ]
        )

    select_count = 0

    @event.listens_for(engine, "before_cursor_execute")
    def count_selects(
        _connection: object,
        _cursor: object,
        statement: str,
        _parameters: object,
        _context: object,
        _executemany: bool,
    ) -> None:
        nonlocal select_count
        if statement.lstrip().upper().startswith("SELECT"):
            select_count += 1

    with Session(engine) as session:
        users = session.scalars(select(User).order_by(User.id)).all()
        _ = [user.addresses for user in users]
    lazy_count = select_count

    select_count = 0
    with Session(engine) as session:
        users = session.scalars(
            select(User)
            .options(selectinload(User.addresses))
            .order_by(User.id)
        ).all()
        _ = [user.addresses for user in users]
    eager_count = select_count

    assert (lazy_count, eager_count) == (3, 2)
    return lazy_count, eager_count


if __name__ == "__main__":
    run()

