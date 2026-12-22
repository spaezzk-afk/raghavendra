"""Public health and Clerk configuration endpoint checks."""

import os

import pytest
import requests


BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")
if not BASE_URL:
    pytest.skip("REACT_APP_BACKEND_URL is not configured", allow_module_level=True)
BASE_URL = BASE_URL.rstrip("/")


def test_api_root_is_available():
    response = requests.get(f"{BASE_URL}/api/", timeout=15)
    assert response.status_code == 200
    assert response.json() == {"message": "Hello World"}


def test_clerk_config_is_enabled():
    response = requests.get(f"{BASE_URL}/api/clerk/config", timeout=15)
    assert response.status_code == 200
    data = response.json()
    assert data["enabled"] is True
    assert data["publishable_key"].startswith("pk_")


def test_status_collection_returns_valid_shape_without_mutation():
    response = requests.get(f"{BASE_URL}/api/status?limit=5", timeout=15)
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    for item in data:
        assert "id" in item and "client_name" in item and "timestamp" in item
        assert "_id" not in item