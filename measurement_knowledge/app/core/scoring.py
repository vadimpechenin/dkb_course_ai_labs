"""Правила оценивания ответов студентов.

Итоговая оценка попытки — 100 баллов, распределённые поровну между требованиями
задания; остаток округления добавляется последнему требованию, чтобы сумма долей
была ровно 100.00. Верный ответ даёт полную долю требования, неверный — 0.
Итоговая оценка завершённой попытки равна сумме баллов за ответы.
"""
from decimal import ROUND_HALF_UP, Decimal

MAX_SCORE = Decimal("100.00")


def requirement_shares(count: int) -> list[Decimal]:
    """Доли баллов за требования задания (сумма ровно 100.00)."""
    if count <= 0:
        return []
    base = (MAX_SCORE / count).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    shares = [base] * count
    shares[-1] = MAX_SCORE - base * (count - 1)
    return shares


def answer_score(share: Decimal, is_correct: bool) -> Decimal:
    return share if is_correct else Decimal("0.00")
