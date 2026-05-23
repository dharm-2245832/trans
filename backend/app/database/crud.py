from app.database.connection import get_database
from app.models.transcript import TranscriptModel
from bson import ObjectId
from typing import List, Optional

class TranscriptRepository:
    collection_name = "transcripts"

    @classmethod
    def get_collection(cls):
        db = get_database()
        return db[cls.collection_name]

    @classmethod
    async def create_transcript(cls, transcript: dict) -> TranscriptModel:
        collection = cls.get_collection()
        result = await collection.insert_one(transcript)
        created_transcript = await collection.find_one({"_id": result.inserted_id})
        return TranscriptModel(**created_transcript)

    @classmethod
    async def get_all_transcripts(cls) -> List[dict]:
        collection = cls.get_collection()
        cursor = collection.find().sort("upload_date", -1)
        transcripts = await cursor.to_list(length=100)
        return transcripts

    @classmethod
    async def get_transcript_by_id(cls, transcript_id: str) -> Optional[dict]:
        collection = cls.get_collection()
        if not ObjectId.is_valid(transcript_id):
            return None
        return await collection.find_one({"_id": ObjectId(transcript_id)})

    @classmethod
    async def delete_transcript(cls, transcript_id: str) -> bool:
        collection = cls.get_collection()
        if not ObjectId.is_valid(transcript_id):
            return False
        result = await collection.delete_one({"_id": ObjectId(transcript_id)})
        return result.deleted_count > 0
