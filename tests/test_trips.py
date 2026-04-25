import pytest
from httpx import AsyncClient
from bson import ObjectId


@pytest.mark.asyncio
async def test_create_trip_success(async_client: AsyncClient):
    """✅ Создание поездки — успех"""
    # 1. Создаём маршрут
    route_resp = await async_client.post("/api/routes", json={
        "from_city": "Москва", "from_address": "Киевская", "from_coordinates": [37.5, 55.7],
        "to_city": "Питер", "to_address": "Московская", "to_coordinates": [30.3, 59.9],
        "distance_km": 700, "estimated_duration_min": 480
    })
    assert route_resp.status_code == 201
    route_id = route_resp.json()["id"]

    # 2. Создаём поездку (плоские поля, не объект!)
    trip_resp = await async_client.post("/api/trips", json={
        "route_id": route_id,
        "departure_time": "2024-07-01T08:00:00Z",
        "seats_total": 4,
        "price_per_seat": 1500,
        "car_info": {
            "brand": "Toyota", "model": "Camry",
            "license_plate": "A123BV777", "year": 2022
        },
        "status": "scheduled"
    })

    assert trip_resp.status_code == 201, f"Response: {trip_resp.json()}"
    data = trip_resp.json()

    assert "id" in data
    assert data["seats_total"] == 4
    assert data["seats_available"] == 4


@pytest.mark.asyncio
async def test_create_trip_invalid_route_id(async_client: AsyncClient):
    """❌ Создание поездки с несуществующим route_id"""
    trip_resp = await async_client.post("/api/trips", json={
        "route_id": "000000000000000000000000",
        "departure_time": "2024-07-01T08:00:00Z",
        "seats_total": 4,
        "price_per_seat": 1500,
        "car_info": {"brand": "Toyota", "model": "Camry", "license_plate": "A123BV777", "year": 2022},
        "status": "scheduled"
    })
    # Может быть 404 (не найден) или 422 (невалидный ObjectId)
    assert trip_resp.status_code in [404, 422]


@pytest.mark.asyncio
async def test_add_passenger_success(async_client: AsyncClient):
    """✅ Добавление пассажира к поездке"""
    # 1. Создаём маршрут
    route_resp = await async_client.post("/api/routes", json={
        "from_city": "Москва", "from_address": "Киевская", "from_coordinates": [37.5, 55.7],
        "to_city": "Питер", "to_address": "Московская", "to_coordinates": [30.3, 59.9],
        "distance_km": 700, "estimated_duration_min": 480
    })
    route_id = route_resp.json()["id"]

    # 2. Создаём поездку
    trip_resp = await async_client.post("/api/trips", json={
        "route_id": route_id, "departure_time": "2024-07-01T08:00:00Z",
        "seats_total": 4, "price_per_seat": 1500,
        "car_info": {"brand": "Toyota", "model": "Camry", "license_plate": "A123BV777", "year": 2022},
        "status": "scheduled"
    })
    trip_id = trip_resp.json()["id"]

    # 3. Создаём пользователя
    user_resp = await async_client.post("/api/users", json={
        "login": f"passenger_{ObjectId()}", "password": "Pass123456",
        "first_name": "Пасс", "last_name": "Ажир"
    })
    user_id = user_resp.json()["id"]

    # 4. Добавляем пассажира (плоские поля!)
    response = await async_client.post(
        f"/api/trips/{trip_id}/passengers",
        json={"user_id": user_id, "seats_count": 2}
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Passenger added successfully"

    # 5. Проверяем уменьшение мест
    trip_check = await async_client.get(f"/api/trips/{trip_id}")
    assert trip_check.json()["seats_available"] == 2


@pytest.mark.asyncio
async def test_add_passenger_not_enough_seats(async_client: AsyncClient):
    """❌ Добавление пассажира, когда мест не хватает"""
    # Создаём маршрут и поездку с 1 местом
    route_resp = await async_client.post("/api/routes", json={
        "from_city": "Москва", "from_address": "Киевская", "from_coordinates": [37.5, 55.7],
        "to_city": "Питер", "to_address": "Московская", "to_coordinates": [30.3, 59.9],
        "distance_km": 700, "estimated_duration_min": 480
    })
    trip_resp = await async_client.post("/api/trips", json={
        "route_id": route_resp.json()["id"], "departure_time": "2024-07-01T08:00:00Z",
        "seats_total": 1, "price_per_seat": 1500,
        "car_info": {"brand": "Toyota", "model": "Camry", "license_plate": "A123BV777", "year": 2022},
        "status": "scheduled"
    })
    trip_id = trip_resp.json()["id"]

    # Пытаемся забронировать 2 места
    response = await async_client.post(
        f"/api/trips/{trip_id}/passengers",
        json={"user_id": "507f1f77bcf86cd799439011", "seats_count": 2}
    )

    assert response.status_code == 400
    assert "Not enough seats" in response.json()["detail"]


@pytest.mark.asyncio
async def test_get_trip_info(async_client: AsyncClient):
    """✅ Получение информации о поездке"""
    # Создаём маршрут и поездку
    route_resp = await async_client.post("/api/routes", json={
        "from_city": "Москва", "from_address": "Киевская", "from_coordinates": [37.5, 55.7],
        "to_city": "Питер", "to_address": "Московская", "to_coordinates": [30.3, 59.9],
        "distance_km": 700, "estimated_duration_min": 480
    })
    trip_resp = await async_client.post("/api/trips", json={
        "route_id": route_resp.json()["id"], "departure_time": "2024-07-01T08:00:00Z",
        "seats_total": 4, "price_per_seat": 1500,
        "car_info": {"brand": "Toyota", "model": "Camry", "license_plate": "A123BV777", "year": 2022},
        "status": "scheduled"
    })
    trip_id = trip_resp.json()["id"]

    # Получаем информацию
    response = await async_client.get(f"/api/trips/{trip_id}")

    assert response.status_code == 200
    data = response.json()

    assert data["id"] == trip_id
    assert data["seats_total"] == 4
    assert "car_info" in data