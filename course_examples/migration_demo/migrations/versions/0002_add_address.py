"""add address

Revision ID: 0002
Revises: 0001
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# 這些識別值把本檔接到 Alembic 的 revision chain：
# 0002 的上一版是 0001；branch_labels 與 depends_on 在本例都不需要設定。
revision: str = "0002"
down_revision: Union[str, Sequence[str], None] = "0001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


# upgrade() 與 downgrade() 是 Alembic 規定的標準函式名稱，不是任意命名。
# 執行 alembic upgrade 時，Alembic 會自動呼叫 upgrade()。
def upgrade() -> None:
    # 從 0001 升到 0002：建立 Address 資料表及其外鍵。
    op.create_table(
        "address",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("email_address", sa.String(length=200), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["user_account.id"],
            name=op.f("fk_address_user_id_user_account"),
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_address")),
        sa.UniqueConstraint(
            "email_address",
            name=op.f("uq_address_email_address"),
        ),
    )


# 執行 alembic downgrade 時，Alembic 會自動呼叫 downgrade()。
def downgrade() -> None:
    # 從 0002 退回 0001：撤銷 upgrade() 建立的 Address 資料表。
    op.drop_table("address")
