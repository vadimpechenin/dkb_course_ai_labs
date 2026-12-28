from app.db.core.base import *


class User(Base):
    __tablename__ = "users"

    id = Column(String(50), primary_key=True, autoincrement=False)
    username = Column(String(100), unique=True, nullable=False)
    full_name = Column(String(200), nullable=False)

    role = Column(String(30), default="STUDENT", nullable=False, index=True)
    # STUDENT / TEACHER / ADMIN

    password_hash = Column(Text, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)