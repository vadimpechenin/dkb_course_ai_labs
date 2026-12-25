def test_list_units(client):
    res = client.get("/api/units")
    assert res.status_code == 200
    units = res.json()
    assert len(units) >= 5
    assert {"code", "symbol"} <= set(units[0])
    assert {"MM", "UM"} <= {item["code"] for item in units}


def test_list_part_types(client):
    res = client.get("/api/part-types")
    assert res.status_code == 200
    part_types = res.json()
    assert len(part_types) >= 5
    assert {"BLADE", "HOUSING"} <= {item["code"] for item in part_types}
