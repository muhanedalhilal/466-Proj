"""Database tables: tasks, resources, and allocations (which resource is on which task)."""
from datetime import date

from sqlalchemy import Date, Float, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    duration: Mapped[float] = mapped_column(Float)  # days
    start_date: Mapped[date] = mapped_column(Date)
    finish_date: Mapped[date] = mapped_column(Date)

    allocations: Mapped[list["Allocation"]] = relationship(
        back_populates="task", cascade="all, delete-orphan", passive_deletes=True
    )


class Resource(Base):
    __tablename__ = "resources"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    type: Mapped[str] = mapped_column(String(20))  # Work | Material | Cost
    rate: Mapped[float] = mapped_column(Float, default=0)  # Work: $/hr, Material: $ per unit
    cost_use: Mapped[float] = mapped_column(Float, default=0)  # one-off $ per use

    allocations: Mapped[list["Allocation"]] = relationship(
        back_populates="resource", cascade="all, delete-orphan", passive_deletes=True
    )


class Allocation(Base):
    __tablename__ = "allocations"
    __table_args__ = (UniqueConstraint("task_id", "resource_id", name="uq_task_resource"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    task_id: Mapped[int] = mapped_column(ForeignKey("tasks.id", ondelete="CASCADE"))
    resource_id: Mapped[int] = mapped_column(ForeignKey("resources.id", ondelete="CASCADE"))

    task: Mapped[Task] = relationship(back_populates="allocations")
    resource: Mapped[Resource] = relationship(back_populates="allocations")
