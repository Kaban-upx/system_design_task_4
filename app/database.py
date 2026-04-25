from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from bson import ObjectId
from app.config import settings

client = AsyncIOMotorClient(settings.mongodb_url)
db: AsyncIOMotorDatabase = client[settings.db_name]

users_collection = db.users
routes_collection = db.routes
trips_collection = db.trips

# Простая функция для конвертации (без сложной Pydantic-интеграции)
def object_id_to_str(oid: ObjectId) -> str:
    return str(oid)