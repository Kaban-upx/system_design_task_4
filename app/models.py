from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List, Any

# ===== User =====
class UserCreate(BaseModel):
    login: str
    password: str
    first_name: str
    last_name: str
    phone: Optional[str] = None
    email: Optional[str] = None

class UserResponse(BaseModel):
    id: str
    login: str
    first_name: str
    last_name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    rating: float = 0.0
    verified: bool = False
    created_at: datetime

# ===== Route =====
class RouteCreate(BaseModel):
    from_city: str
    from_address: str
    from_coordinates: List[Any]
    to_city: str
    to_address: str
    to_coordinates: List[Any]
    waypoints: Optional[List[Any]] = None
    distance_km: Any
    estimated_duration_min: Any

class RouteResponse(BaseModel):
    id: str
    user_id: str
    from_city: str
    to_city: str
    distance_km: Any
    created_at: datetime

# ===== Trip =====
class CarInfo(BaseModel):
    brand: str
    model: str
    license_plate: str
    year: Optional[int] = None

class PassengerAdd(BaseModel):
    user_id: str
    seats_count: int

class TripCreate(BaseModel):
    route_id: str
    departure_time: datetime  # Pydantic сам распарсит ISO-строку
    seats_total: int
    price_per_seat: Any
    car_info: CarInfo
    status: str = "scheduled"

class TripResponse(BaseModel):
    id: str
    route_id: str
    driver_id: str
    departure_time: datetime
    seats_total: int
    seats_available: int
    price_per_seat: Any
    car_info: CarInfo
    status: str
    passengers: List[Any] = []
    created_at: datetime