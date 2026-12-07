import uuid

import pytest

from app.services.draw import NotEnoughMembers, draw_cycle


def test_cycle_guarantees() -> None:
    for i in range(1000):
        n = 3 + i % 48  # sizes 3..50
        ids = [uuid.uuid4() for _ in range(n)]
        pairs = draw_cycle(ids)
        assert set(pairs) == set(ids)  # everyone gives once
        assert set(pairs.values()) == set(ids)  # everyone receives once
        assert all(g != r for g, r in pairs.items())
        current, steps = ids[0], 0
        while True:
            current = pairs[current]
            steps += 1
            if current == ids[0]:
                break
        assert steps == n  # a single cycle


@pytest.mark.parametrize("n", [0, 1, 2])
def test_too_few_members(n: int) -> None:
    with pytest.raises(NotEnoughMembers):
        draw_cycle([uuid.uuid4() for _ in range(n)])
