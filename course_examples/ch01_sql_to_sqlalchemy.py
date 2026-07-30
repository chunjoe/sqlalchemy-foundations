# 匯入建立引擎、組合查詢與執行手寫 SQL 所需的工具。
from sqlalchemy import create_engine, select, text
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


# 所有 ORM mapped class 都會繼承這個 Declarative Base。
class Base(DeclarativeBase):
    pass


# User 類別對應資料庫中的 user_account 資料表。
class User(Base):
    __tablename__ = "user_account"

    # 型別註記同時描述 Python 屬性與資料表欄位。
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    fullname: Mapped[str]

    # ORM 物件除了保存資料，也可以封裝應用程式需要的行為。
    def display_label(self) -> str:
        return f"{self.fullname} (@{self.name})"


def run() -> list[str]:
    # 建立記憶體內的 SQLite；echo=True 會把實際執行的 SQL 印出來。
    engine = create_engine("sqlite+pysqlite:///:memory:", echo=True)

    # 依照 ORM metadata 建立 user_account 資料表。
    Base.metadata.create_all(engine)

    # begin() 成功時自動 commit，發生例外時自動 rollback。
    with Session(engine) as session, session.begin():
        session.add(User(name="sandy", fullname="Sandy Cheeks"))

    # Core 查詢使用 Table 物件，不直接使用 ORM 類別。
    user_table = User.__table__

    with Session(engine) as session:
        # 視角一：手寫 SQL，以參數字典安全地綁定 :name。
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

        # 視角二：用 Core 的 Table 與 Column 物件組合查詢。
        core_rows = session.execute(
            select(user_table).where(user_table.c.name == "sandy")
        ).all()

        # 視角三：用 ORM mapped class 查詢，scalars() 直接取出 User。
        orm_users = session.scalars(
            select(User).where(User.name == "sandy")
        ).all()

    # 將三種結果都轉成 fullname 清單，方便比較。
    sql_names = [row.fullname for row in sql_rows]
    core_names = [row.fullname for row in core_rows]
    orm_names = [user.fullname for user in orm_users]

    # 三種寫法雖然回傳型態不同，查到的資料應該完全一致。
    assert sql_names == core_names == orm_names == ["Sandy Cheeks"]

    # ORM 查詢得到的是 User，因此能直接使用類別中定義的方法。
    assert orm_users[0].display_label() == "Sandy Cheeks (@sandy)"
    return orm_names


# 直接執行本檔案時才呼叫 run()；被其他模組匯入時不會執行。
if __name__ == "__main__":
    run()
