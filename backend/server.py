import asyncio
import logging
import os
import random
import uuid
from contextlib import suppress
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Literal, Optional

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import APIRouter, BackgroundTasks, Depends, FastAPI, HTTPException
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from pymongo import ASCENDING, DESCENDING, IndexModel
from pymongo.errors import DuplicateKeyError
from starlette.middleware.cors import CORSMiddleware

from booking_emails import notify_admins, notify_customer
from clerk_auth import clerk_router
from roles import IN_ENV, RANK, ROLES, bind_db, current_member, effective_role, require_role

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]
bind_db(db)

INDEXES: dict[str, list[IndexModel]] = {
    "users": [IndexModel([("user_id", ASCENDING)], name="user_id", unique=True)],
    "halls": [IndexModel([("id", ASCENDING)], name="id", unique=True),
              IndexModel([("order", ASCENDING)], name="order")],
    "bookings": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("hall_id", ASCENDING), ("date", ASCENDING)], name="hall_date_active", unique=True,
                   partialFilterExpression={"active": True}),
        IndexModel([("user_id", ASCENDING), ("created_at", DESCENDING)], name="user_created"),
        IndexModel([("status", ASCENDING), ("date", ASCENDING)], name="status_date"),
    ],
}

SEED_HALLS = [
    {"name": "The Grand Hall", "type": "The signature hall", "capacity": 220, "area": "3,200 sq ft",
     "image": "https://images.unsplash.com/photo-1795021415050-170ae17da313?auto=format&fit=crop&w=2200&q=90"},
    {"name": "Marble Salon", "type": "An intimate classic", "capacity": 84, "area": "1,180 sq ft",
     "image": "https://images.unsplash.com/photo-1790501028651-b62b529c4e1d?auto=format&fit=crop&w=1200&q=85"},
    {"name": "The Courtyard", "type": "Open-air ceremony", "capacity": 140, "area": "2,600 sq ft",
     "image": "https://images.pexels.com/photos/17244250/pexels-photo-17244250.jpeg?auto=compress&cs=tinysrgb&w=1400"},
]

app = FastAPI()
api_router = APIRouter(prefix="/api")
logger = logging.getLogger(__name__)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class HallIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    type: str = Field(default="", max_length=80)
    capacity: int = Field(ge=1, le=5000)
    area: str = Field(default="", max_length=40)
    image: str = Field(default="", max_length=600)
    description: str = Field(default="", max_length=600)


class BookingIn(BaseModel):
    hall_id: str
    date: date
    time: str = Field(min_length=1, max_length=20)
    event: str = Field(min_length=1, max_length=80)
    guests: int = Field(ge=1, le=5000)
    setup: str = Field(max_length=60)
    catering: str = Field(max_length=60)
    name: str = Field(min_length=2, max_length=80)
    phone: str = Field(default="", max_length=30)
    request: str = Field(default="", max_length=1500)


class StatusIn(BaseModel):
    status: Literal["confirmed", "rejected"]


class RoleIn(BaseModel):
    role: str


@api_router.get("/")
async def root():
    return {"message": "Aura Hall API"}


@api_router.get("/me")
async def me(member: dict = Depends(current_member)):
    return {"user_id": member["user_id"], "email": member.get("email", ""), "name": member.get("name", ""), "role": member["role"]}


@api_router.get("/halls")
async def list_halls():
    return await db.halls.find({"archived": {"$ne": True}}, {"_id": 0}).sort("order", 1).to_list(100)


@api_router.get("/halls/{hall_id}/unavailable")
async def unavailable_dates(hall_id: str):
    today = date.today().isoformat()
    docs = await db.bookings.find({"hall_id": hall_id, "active": True, "date": {"$gte": today}},
                                  {"_id": 0, "date": 1}).sort("date", 1).to_list(500)
    return {"dates": [d["date"] for d in docs]}


@api_router.post("/halls")
async def create_hall(body: HallIn, _: dict = Depends(require_role("admin"))):
    last = await db.halls.find_one({}, {"_id": 0, "order": 1}, sort=[("order", -1)])
    hall = {**body.model_dump(), "id": str(uuid.uuid4()), "order": (last or {}).get("order", -1) + 1, "created_at": now_iso()}
    await db.halls.insert_one(hall)
    hall.pop("_id", None)
    return hall


@api_router.put("/halls/{hall_id}")
async def update_hall(hall_id: str, body: HallIn, _: dict = Depends(require_role("admin"))):
    res = await db.halls.find_one_and_update({"id": hall_id}, {"$set": body.model_dump()}, projection={"_id": 0}, return_document=True)
    if not res:
        raise HTTPException(404, "Hall not found")
    await db.bookings.update_many({"hall_id": hall_id}, {"$set": {"hall_name": body.name}})
    return res


@api_router.delete("/halls/{hall_id}")
async def delete_hall(hall_id: str, _: dict = Depends(require_role("admin"))):
    if await db.bookings.count_documents({"hall_id": hall_id, "active": True}):
        raise HTTPException(409, "This hall has active bookings. Cancel or reject them first.")
    if (await db.halls.update_one({"id": hall_id}, {"$set": {"archived": True, "archived_at": now_iso()}})).matched_count == 0:
        raise HTTPException(404, "Hall not found")
    return {"deleted": hall_id}


