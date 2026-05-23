from motor.motor_asyncio import AsyncIOMotorClient
from app.utils.config import settings
from app.utils.logger import logger

class Database:
    client: AsyncIOMotorClient = None
    db = None

db_instance = Database()

async def connect_to_mongo():
    try:
        logger.info(f"Connecting to MongoDB at {settings.mongodb_url}...")
        db_instance.client = AsyncIOMotorClient(settings.mongodb_url)
        db_instance.db = db_instance.client[settings.mongodb_db_name]
        logger.info("Connected to MongoDB successfully!")
    except Exception as e:
        logger.error(f"Could not connect to MongoDB: {e}")
        raise e

async def close_mongo_connection():
    try:
        logger.info("Closing MongoDB connection...")
        if db_instance.client:
            db_instance.client.close()
            logger.info("MongoDB connection closed.")
    except Exception as e:
        logger.error(f"Error while closing MongoDB connection: {e}")

def get_database():
    return db_instance.db
