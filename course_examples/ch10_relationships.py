from typing import List

from sqlalchemy import ForeignKey, create_engine, event, select
from sqlalchemy.orm import (
    DeclarativeBase,
    joinedload,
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


def run() -> dict[str, int]:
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
                    addresses=[
                        Address(email_address="patrick@example.com"),
                        Address(email_address="pstar@example.com"),
                    ],
                ),
                User(name="squidward"),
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
        # User.addresses uses lazy loading by default. Each first access below
        # emits one SELECT for that user: 1 parent query + 3 relationship queries.
        _ = [user.addresses for user in users]
    lazy_count = select_count

    select_count = 0
    with Session(engine) as session:
        users = (
            session.scalars(
                select(User)
                .options(joinedload(User.addresses))
                .order_by(User.id)
            )
            # A JOIN repeats each User row for every matching Address row.
            # unique() collapses those rows back into unique User objects.
            .unique()
            .all()
        )
        _ = [user.addresses for user in users]
    joined_count = select_count

    select_count = 0
    with Session(engine) as session:
        users = session.scalars(
            select(User)
            .options(selectinload(User.addresses))
            .order_by(User.id)
        ).all()
        _ = [user.addresses for user in users]
    selectin_count = select_count

    counts = {
        "lazy": lazy_count,
        "joinedload": joined_count,
        "selectinload": selectin_count,
    }
    assert counts == {"lazy": 4, "joinedload": 1, "selectinload": 2}
    return counts


if __name__ == "__main__":
    print(run())
