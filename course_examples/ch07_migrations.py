from pathlib import Path
from tempfile import TemporaryDirectory
from typing import Any

from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, inspect, text


# Alembic 設定檔與 revisions 都放在這個示範目錄中。
DEMO_ROOT = Path(__file__).with_name("migration_demo")


def alembic_config(database_url: str) -> Config:
    """建立只供這次驗證使用的 Alembic 設定。"""
    # 先讀取範例專案的 alembic.ini，再覆寫兩個與執行環境有關的設定。
    config = Config(str(DEMO_ROOT / "alembic.ini"))
    # 使用絕對路徑，避免從不同工作目錄執行時找不到 migration scripts。
    config.set_main_option("script_location", str(DEMO_ROOT / "migrations"))
    # 每次 run() 都會建立新的暫存資料庫，因此不能沿用 ini 裡的固定 URL。
    config.set_main_option("sqlalchemy.url", database_url)
    return config


def schema_snapshot(database_url: str) -> dict[str, Any]:
    """讀回目前的資料表、revision 與外鍵，供後面的 assert 驗證。"""
    engine = create_engine(database_url)
    inspector = inspect(engine)

    # alembic_version 是 Alembic 自己的版本紀錄表，不算應用程式 schema。
    tables = sorted(
        table for table in inspector.get_table_names() if table != "alembic_version"
    )

    # 全新的資料庫還沒有 alembic_version；套用 migration 後才讀取目前 revision。
    revision = None
    if "alembic_version" in inspector.get_table_names():
        with engine.connect() as connection:
            revision = connection.scalar(text("SELECT version_num FROM alembic_version"))

    # Address 尚未建立（0001 或 downgrade 後）時，外鍵清單應該是空的。
    foreign_keys = (
        inspector.get_foreign_keys("address") if "address" in tables else []
    )

    # 這個 Engine 只用來反查一次 schema，用完立即釋放連線資源。
    engine.dispose()
    return {
        "tables": tables,
        "revision": revision,
        "foreign_keys": foreign_keys,
    }


def run() -> dict[str, Any]:
    # 暫存目錄離開 with 區塊就會自動刪除，不會在專案留下 course.db。
    with TemporaryDirectory(prefix="sqlalchemy-migration-") as temp_dir:
        database_path = Path(temp_dir) / "course.db"
        database_url = f"sqlite:///{database_path}"
        config = alembic_config(database_url)

        # 第一站：只升到 0001，此時應該只有第一版的 User 資料表。
        command.upgrade(config, "0001")
        first_revision = schema_snapshot(database_url)

        # 第二站：升到最新的 0002，加入 Address 資料表與指向 User 的外鍵。
        command.upgrade(config, "head")
        head_revision = schema_snapshot(database_url)

        # 第三站：退回一版，確認 downgrade() 確實移除 Address。
        command.downgrade(config, "-1")
        downgraded = schema_snapshot(database_url)

        # 第四站：再次升到最新版，驗證同一條 migration path 可以重複執行。
        command.upgrade(config, "head")
        restored = schema_snapshot(database_url)

        # 比較最新 Model 與目前 schema；若仍有未建立 revision 的差異便會報錯。
        command.check(config)

    # 每一站同時檢查「實際 schema」與 alembic_version，避免只更新版本號，
    # 卻沒有真正建立或移除資料表。
    assert first_revision["tables"] == ["user_account"]
    assert first_revision["revision"] == "0001"

    assert head_revision["tables"] == ["address", "user_account"]
    assert head_revision["revision"] == "0002"
    # 除了 Address 存在，也要確認 user_id 真正參照 user_account。
    assert head_revision["foreign_keys"][0]["referred_table"] == "user_account"

    assert downgraded["tables"] == ["user_account"]
    assert downgraded["revision"] == "0001"

    assert restored["tables"] == ["address", "user_account"]
    assert restored["revision"] == "0002"

    # 回傳各階段快照，讓測試或讀者可以進一步查看完整結果。
    return {
        "first_revision": first_revision,
        "head_revision": head_revision,
        "downgraded": downgraded,
        "restored": restored,
    }
