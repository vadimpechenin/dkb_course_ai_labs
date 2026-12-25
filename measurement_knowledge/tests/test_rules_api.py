def test_list_rules(client):
    res = client.get("/api/rules")
    assert res.status_code == 200
    rules = res.json()
    assert len(rules) >= 10
    assert {"R01", "R17"} <= {item["code"] for item in rules}
    assert all(isinstance(item["conditions"], list) for item in rules)
    assert all(isinstance(item["recommendations"], list) for item in rules)
    assert any(item["conditions"] for item in rules)


def test_get_rule(client):
    rule = next(
        item
        for item in client.get("/api/rules").json()
        if item["conditions"] and item["recommendations"]
    )
    res = client.get(f"/api/rules/{rule['id']}")
    assert res.status_code == 200
    detail = res.json()
    assert detail["code"] == rule["code"]
    assert len(detail["conditions"]) == len(rule["conditions"])
    assert len(detail["recommendations"]) == len(rule["recommendations"])


def test_get_rule_not_found(client):
    res = client.get("/api/rules/unknown")
    assert res.status_code == 404
