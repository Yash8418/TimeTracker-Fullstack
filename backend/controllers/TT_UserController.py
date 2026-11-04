import bcrypt
from fastapi import HTTPException
from models.TT_RoleModel import UserSignup,UserLogin,UserOut
from config.TT_Db import timetracker_user_collection
from bson import ObjectId


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def is_bcrypt_hash(value: str) -> bool:
    return isinstance(value, str) and value.startswith(("$2a$", "$2b$", "$2y$"))


async def addUser(user:UserSignup):
    new_user = user.dict()
    new_user["password"] = hash_password(user.password)
    await timetracker_user_collection.insert_one(new_user)
    return {"Message":"User added successfully"}


async def getUser(request: UserLogin):
    result = await timetracker_user_collection.find_one({"email": request.username_or_email})
    if result is None:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    stored_password = result.get("password") or ""
    if is_bcrypt_hash(stored_password):
        password_ok = bcrypt.checkpw(request.password.encode("utf-8"), stored_password.encode("utf-8"))
    else:
        # Accounts created before password hashing was added: compare once,
        # then upgrade the stored password to a bcrypt hash.
        password_ok = stored_password == request.password
        if password_ok:
            await timetracker_user_collection.update_one(
                {"_id": result["_id"]},
                {"$set": {"password": hash_password(request.password)}},
            )

    if not password_ok:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    result["_id"] = str(result["_id"])
    return {
        "Message": "User FOUND successfully",
        "role": UserOut(**result)  # user details (id, username, email, role) — no password
    }


async def getAllUser():
    users = await timetracker_user_collection.find().to_list()
    return [UserOut(**user) for user in users]
