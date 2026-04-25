# tests/conftest.py
import sys
import os

# 🔑 Ключевое исправление: добавляем /app в sys.path
# Чтобы из tests/ можно было импортировать app.main
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pytest
import asyncio
from httpx import AsyncClient, ASGITransport

# Теперь импорт работает, потому что /app в sys.path
from app.main import app
from app.database import db, client
from bson import ObjectId

@pytest.fixture(scope="session")
def event_loop():
    """Создаёт event loop для асинхронных тестов"""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()

@pytest.fixture(scope="session")
async def test_db():
    """Фикстура для работы с тестовой БД"""
    # Используем основную БД, но с уникальными данными в тестах
    yield
    # Опционально: очистка после тестов
    # await db.users.delete_many({"login": {"$regex": "^test_"}})

@pytest.fixture
async def async_client(test_db):
    """Асинхронный HTTP-клиент для тестов API"""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        yield ac

@pytest.fixture
def valid_user_data():
    """Валидные данные для создания пользователя"""
    return {
        "login": f"test_user_{ObjectId()}",
        "password": "SecurePass123!",
        "first_name": "Тест",
        "last_name": "Пользователь",
        "phone": "+79990001122",
        "email": "test@example.com"
    }

@pytest.fixture
def valid_route_data():
    """Валидные данные для создания маршрута"""
    return {
        "from_city": "Москва",
        "from_address": "м. Киевская",
        "from_coordinates": [37.5775, 55.7447],
        "to_city": "Санкт-Петербург",
        "to_address": "м. Московская",
        "to_coordinates": [30.3159, 59.9343],
        "distance_km": 704,
        "estimated_duration_min": 480
    }

@pytest.fixture
def valid_trip_data():
    """Валидные данные для создания поездки"""
    return {
        "route_id": "507f1f77bcf86cd799439011",
        "departure_time": "2024-07-01T08:00:00Z",
        "seats_total": 4,
        "price_per_seat": 1500,
        "car_info": {
            "brand": "Toyota",
            "model": "Camry",
            "license_plate": "A123BV777",
            "year": 2022
        }
    }

@pytest.fixture
def valid_passenger_data():
    """Валидные данные для добавления пассажира"""
    return {
        "user_id": "507f1f77bcf86cd799439011",
        "seats_count": 2
    }