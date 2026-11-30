"""Request/response shapes. JSON uses camelCase (startDate, costUse, taskId) to match the frontend."""
from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator
from pydantic.alias_generators import to_camel


class Schema(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, from_attributes=True)


# ── tasks ────────────────────────────────────────────────────────────────────
class TaskIn(Schema):
    name: str = Field(min_length=1, max_length=200)
    duration: float = Field(gt=0)
    start_date: date
    finish_date: date

    @model_validator(mode="after")
    def _check(self):
        self.name = self.name.strip()
        if not self.name:
            raise ValueError("Task name is required.")
        if self.finish_date < self.start_date:
            raise ValueError("Finish date must be on or after start date.")
        return self


class TaskOut(TaskIn):
    id: int


# ── resources ────────────────────────────────────────────────────────────────
class ResourceIn(Schema):
    name: str = Field(min_length=1, max_length=200)
    type: Literal["Work", "Material", "Cost"]
    rate: float = Field(default=0, ge=0)
    cost_use: float = Field(default=0, ge=0)

    @model_validator(mode="after")
    def _check(self):
        self.name = self.name.strip()
        if not self.name:
            raise ValueError("Resource name is required.")
        return self


class ResourceOut(ResourceIn):
    id: int


# ── allocations ──────────────────────────────────────────────────────────────
class AllocationIn(Schema):
    task_id: int
    resource_id: int


class AllocationOut(AllocationIn):
    id: int


# ── reports ──────────────────────────────────────────────────────────────────
class TaskCost(Schema):
    task_id: int
    cost: float


class CostReport(Schema):
    tasks: list[TaskCost]
    total: float
