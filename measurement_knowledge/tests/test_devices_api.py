def test_list_devices(client):
    res = client.get("/api/devices")
    assert res.status_code == 200
    devices = res.json()
    assert len(devices) >= 20
    assert {"id", "code", "name", "category_id", "method_id"} <= set(devices[0])


def test_list_devices_filter_by_category(client):
    device = client.get("/api/devices").json()[0]
    res = client.get("/api/devices", params={"category_id": device["category_id"]})
    assert res.status_code == 200
    filtered = res.json()
    assert filtered
    assert all(item["category_id"] == device["category_id"] for item in filtered)


def test_list_devices_filter_by_method(client):
    device = client.get("/api/devices").json()[0]
    res = client.get("/api/devices", params={"method_id": device["method_id"]})
    assert res.status_code == 200
    filtered = res.json()
    assert filtered
    assert all(item["method_id"] == device["method_id"] for item in filtered)


def test_list_device_categories(client):
    res = client.get("/api/devices/categories")
    assert res.status_code == 200
    categories = res.json()
    assert len(categories) >= 5
    assert {"code", "name"} <= set(categories[0])


def test_get_device(client):
    device = client.get("/api/devices").json()[0]
    res = client.get(f"/api/devices/{device['id']}")
    assert res.status_code == 200
    detail = res.json()
    assert detail["code"] == device["code"]
    assert len(detail["capabilities"]) >= 1


def test_list_device_capabilities(client):
    device = client.get("/api/devices").json()[0]
    res = client.get(f"/api/devices/{device['id']}/capabilities")
    assert res.status_code == 200
    capabilities = res.json()
    assert capabilities
    assert all(item["device_id"] == device["id"] for item in capabilities)
    assert all("parameter_type_id" in item for item in capabilities)


def test_get_device_not_found(client):
    res = client.get("/api/devices/unknown")
    assert res.status_code == 404


def test_list_device_capabilities_not_found(client):
    res = client.get("/api/devices/unknown/capabilities")
    assert res.status_code == 404
