def test_list_parts(client):
    res = client.get("/api/parts")
    assert res.status_code == 200
    parts = res.json()
    assert len(parts) >= 10
    assert {"id", "code", "name", "part_type_id"} <= set(parts[0])


def test_list_parts_filter_by_part_type(client):
    part = client.get("/api/parts").json()[0]
    res = client.get("/api/parts", params={"part_type_id": part["part_type_id"]})
    assert res.status_code == 200
    filtered = res.json()
    assert filtered
    assert all(item["part_type_id"] == part["part_type_id"] for item in filtered)


def test_get_part(client):
    part = client.get("/api/parts").json()[0]
    res = client.get(f"/api/parts/{part['id']}")
    assert res.status_code == 200
    assert res.json()["code"] == part["code"]


def test_get_part_not_found(client):
    res = client.get("/api/parts/unknown")
    assert res.status_code == 404


def test_list_part_parameters(client, blade_part_id):
    res = client.get(f"/api/parts/{blade_part_id}/parameters")
    assert res.status_code == 200
    parameters = res.json()
    assert len(parameters) >= 5
    assert all(item["part_id"] == blade_part_id for item in parameters)


def test_list_part_parameters_not_found(client):
    res = client.get("/api/parts/unknown/parameters")
    assert res.status_code == 404
