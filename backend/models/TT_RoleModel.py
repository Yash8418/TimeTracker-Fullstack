from pydantic import BaseModel,validator,Field
from typing import Optional,Dict,Any
from bson import ObjectId

class UserSignup(BaseModel):
    username:str
    password:str
    email:str
    role:str
    
class UserOut(BaseModel):
        # Deliberately excludes the password so it is never sent back to the client
        id:str = Field(alias="_id")
        username:str
        email:str
        role:str

        @validator("id",pre=True,always=True)
        def convert_userId(cls,v):
            if isinstance(v,ObjectId):
                return str(v)
            return v
        

class UserLogin(BaseModel):
    username_or_email:str
    password:str

    