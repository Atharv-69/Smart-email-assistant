from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_read_main():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
    assert "service" in response.json()

def test_get_templates():
    response = client.get("/api/email/templates")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) > 0
    assert response.json()[0]["id"] == "internship_app"

def test_get_settings():
    response = client.get("/api/settings")
    assert response.status_code == 200
    assert "settings" in response.json()
    assert "available_models" in response.json()
