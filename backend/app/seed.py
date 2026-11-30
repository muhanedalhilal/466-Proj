"""Load the sample data from the assignment document.

  python -m app.seed          # only if the database is empty
  python -m app.seed --reset  # wipe everything first
"""
import sys
from datetime import date

from sqlalchemy import func, select

from .database import Base, SessionLocal, engine
from .models import Allocation, Resource, Task


def main(reset: bool) -> None:
    if reset:
        Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        if db.scalar(select(func.count()).select_from(Task)):
            print("Database already has data; use --reset to replace it.")
            return

        t1 = Task(name="Problem Identification", duration=5,
                  start_date=date(2026, 11, 10), finish_date=date(2026, 11, 14))
        t2 = Task(name="Gather Requirements", duration=6,
                  start_date=date(2026, 11, 15), finish_date=date(2026, 11, 21))
        pm = Resource(name="Project Manager", type="Work", rate=15, cost_use=0)
        laptop = Resource(name="Laptop", type="Cost", rate=0, cost_use=1000)
        paper = Resource(name="Paper", type="Material", rate=1, cost_use=0)
        db.add_all([t1, t2, pm, laptop, paper])
        db.flush()
        db.add_all([
            Allocation(task_id=t1.id, resource_id=pm.id),
            Allocation(task_id=t1.id, resource_id=laptop.id),
            Allocation(task_id=t1.id, resource_id=paper.id),
            Allocation(task_id=t2.id, resource_id=pm.id),
            Allocation(task_id=t2.id, resource_id=laptop.id),
        ])
        db.commit()
        print("Seeded 2 tasks, 3 resources, 5 allocations.")


if __name__ == "__main__":
    main(reset="--reset" in sys.argv)
