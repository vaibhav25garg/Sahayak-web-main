from django.forms.models import model_to_dict
from django.utils import timezone
from apps.calling_summary.models import CallingSummary

FIELD_DISPLAY_NAMES = {
    'status': 'Status',
    'worker': 'Assigned Worker',
    'schedule_date': 'Schedule Date & Time',
    'payment_received_amt': 'Payment Received',
    'cust_name': 'Customer Name',
    'cust_phone': 'Customer Phone',
    'cust_location': 'Location',
    'cust_whatsapp': 'WhatsApp Number',
}

def get_changes(old, new, fields):
    changes = {}
    for f in fields:
        if old.get(f) != new.get(f):
            changes[f] = {
                "from": old.get(f),
                "to": new.get(f)
            }
    return changes

from django.utils import timezone
from datetime import datetime

def make_aware_datetime(dt_str):
    """
    Converts 'YYYY-MM-DDTHH:MM' to timezone-aware datetime
    """
    if not dt_str:
        return None

    naive = datetime.fromisoformat(dt_str)
    return timezone.make_aware(naive)

from decimal import Decimal
from django.utils import timezone

def make_json_safe(value):
    if isinstance(value, Decimal):
        return float(value)
    if hasattr(value, "isoformat"):
        return value.isoformat()
    return value

def log_task_change(task, action, old_task=None, user=None):
    """
    Create a CallingSummary log entry
    action: 'created', 'updated', 'status_changed', 'worker_assigned'
    """
    log = CallingSummary()

    log.task = task
    log.caller_name = task.cust_name
    log.name = task.cust_name
    log.phone = task.cust_phone
    log.location = task.cust_location or ""
    log.category = task.category
    log.scheduled_at = task.schedule_date or timezone.now()

    # Worker
    if task.worker:
        log.worker = task.worker
        log.worker_assigned = task.worker.name

    log.action = action
    log.status = task.status
    log.payment_received = task.payment_received_amt or 0

    # Capture changes for updated tasks
    if old_task and action in ["updated"]:
        changes = {}
        fields_to_compare = [
            'status', 'worker', 'schedule_date', 'payment_received_amt',
            'cust_name', 'cust_phone', 'cust_location', 'cust_whatsapp'
        ]

        for field in fields_to_compare:
            old_val = getattr(old_task, field)
            new_val = getattr(task, field)

            if str(old_val) != str(new_val):
                # Convert Decimal to float for JSON serialization
                old_display = float(old_val) if isinstance(old_val, Decimal) else (old_val.name if hasattr(old_val, 'name') else old_val)
                new_display = float(new_val) if isinstance(new_val, Decimal) else (new_val.name if hasattr(new_val, 'name') else new_val)

                display_name = FIELD_DISPLAY_NAMES.get(field, field.replace('_', ' ').title())

                changes[display_name] = {
                    'old': old_display,
                    'new': new_display
                }

        log.changes = changes if changes else None

    log.save()