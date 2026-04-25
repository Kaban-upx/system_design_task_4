from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from datetime import datetime, timezone
import re

from app.database import users_collection
from app.models import UserCreate, UserResponse
from app.security import get_password_hash

router = APIRouter(prefix="/api/users", tags=["users"])


def _convert_user_doc(doc: dict) -> dict:
    """Конвертирует документ MongoDB в формат для ответа API"""
    if doc is None:
        return None
    result = doc.copy()
    # Конвертируем _id (ObjectId) → id (str)
    if "_id" in result:
        result["id"] = str(result.pop("_id"))
    # Конвертируем другие ObjectId поля если есть
    for key in ["user_id", "route_id", "driver_id"]:
        if key in result and hasattr(result[key], "__str__"):
            result[key] = str(result[key])
    return result


@router.post("", response_model=UserResponse, status_code=201)
async def create_user(user: UserCreate):
    if await users_collection.find_one({"login": user.login}):
        raise HTTPException(409, "Login already exists")

    user_data = user.model_dump(exclude={"password"})
    user_data.update({
        "password_hash": get_password_hash(user.password),
        "rating": 0.0,
        "verified": False,
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc)
    })

    result = await users_collection.insert_one(user_data)
    # ✅ Конвертируем документ перед возвратом
    return _convert_user_doc({**user_data, "_id": result.inserted_id})


@router.get("/search/login")
async def search_by_login(login: str = Query(..., min_length=1)):
    user = await users_collection.find_one({"login": {"$eq": login}})
    if not user:
        raise HTTPException(404, "User not found")
    return _convert_user_doc(user)


@router.get("/search/name")
async def search_by_name(first_name: Optional[str] = None, last_name: Optional[str] = None):
    query = {}
    if first_name:
        query["first_name"] = {"$regex": f"^{re.escape(first_name)}", "$options": "i"}
    if last_name:
        query["last_name"] = {"$regex": f"^{re.escape(last_name)}", "$options": "i"}
    if not query:
        raise HTTPException(400, "Specify first_name or last_name")

    users = await users_collection.find(query).to_list(100)
    return [_convert_user_doc(u) for u in users]