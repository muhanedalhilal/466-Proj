"""Project Management System API.

Run from the backend folder:  venv\\Scripts\\python.exe -m uvicorn app.main:app --reload --reload-dir app --port 8001
Interactive docs:             http://localhost:8001/docs
"""
from fastapi import Depends, FastAPI, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from . import models, schemas
from .costs import task_costs
from .database import Base, engine, get_db

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Project Management System API")


def _get_or_404(db: Session, model, obj_id: int, label: str):
    obj = db.get(model, obj_id)
    if obj is None:
        raise HTTPException(404, f"{label} {obj_id} not found.")
    return obj


def _save(db: Session, obj):
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


# ── tasks ────────────────────────────────────────────────────────────────────
@app.get("/api/tasks", response_model=list[schemas.TaskOut])
def list_tasks(db: Session = Depends(get_db)):
    return db.scalars(select(models.Task).order_by(models.Task.id)).all()


@app.post("/api/tasks", response_model=schemas.TaskOut, status_code=201)
def create_task(body: schemas.TaskIn, db: Session = Depends(get_db)):
    return _save(db, models.Task(**body.model_dump()))


@app.put("/api/tasks/{task_id}", response_model=schemas.TaskOut)
def update_task(task_id: int, body: schemas.TaskIn, db: Session = Depends(get_db)):
    task = _get_or_404(db, models.Task, task_id, "Task")
    for k, v in body.model_dump().items():
        setattr(task, k, v)
    return _save(db, task)


@app.delete("/api/tasks/{task_id}", status_code=204)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, models.Task, task_id, "Task"))  # its allocations go too
    db.commit()
    return Response(status_code=204)


# ── resources ────────────────────────────────────────────────────────────────
@app.get("/api/resources", response_model=list[schemas.ResourceOut])
def list_resources(db: Session = Depends(get_db)):
    return db.scalars(select(models.Resource).order_by(models.Resource.id)).all()


@app.post("/api/resources", response_model=schemas.ResourceOut, status_code=201)
def create_resource(body: schemas.ResourceIn, db: Session = Depends(get_db)):
    return _save(db, models.Resource(**body.model_dump()))


@app.put("/api/resources/{resource_id}", response_model=schemas.ResourceOut)
def update_resource(resource_id: int, body: schemas.ResourceIn, db: Session = Depends(get_db)):
    res = _get_or_404(db, models.Resource, resource_id, "Resource")
    for k, v in body.model_dump().items():
        setattr(res, k, v)
    return _save(db, res)


@app.delete("/api/resources/{resource_id}", status_code=204)
def delete_resource(resource_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, models.Resource, resource_id, "Resource"))  # its allocations go too
    db.commit()
    return Response(status_code=204)


# ── allocations ──────────────────────────────────────────────────────────────
@app.get("/api/allocations", response_model=list[schemas.AllocationOut])
def list_allocations(db: Session = Depends(get_db)):
    return db.scalars(select(models.Allocation).order_by(models.Allocation.id)).all()


@app.post("/api/allocations", response_model=schemas.AllocationOut, status_code=201)
def create_allocation(body: schemas.AllocationIn, db: Session = Depends(get_db)):
    _get_or_404(db, models.Task, body.task_id, "Task")
    _get_or_404(db, models.Resource, body.resource_id, "Resource")
    try:
        return _save(db, models.Allocation(**body.model_dump()))
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "This resource is already assigned to this task.")


@app.delete("/api/allocations/{allocation_id}", status_code=204)
def delete_allocation(allocation_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, models.Allocation, allocation_id, "Allocation"))
    db.commit()
    return Response(status_code=204)


# ── reports ──────────────────────────────────────────────────────────────────
@app.get("/api/reports/costs", response_model=schemas.CostReport)
def cost_report(db: Session = Depends(get_db)):
    tasks = db.scalars(select(models.Task).order_by(models.Task.id)).all()
    costs = task_costs(
        tasks,
        db.scalars(select(models.Resource)).all(),
        db.scalars(select(models.Allocation)).all(),
    )
    return {
        "tasks": [{"task_id": t.id, "cost": costs[t.id]} for t in tasks],
        "total": sum(costs.values()),
    }
