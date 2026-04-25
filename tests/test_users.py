import pytest
from httpx import AsyncClient
from bson import ObjectId


@pytest.mark.asyncio
async def test_create_user_success(async_client: AsyncClient, valid_user_data: dict):
    """✅ Создание нового пользователя — успех"""
    response = await async_client.post("/api/users", json=valid_user_data)

    assert response.status_code == 201
    data = response.json()

    assert "id" in data
    assert data["login"] == valid_user_data["login"]
    assert data["first_name"] == valid_user_data["first_name"]
    assert data["rating"] == 0.0
    assert data["verified"] is False


@pytest.mark.asyncio
async def test_create_user_duplicate_login(async_client: AsyncClient, valid_user_data: dict):
    """❌ Создание пользователя с существующим логином — конфликт"""
    # Сначала создаём пользователя
    await async_client.post("/api/users", json=valid_user_data)

    # Пытаемся создать ещё раз с тем же логином
    response = await async_client.post("/api/users", json=valid_user_data)

    assert response.status_code == 409
    assert "Login already exists" in response.json()["detail"]


@pytest.mark.asyncio
async def test_search_user_by_login_success(async_client: AsyncClient, valid_user_data: dict):
    """✅ Поиск пользователя по логину — найден"""
    # Создаём пользователя
    await async_client.post("/api/users", json=valid_user_data)

    # Ищем по логину
    response = await async_client.get(
        "/api/users/search/login",
        params={"login": valid_user_data["login"]}
    )

    assert response.status_code == 200
    data = response.json()
    assert data["login"] == valid_user_data["login"]
    assert data["first_name"] == valid_user_data["first_name"]


@pytest.mark.asyncio
async def test_search_user_by_login_not_found(async_client: AsyncClient):
    """❌ Поиск пользователя по несуществующему логину — 404"""
    response = await async_client.get(
        "/api/users/search/login",
        params={"login": "nonexistent_user_xyz"}
    )

    assert response.status_code == 404
    assert "User not found" in response.json()["detail"]


@pytest.mark.asyncio
async def test_search_user_by_name_mask(async_client: AsyncClient, valid_user_data: dict):
    """✅ Поиск пользователя по маске имени"""
    # Создаём пользователя
    await async_client.post("/api/users", json=valid_user_data)

    # Ищем по началу имени (регистронезависимо)
    response = await async_client.get(
        "/api/users/search/name",
        params={"first_name": valid_user_data["first_name"][:2]}  # Первые 2 буквы
    )

    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    assert any(u["first_name"] == valid_user_data["first_name"] for u in data)


