from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
from sqlalchemy import create_engine, Column, Integer, String, Float
from sqlalchemy.orm import sessionmaker, declarative_base

app = FastAPI(title="Contract Mini-Manager")

# Allow local Vite dev server and any other origin for simplicity in a coding test
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, lock this down.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# --- DB setup (SQLite) ---
engine = create_engine("sqlite:///./contracts.db", connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()

class ContractORM(Base):
    __tablename__ = "contracts"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    counterparty = Column(String, nullable=False)
    value = Column(Float, nullable=True)
    start_date = Column(String, nullable=True)
    end_date = Column(String, nullable=True)
    status = Column(String, nullable=False, default="draft")  # draft|active|expired
    notes = Column(String, nullable=True)

Base.metadata.create_all(bind=engine)

# --- Schemas ---
class ContractCreate(BaseModel):
    title: str
    counterparty: str
    value: Optional[float] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    status: str = Field(default="draft", pattern="^(draft|active|expired)$")
    notes: Optional[str] = None

class ContractUpdate(BaseModel):
    title: Optional[str] = None
    counterparty: Optional[str] = None
    value: Optional[float] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    status: Optional[str] = Field(default=None, pattern="^(draft|active|expired)$")
    notes: Optional[str] = None

class ContractRead(ContractCreate):
    id: int
    class Config:
        orm_mode = True

# --- Helpers ---
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- Routes ---
@app.get("/health")
def health():
    return {"ok": True}

@app.get("/contracts", response_model=List[ContractRead])
def list_contracts(status: Optional[str] = None, q: Optional[str] = None):
    db = next(get_db())
    query = db.query(ContractORM)
    if status:
        query = query.filter(ContractORM.status == status)
    if q:
        like = f"%{q}%"
        query = query.filter((ContractORM.title.like(like)) | (ContractORM.counterparty.like(like)))
    return [c for c in query.order_by(ContractORM.id.desc()).all()]

@app.post("/contracts", response_model=ContractRead, status_code=201)
def create_contract(payload: ContractCreate):
    db = next(get_db())
    obj = ContractORM(**payload.dict())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.patch("/contracts/{contract_id}", response_model=ContractRead)
def update_contract(contract_id: int, payload: ContractUpdate):
    db = next(get_db())
    obj = db.query(ContractORM).get(contract_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Contract not found")
    for k, v in payload.dict(exclude_unset=True).items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj
