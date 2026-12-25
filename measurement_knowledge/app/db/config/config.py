"""Константы БД. Строка подключения хранится в backend/.env и читается через app.core.config."""
from app.db.config.namesOfTables import NamesOfTables

nameOfDataBase = "mk"

namesOfTables = NamesOfTables()
