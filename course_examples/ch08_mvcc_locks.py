import os
from threading import Barrier, Thread
from typing import Any, Callable

from sqlalchemy import (
    Column,
    Integer,
    MetaData,
    String,
    Table,
    create_engine,
    insert,
    select,
    update,
)
from sqlalchemy.engine import Engine
from sqlalchemy.exc import DBAPIError


metadata = MetaData()
account = Table(
    "course_account",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("owner", String(50), nullable=False),
    Column("balance", Integer, nullable=False),
)


def reset_balance(engine: Engine, value: int = 100) -> None:
    with engine.begin() as connection:
        connection.execute(account.delete())
        connection.execute(insert(account).values(id=1, owner="sandy", balance=value))


def snapshot_visibility(engine: Engine, isolation_level: str) -> tuple[int, int, int]:
    reset_balance(engine)
    reader_engine = engine.execution_options(isolation_level=isolation_level)

    with reader_engine.connect() as reader:
        reader_transaction = reader.begin()
        first = reader.scalar(select(account.c.balance).where(account.c.id == 1))

        with engine.begin() as writer:
            writer.execute(
                update(account)
                .where(account.c.id == 1)
                .values(balance=account.c.balance + 20)
            )

        second = reader.scalar(select(account.c.balance).where(account.c.id == 1))
        reader_transaction.commit()

    with engine.connect() as connection:
        after_new_transaction = connection.scalar(
            select(account.c.balance).where(account.c.id == 1)
        )

    return first, second, after_new_transaction


def run_two_workers(worker: Callable[[Engine, Barrier], None], engine: Engine) -> None:
    barrier = Barrier(2)
    errors: list[BaseException] = []

    def guarded_worker() -> None:
        try:
            worker(engine, barrier)
        except BaseException as error:  # re-raised in the calling test thread
            errors.append(error)

    threads = [Thread(target=guarded_worker), Thread(target=guarded_worker)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()

    if errors:
        raise errors[0]


def lost_update(engine: Engine) -> int:
    reset_balance(engine)

    def worker(worker_engine: Engine, barrier: Barrier) -> None:
        with worker_engine.begin() as connection:
            current = connection.scalar(
                select(account.c.balance).where(account.c.id == 1)
            )
            barrier.wait()
            connection.execute(
                update(account).where(account.c.id == 1).values(balance=current + 10)
            )

    run_two_workers(worker, engine)
    with engine.connect() as connection:
        return connection.scalar(select(account.c.balance).where(account.c.id == 1))


def atomic_update(engine: Engine) -> int:
    reset_balance(engine)

    def worker(worker_engine: Engine, barrier: Barrier) -> None:
        barrier.wait()
        with worker_engine.begin() as connection:
            connection.execute(
                update(account)
                .where(account.c.id == 1)
                .values(balance=account.c.balance + 10)
            )

    run_two_workers(worker, engine)
    with engine.connect() as connection:
        return connection.scalar(select(account.c.balance).where(account.c.id == 1))


def row_lock_nowait(engine: Engine) -> tuple[bool, int]:
    reset_balance(engine)
    locked_statement = (
        select(account.c.balance)
        .where(account.c.id == 1)
        .with_for_update()
    )
    nowait_statement = locked_statement.with_for_update(nowait=True)

    with engine.connect() as holder, engine.connect() as contender:
        holder_transaction = holder.begin()
        locked_value = holder.scalar(locked_statement)

        contender_transaction = contender.begin()
        lock_failed = False
        try:
            contender.scalar(nowait_statement)
        except DBAPIError:
            lock_failed = True
            contender_transaction.rollback()
        else:
            contender_transaction.commit()

        holder_transaction.commit()

        with contender.begin():
            retry_value = contender.scalar(nowait_statement)

    assert locked_value == 100
    return lock_failed, retry_value


def run(database_url: str | None = None) -> dict[str, Any]:
    url = database_url or os.environ["COURSE_POSTGRES_URL"]
    engine = create_engine(url, pool_size=4, max_overflow=0)
    metadata.drop_all(engine, checkfirst=True)
    metadata.create_all(engine)

    try:
        read_committed = snapshot_visibility(engine, "READ COMMITTED")
        repeatable_read = snapshot_visibility(engine, "REPEATABLE READ")
        naive_balance = lost_update(engine)
        atomic_balance = atomic_update(engine)
        lock_failed, retry_value = row_lock_nowait(engine)
    finally:
        metadata.drop_all(engine, checkfirst=True)
        engine.dispose()

    assert read_committed == (100, 120, 120)
    assert repeatable_read == (100, 100, 120)
    assert naive_balance == 110
    assert atomic_balance == 120
    assert lock_failed is True
    assert retry_value == 100

    return {
        "read_committed": read_committed,
        "repeatable_read": repeatable_read,
        "lost_update": naive_balance,
        "atomic_update": atomic_balance,
        "nowait_failed": lock_failed,
    }
