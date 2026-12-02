import random
import time
import uuid

TIME_LIMIT = 5.0

_active = {}


def start_qte():
    qte_id = uuid.uuid4().hex
    combo = [random.choice("WASD") for _ in range(4)]
    _active[qte_id] = (combo, time.monotonic())
    return {"id": qte_id, "combo": combo, "time_limit": TIME_LIMIT}


def check_qte(qte_id, keys):
    if qte_id not in _active:
        return {"result": "invalid"}

    combo, start = _active.pop(qte_id) 
    elapsed = time.monotonic() - start

    if elapsed > TIME_LIMIT:
        return {"result": "timeout"}
    if [k.upper() for k in keys] != combo:
        return {"result": "fail"}
    return {"result": "success", "time": round(elapsed, 2)}