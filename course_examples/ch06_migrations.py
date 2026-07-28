from pathlib import Path
from tempfile import TemporaryDirectory
from typing import Any

from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, inspect, text


DEMO_ROOT = Path(__file__).with_name("migration_demo")


def alembic_config(database_url: str) -> Config:
    config = Config(str(DEMO_ROOT / "alembic.ini"))
    config.set_main_option("script_location", str(DEMO_ROOT / "migrations"))
    config.set_main_option("sqlalchemy.url", database_url)
    return config


def schema_snapshot(database_url: str) -> dict[str, Any]:
    engine = create_engine(database_url)
    inspector = inspect(engine)
    tables = sorted(
        table for table in inspector.get_table_names() if table != "alembic_version"
    )
    revision = None
    if "alembic_version" in inspector.get_table_names():
        with engine.connect() as connection:
            revision = connection.scalar(text("SELECT version_num FROM alembic_version"))

    foreign_keys = (
        inspector.get_foreign_keys("address") if "address" in tables else []
    )
    engine.dispose()
    return {
        "tables": tables,
        "revision": revision,
        "foreign_keys": foreign_keys,
    }


def run() -> dict[str, Any]:
    with TemporaryDirectory(prefix="sqlalchemy-migration-") as temp_dir:
        database_path = Path(temp_dir) / "course.db"
        database_url = f"sqlite:///{database_path}"
        config = alembic_config(database_url)

        command.upgrade(config, "0001")
        first_revision = schema_snapshot(database_url)

        command.upgrade(config, "head")
        head_revision = schema_snapshot(database_url)

        command.downgrade(config, "-1")
        downgraded = schema_snapshot(database_url)

        command.upgrade(config, "head")
        restored = schema_snapshot(database_url)

        # 與 autogenerate 使用相同的比較流程，但不產生新 revision。
        command.check(config)

    assert first_revision["tables"] == ["user_account"]
    assert first_revision["revision"] == "0001"
    assert head_revision["tables"] == ["address", "user_account"]
    assert head_revision["revision"] == "0002"
    assert head_revision["foreign_keys"][0]["referred_table"] == "user_account"
    assert downgraded["tables"] == ["user_account"]
    assert downgraded["revision"] == "0001"
    assert restored["tables"] == ["address", "user_account"]
    assert restored["revision"] == "0002"

    return {
        "first_revision": first_revision,
        "head_revision": head_revision,
        "downgraded": downgraded,
        "restored": restored,
    }