@api_router.post("/bookings")
async def create_booking(body: BookingIn, tasks: BackgroundTasks, member: dict = Depends(current_member)):
    if body.date < date.today():
        raise HTTPException(400, "Please choose a date from today onwards.")
    hall = await db.halls.find_one({"id": body.hall_id, "archived": {"$ne": True}}, {"_id": 0})
    if not hall:
        raise HTTPException(404, "Hall not found")
    if body.guests > hall["capacity"]:
        raise HTTPException(400, f"{hall['name']} holds up to {hall['capacity']} guests.")
    hour_ago = (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()
    if await db.bookings.count_documents({"user_id": member["user_id"], "created_at": {"$gte": hour_ago}}) >= 5:
        raise HTTPException(429, "Too many booking requests. Please try again in an hour.")
    booking = {**body.model_dump(), "date": body.date.isoformat(), "id": str(uuid.uuid4()),
               "ref": f"AURA-{random.randint(10000, 99999)}", "hall_name": hall["name"],
               "user_id": member["user_id"], "user_email": member["email"], "status": "pending",
               "active": True, "created_at": now_iso()}
    try:
        await db.bookings.insert_one(booking)
    except DuplicateKeyError:
        raise HTTPException(409, f"{hall['name']} is already booked on {booking['date']}. Please choose another date.")
    booking.pop("_id", None)
    tasks.add_task(notify_customer, booking)
    tasks.add_task(notify_admins, booking)
    return booking


@api_router.get("/bookings/mine")
async def my_bookings(member: dict = Depends(current_member)):
    return await db.bookings.find({"user_id": member["user_id"]}, {"_id": 0}).sort("date", 1).to_list(500)


@api_router.post("/bookings/{booking_id}/cancel")
async def cancel_booking(booking_id: str, tasks: BackgroundTasks, member: dict = Depends(current_member)):
    b = await db.bookings.find_one_and_update(
        {"id": booking_id, "user_id": member["user_id"], "status": {"$in": ["pending", "confirmed"]}},
        {"$set": {"status": "cancelled", "updated_at": now_iso()}, "$unset": {"active": ""}},
        projection={"_id": 0}, return_document=True)
    if not b:
        raise HTTPException(404, "Booking not found")
    tasks.add_task(notify_customer, b)
    return b


@api_router.get("/admin/bookings")
async def admin_bookings(status: Optional[str] = None, _: dict = Depends(require_role("admin"))):
    query = {"status": status} if status in ("pending", "confirmed", "rejected", "cancelled") else {}
    return await db.bookings.find(query, {"_id": 0}).sort([("date", 1)]).to_list(1000)


@api_router.get("/admin/stats")
async def admin_stats(_: dict = Depends(require_role("admin"))):
    counts = {s: await db.bookings.count_documents({"status": s}) for s in ("pending", "confirmed", "rejected", "cancelled")}
    upcoming = await db.bookings.count_documents({"status": "confirmed", "date": {"$gte": date.today().isoformat()}})
    return {**counts, "upcoming": upcoming, "halls": await db.halls.count_documents({"archived": {"$ne": True}})}


@api_router.patch("/admin/bookings/{booking_id}/status")
async def set_booking_status(booking_id: str, body: StatusIn, tasks: BackgroundTasks, _: dict = Depends(require_role("admin"))):
    update = {"$set": {"status": body.status, "updated_at": now_iso()}}
    if body.status == "rejected":
        update["$unset"] = {"active": ""}
    b = await db.bookings.find_one_and_update({"id": booking_id, "status": {"$in": ["pending", "confirmed"]}}, update,
                                              projection={"_id": 0}, return_document=True)
    if not b:
        raise HTTPException(404, "Booking not found or already closed")
    tasks.add_task(notify_customer, b)
    return b


@api_router.get("/users")
async def list_users(admin: dict = Depends(require_role("admin"))):
    people = await db.users.find(IN_ENV, {"_id": 0}).to_list(1000)
    return {"roles": [r for r in ROLES if RANK[r] <= RANK[admin["role"]]],
            "users": [{**p, "role": effective_role(p.get("role"))} for p in people]}


@api_router.patch("/users/{user_id}/role")
async def set_role(user_id: str, body: RoleIn, admin: dict = Depends(require_role("admin"))):
    if body.role not in ROLES or RANK[body.role] > RANK[admin["role"]]:
        raise HTTPException(status_code=403, detail="Not allowed")
    target = await db.users.find_one({"user_id": user_id, **IN_ENV}, {"_id": 0})
    if target is None:
        raise HTTPException(status_code=404, detail="Not found")
    if (effective_role(target.get("role")) == "admin" and body.role != "admin"
            and await db.users.count_documents({"role": "admin", **IN_ENV}) <= 1):
        raise HTTPException(status_code=409, detail="Keep at least one admin")
    await db.users.update_one({"user_id": user_id}, {"$set": {"role": body.role}})
    return {"user_id": user_id, "role": body.role}


app.include_router(api_router)
app.include_router(clerk_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


async def seed_halls() -> None:
    if await db.halls.count_documents({}) == 0:
        await db.halls.insert_many([{**h, "id": str(uuid.uuid4()), "order": i, "description": "", "created_at": now_iso()}
                                    for i, h in enumerate(SEED_HALLS)])


@app.on_event("startup")
async def startup():
    await seed_halls()
    app.state.index_task = asyncio.create_task(ensure_indexes())


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
