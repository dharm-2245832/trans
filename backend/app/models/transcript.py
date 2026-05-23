from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_pydantic_core_schema__(cls, _source_type, _handler):
        from pydantic_core import core_schema
        return core_schema.union_schema([
            core_schema.is_instance_schema(ObjectId),
            core_schema.str_schema(),
        ])

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

class TranscriptModel(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    filename: str
    original_filename: str
    upload_date: datetime = Field(default_factory=datetime.utcnow)
    duration: Optional[float] = None
    language: Optional[str] = None
    transcript_text: str
    srt_filepath: Optional[str] = None
    txt_filepath: Optional[str] = None

    model_config = {
        "populate_by_name": True,
        "arbitrary_types_allowed": True,
        "json_encoders": {ObjectId: str}
    }

class TranscriptResponse(BaseModel):
    id: str = Field(alias="_id")
    filename: str
    original_filename: str
    upload_date: datetime
    duration: Optional[float] = None
    language: Optional[str] = None
    transcript_text: str

    @classmethod
    def from_mongo(cls, data: dict):
        if not data:
            return data
        id = data.pop('_id', None)
        return cls(**data, _id=str(id))

class TranscriptListResponse(BaseModel):
    transcripts: List[TranscriptResponse]
    total: int
