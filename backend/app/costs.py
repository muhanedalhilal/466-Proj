"""Cost rules (from the assignment document, following MS Project conventions).

  Work     -> duration (days) x 8 h/day x rate ($/hr) + cost/use
  Material -> rate + cost/use
  Cost     -> cost/use, charged ONCE per project: on the earliest task (by start
              date, then by id) the resource is assigned to; $0 on later tasks.

Against the document's sample data: task 1 = 600 + 1000 + 1 = 1601,
task 2 = 720 (the Laptop was already charged on task 1), total = 2321.
"""
from .models import Allocation, Resource, Task

HOURS_PER_DAY = 8


def resource_cost(task: Task, resource: Resource) -> float:
    if resource.type == "Work":
        return task.duration * HOURS_PER_DAY * resource.rate + resource.cost_use
    if resource.type == "Material":
        return resource.rate + resource.cost_use
    return resource.cost_use  # Cost


def task_costs(tasks: list[Task], resources: list[Resource], allocations: list[Allocation]) -> dict[int, float]:
    task_by_id = {t.id: t for t in tasks}
    res_by_id = {r.id: r for r in resources}

    # For each Cost-type resource, the one task it is charged on.
    charged_on: dict[int, int] = {}
    for a in sorted(allocations, key=lambda a: (task_by_id[a.task_id].start_date, a.task_id)):
        if res_by_id[a.resource_id].type == "Cost":
            charged_on.setdefault(a.resource_id, a.task_id)

    costs = {t.id: 0.0 for t in tasks}
    for a in allocations:
        res = res_by_id[a.resource_id]
        if res.type == "Cost" and charged_on[res.id] != a.task_id:
            continue
        costs[a.task_id] += resource_cost(task_by_id[a.task_id], res)
    return costs
