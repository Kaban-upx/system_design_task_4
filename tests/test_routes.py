import pytest
from httpx import AsyncClient
from bson import ObjectId


@pytest.mark.asyncio
async def test_create_route_success(async_client: AsyncClient, valid_route_data: dict):
    """✅ Создание маршрута — успех"""
    response = await async_client.post("/api/routes", json=valid_route_data)

    assert response.status_code == 201
    data = response.json()

    assert "id" in data
    # Проверяем плоскую структуру
    assert data["from_city"] == valid_route_data["from_city"]
    assert data["to_city"] == valid_route_data["to_city"]
    assert data["distance_km"] == valid_route_data["distance_km"]


@pytest.mark.asyncio
async def test_create_route_invalid_coordinates(async_client: AsyncClient):
    """❌ Создание маршрута с невалидными координатами"""
    invalid_data = {
        "from_city": "Москва",
        "from_address": "Центр",
        "from_coordinates": "not-a-list",
        "to_city": "Питер",
        "to_address": "Центр",
        "to_coordinates": [30.3, 59.9],
        "distance_km": 700,
        "estimated_duration_min": 480
    }

    response = await async_client.post("/api/routes", json=invalid_data)
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_get_user_routes_empty(async_client: AsyncClient):
    """✅ Получение маршрутов пользователя — пусто"""
    fake_user_id = "507f1f77bcf86cd799439011"
    response = await async_client.get(f"/api/routes/user/{fake_user_id}")

    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)


@pytest.mark.asyncio
async def test_get_user_routes_with_data(async_client: AsyncClient, valid_route_data: dict):
    """✅ Получение маршрутов пользователя — есть данные"""
    # Создаём маршрут
    create_resp = await async_client.post("/api/routes", json=valid_route_data)
    assert create_resp.status_code == 201

    # Получаем маршруты для дефолтного user_id
    default_user_id = "507f1f77bcf86cd799439011"
    response = await async_client.get(f"/api/routes/user/{default_user_id}")

    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    assert data[0]["from_city"] == valid_route_data["from_city"]