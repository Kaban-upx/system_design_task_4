from fastapi import APIRouter, HTTPException
from datetime import datetime, timezone
from bson import ObjectId

from app.database import routes_collection
from app.models import RouteCreate

router = APIRouter(prefix="/api/routes", tags=["routes"])


def _convert_route_doc(doc: dict) -> dict:
    """Конвертирует документ MongoDB в плоский формат для API"""
    if doc is None:
        return None
    result = {}

    # _id → id
    if "_id" in doc:
        result["id"] = str(doc.pop("_id"))

    # Разворачиваем from/to
    if "from" in doc and isinstance(doc["from"], dict):
        result["from_city"] = doc["from"].get("city")
        result["from_address"] = doc["from"].get("address")
        result["from_coordinates"] = doc["from"].get("coordinates")

    if "to" in doc and isinstance(doc["to"], dict):
        result["to_city"] = doc["to"].get("city")
        result["to_address"] = doc["to"].get("address")
        result["to_coordinates"] = doc["to"].get("coordinates")

    # Копируем остальные поля
    for key in ["user_id", "waypoints", "distance_km", "estimated_duration_min", "created_at", "updated_at"]:
        if key in doc:
            val = doc[key]
            if hasattr(val, "__str__") and key == "user_id":
                result[key] = str(val)
            else:
                result[key] = val

    return result


@router.post("", status_code=201)
async def create_route(route: RouteCreate):
    doc = {
        "user_id": ObjectId("507f1f77bcf86cd799439011"),  # TODO: из JWT
        "from": {
            "city": route.from_city,
            "address": route.from_address,
            "coordinates": route.from_coordinates
        },
        "to": {
            "city": route.to_city,
            "address": route.to_address,
            "coordinates": route.to_coordinates
        },
        "waypoints": route.waypoints or [],
        "distance_km": route.distance_km,
        "estimated_duration_min": route.estimated_duration_min,
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc)
    }

    result = await routes_collection.insert_one(doc)
    return _convert_route_doc({**doc, "_id": result.inserted_id})


@router.get("/user/{user_id}")
async def get_user_routes(user_id: str):
    routes = await routes_collection.find({"user_id": ObjectId(user_id)}).to_list(100)
    return [_convert_route_doc(r) for r in routes]