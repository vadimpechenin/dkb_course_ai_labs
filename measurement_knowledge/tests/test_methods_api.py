def test_list_methods(client):
    res = client.get("/api/methods")
    assert res.status_code == 200
    methods = res.json()
    assert len(methods) >= 5
    assert {"code", "name", "contact_type"} <= set(methods[0])
    assert {"CMM_TOUCH", "OPTICAL_3D"} <= {item["code"] for item in methods}
