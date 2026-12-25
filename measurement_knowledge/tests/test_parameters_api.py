def test_list_parameter_types(client):
    res = client.get("/api/parameters/types")
    assert res.status_code == 200
    types = res.json()
    assert len(types) >= 10
    assert {"code", "name", "parameter_group", "unit_id"} <= set(types[0])
    assert {"OUTER_DIAMETER", "INNER_DIAMETER", "LENGTH"} <= {
        item["code"] for item in types
    }


def test_get_parameter_type(client):
    parameter_type = client.get("/api/parameters/types").json()[0]
    res = client.get(f"/api/parameters/types/{parameter_type['id']}")
    assert res.status_code == 200
    assert res.json()["code"] == parameter_type["code"]


def test_get_parameter_type_not_found(client):
    res = client.get("/api/parameters/types/unknown")
    assert res.status_code == 404
