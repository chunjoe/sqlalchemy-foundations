from typing import List

from sqlalchemy import (
    ForeignKey,
    MetaData,
    String,
    UniqueConstraint,
    create_engine,
    inspect,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    metadata = MetaData(
        naming_convention={
            "ix": "ix_%(column_0_label)s",
            "uq": "uq_%(table_name)s_%(column_0_name)s",
            "ck": "ck_%(table_name)s_%(constraint_name)s",
            "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
            "pk": "pk_%(table_name)s",
        }
    )


class User(Base):
    __tablename__ = "user_account"
    __table_args__ = (UniqueConstraint("name"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(50))
    fullname: Mapped[str | None] = mapped_column(String(100))
    # 一位 User 可以有多個 Address；"user" 指向 Address.user。
    addresses: Mapped[List["Address"]] = relationship(back_populates="user")


class Address(Base):
    __tablename__ = "address"

    id: Mapped[int] = mapped_column(primary_key=True)
    email_address: Mapped[str] = mapped_column(String(200), unique=True)
    # 這是實際存在於資料庫中的外鍵欄位。
    user_id: Mapped[int] = mapped_column(ForeignKey("user_account.id"))
    # 每個 Address 屬於一位 User；"addresses" 指回 User.addresses。
    user: Mapped[User] = relationship(back_populates="addresses")


def run() -> dict[str, object]:
    engine = create_engine("sqlite+pysqlite:///:memory:", echo=True)
    Base.metadata.create_all(engine)

    inspector = inspect(engine)
    tables = inspector.get_table_names()
    user_columns = {
        column["name"]: column["nullable"]
        for column in inspector.get_columns("user_account")
    }
    address_foreign_keys = inspector.get_foreign_keys("address")
    unique_names = {
        constraint["name"]
        for table_name in tables
        for constraint in inspector.get_unique_constraints(table_name)
    }

    assert tables == ["address", "user_account"]
    assert user_columns == {"id": False, "name": False, "fullname": True}
    assert address_foreign_keys[0]["name"] == "fk_address_user_id_user_account"
    assert unique_names == {
        "uq_address_email_address",
        "uq_user_account_name",
    }

    return {
        "tables": tables,
        "user_columns": user_columns,
        "foreign_key": address_foreign_keys[0]["name"],
        "unique_constraints": sorted(unique_names),
    }


if __name__ == "__main__":
    run()
