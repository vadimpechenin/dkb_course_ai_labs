from app.db.core.base import *


class DataSource(Base):
    __tablename__ = "data_sources"

    id = Column(String(50), primary_key=True, autoincrement=False)
    title = Column(String(300), nullable=False)
    source_type = Column(String(50))
    # Учебное пособие / монография / каталог / стандарт
    author = Column(String(200))
    year = Column(Integer)
    page_reference = Column(String(300))
    url = Column(Text)
    notes = Column(Text)