def _matched_rule_codes(payload):
    return {
        rule["rule_code"]
        for item in payload["items"]
        for rule in item["matched_rules"]
    }


def test_list_recommendations(client):
    res = client.get("/api/recommendations")
    assert res.status_code == 200
    recommendations = res.json()
    assert len(recommendations) >= 10
    assert {"rule_id", "device_id", "rule_code", "device_code"} <= set(
        recommendations[0]
    )


def test_list_recommendations_filter_by_rule(client):
    recommendation = client.get("/api/recommendations").json()[0]
    res = client.get(
        "/api/recommendations", params={"rule_id": recommendation["rule_id"]}
    )
    assert res.status_code == 200
    filtered = res.json()
    assert filtered
    assert all(
        item["rule_id"] == recommendation["rule_id"] for item in filtered
    )


def test_list_recommendations_unknown_rule(client):
    res = client.get("/api/recommendations", params={"rule_id": "unknown"})
    assert res.status_code == 200
    assert res.json() == []


def test_expert_recommend(client, blade_part_id):
    res = client.post("/api/expert/recommend", json={"part_id": blade_part_id})
    assert res.status_code == 200
    payload = res.json()
    assert payload["part_code"] == "P-CB-01"
    assert len(payload["items"]) >= 5

    for item in payload["items"]:
        ranks = [rec["recommendation_rank"] for rec in item["recommendations"]]
        assert ranks == list(range(1, len(ranks) + 1))

    assert any(item["recommendations"] for item in payload["items"])


def test_expert_recommend_without_alternatives(client, blade_part_id):
    res = client.post(
        "/api/expert/recommend",
        json={"part_id": blade_part_id, "include_alternatives": False},
    )
    assert res.status_code == 200
    recommendations = [
        rec
        for item in res.json()["items"]
        for rec in item["recommendations"]
    ]
    assert recommendations
    assert all(rec["recommendation_type"] == "PRIMARY" for rec in recommendations)


def test_expert_recommend_single_parameter(client, blade_part_id):
    parameters = client.get(f"/api/parts/{blade_part_id}/parameters").json()
    parameter = parameters[0]

    res = client.post(
        "/api/expert/recommend",
        json={"part_id": blade_part_id, "part_parameter_ids": [parameter["id"]]},
    )
    assert res.status_code == 200
    items = res.json()["items"]
    assert len(items) == 1
    assert items[0]["part_parameter_id"] == parameter["id"]


def test_expert_recommend_uses_request_context(client, shaft_part_id):
    without_context = client.post(
        "/api/expert/recommend", json={"part_id": shaft_part_id}
    )
    with_context = client.post(
        "/api/expert/recommend",
        json={"part_id": shaft_part_id, "context": {"rotation_available": True}},
    )
    assert without_context.status_code == 200
    assert with_context.status_code == 200
    assert "R10" not in _matched_rule_codes(without_context.json())
    assert "R10" in _matched_rule_codes(with_context.json())


def test_expert_recommend_unknown_part(client):
    res = client.post("/api/expert/recommend", json={"part_id": "unknown"})
    assert res.status_code == 404


def test_expert_recommend_unknown_parameter(client, blade_part_id):
    res = client.post(
        "/api/expert/recommend",
        json={"part_id": blade_part_id, "part_parameter_ids": ["unknown"]},
    )
    assert res.status_code == 404
