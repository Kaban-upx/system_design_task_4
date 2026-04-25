from fastapi import APIRouter, HTTPException, Body
from datetime import datetime, timezone
from bson import ObjectId

from app.database import trips_collection, routes_collection

router = APIRouter(prefix="/api/trips", tags=["trips"])


def _convert_trip_doc(doc: dict) -> dict:
    """Конвертирует документ MongoDB в формат для API"""
    if doc is None:
        return None
    result = {}

    # _id → id (строка)
    if "_id" in doc:
        result["id"] = str(doc["_id"])

    # Простые поля с конвертацией ObjectId → str
    for key in ["route_id", "driver_id"]:
        if key in doc and hasattr(doc[key], "__str__"):
            result[key] = str(doc[key])
        elif key in doc:
            result[key] = doc[key]

    # Поля с датой → ISO-строка
    for key in ["departure_time", "created_at", "updated_at"]:
        if key in doc and isinstance(doc[key], datetime):
            result[key] = doc[key].isoformat()
        elif key in doc:
            result[key] = doc[key]

    # Числа и строки — как есть
    for key in ["seats_total", "seats_available", "price_per_seat", "status"]:
        if key in doc:
            result[key] = doc[key]

    # car_info — копируем как есть (там нет ObjectId)
    if "car_info" in doc:
        result["car_info"] = doc["car_info"]

    # 🔑 passengers — конвертируем вложенные ObjectId!
    if "passengers" in doc and isinstance(doc["passengers"], list):
        result["passengers"] = []
        for p in doc["passengers"]:
            passenger = {}
            for k, v in p.items():
                if k == "user_id" and hasattr(v, "__str__"):
                    passenger[k] = str(v)  # ✅ ObjectId → str
                elif isinstance(v, datetime):
                    passenger[k] = v.isoformat()
                else:
                    passenger[k] = v
            result["passengers"].append(passenger)

    return result


@router.post("", status_code=201)
async def create_trip(
        route_id: str = Body(..., embed=False),
        departure_time: str = Body(..., embed=False),
        seats_total: int = Body(..., embed=False),
        price_per_seat: float = Body(..., embed=False),
        car_info: dict = Body(..., embed=False),
        status: str = Body("scheduled", embed=False)
):
    route = await routes_collection.find_one({"_id": ObjectId(route_id)})
    if not route:
        raise HTTPException(404, "Route not found")

    trip_doc = {
        "route_id": ObjectId(route_id),
        "driver_id": ObjectId("507f1f77bcf86cd799439011"),
        "departure_time": datetime.fromisoformat(departure_time.replace("Z", "+00:00")),
        "seats_total": seats_total,
        "seats_available": seats_total,
        "price_per_seat": price_per_seat,
        "car_info": car_info,
        "status": status,
        "passengers": [],
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc)
    }

    result = await trips_collection.insert_one(trip_doc)
    return _convert_trip_doc({**trip_doc, "_id": result.inserted_id})


@router.post("/{trip_id}/passengers")
async def add_passenger(
        trip_id: str,
        user_id: str = Body(..., embed=False),
        seats_count: int = Body(..., embed=False)
):
    trip = await trips_collection.find_one({"_id": ObjectId(trip_id)})
    if not trip:
        raise HTTPException(404, "Trip not found")
    if trip["seats_available"] < seats_count:
        raise HTTPException(400, "Not enough seats available")

    result = await trips_collection.update_one(
        {"_id": ObjectId(trip_id)},
        {
            "$push": {
                "passengers": {
                    "user_id": ObjectId(user_id),
                    "booked_at": datetime.now(timezone.utc),
                    "seats_count": seats_count,
                    "status": "confirmed"
                }
            },
            "$inc": {"seats_available": -seats_count},
            "$set": {"updated_at": datetime.now(timezone.utc)}
        }
    )

    if result.modified_count == 0:
        raise HTTPException(500, "Failed to add passenger")
    return {"message": "Passenger added successfully"}


@router.get("/{trip_id}")
async def get_trip(trip_id: str):
    trip = await trips_collection.find_one({"_id": ObjectId(trip_id)})
    if not trip:
        raise HTTPException(404, "Trip not found")
    return _convert_trip_doc(trip)