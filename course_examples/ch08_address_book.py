from typing import List

from sqlalchemy import ForeignKey, create_engine, select
from sqlalchemy.orm import (
    DeclarativeBase,
    Mapped,
    Session,
    mapped_column,
    relationship,
    selectinload,
    sessionmaker,
)


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "user_account"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    addresses: Mapped[List["Address"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )


class Address(Base):
    __tablename__ = "address"
    id: Mapped[int] = mapped_column(primary_key=True)
    email_address: Mapped[str]
    user_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
    user: Mapped[User] = relationship(back_populates="addresses")


engine = create_engine("sqlite+pysqlite:///:memory:", echo=True)
SessionFactory = sessionmaker(engine)


def create_user(name: str, email: str) -> int:
    with SessionFactory.begin() as session:
        user = User(name=name, addresses=[Address(email_address=email)])
        session.add(user)
        session.flush()
        return user.id


def list_users() -> list[User]:
    with SessionFactory() as session:
        statement = select(User).options(selectinload(User.addresses))
        return list(session.scalars(statement))


def run() -> list[str]:
    Base.metadata.create_all(engine)
    create_user("sandy", "sandy@example.com")
    users = list_users()
    names = [user.name for user in users]
    assert names == ["sandy"]
    return names


if __name__ == "__main__":
    run()

