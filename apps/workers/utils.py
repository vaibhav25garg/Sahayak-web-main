def add_task_to_worker(worker, task):
    task_obj = {
        "task_id": task.id,
        "customer_name": task.cust_name,
        "category": task.category.name if task.category else None,
        "scheduled_date": task.schedule_date.strftime("%Y-%m-%d") if task.schedule_date else None,
        "status": task.status
    }

    worker.task_list.append(task_obj)
    worker.save(update_fields=["task_list"])
