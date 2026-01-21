# apps/dashboard/views.py
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib.auth import authenticate, login, logout
from django.contrib import messages
from django.db.models import Q, Count
from django.urls import reverse
from django.utils import timezone
from datetime import datetime, timedelta
from apps import categories
from apps.locations.utils import find_best_matching_location

from apps.workers.models import Worker
from apps.tasks.models import Task
from apps.requirements.models import Requirement
from apps.categories.models import Category
from apps.calling_summary.models import CallingSummary

from django.http import HttpResponse
from django.template.loader import render_to_string
from weasyprint import HTML
from apps.workers.models import Worker
from apps.workers.models import WorkerVerification
from django.http import JsonResponse

import json
import requests
from django.shortcuts import render, redirect
from apps.workers.models import Worker
from apps.categories.models import Category
from apps.locations.models import Location
from django.http import JsonResponse, HttpResponseBadRequest

from django.http import JsonResponse
from django.template.loader import render_to_string
from django.views.decorators.csrf import csrf_exempt
import json
from datetime import datetime

from django.views.decorators.http import require_POST, require_GET
from apps.dashboard.utils import log_task_change, make_aware_datetime

from apps.workers.utils import add_task_to_worker

from django.db.models import Q
from difflib import SequenceMatcher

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

# ============================================================
# LOGIN/LOGOUT VIEWS
# ============================================================

def admin_login(request):
    if request.user.is_authenticated:
        return redirect("dashboard:home")

    # Session expired
    msg = None
    if request.GET.get("session_expired"):
        msg = "Your session expired. Please login again."

    if request.method == "POST":
        username = request.POST.get("username")
        password = request.POST.get("password")

        user = authenticate(request, username=username, password=password)

        if user and user.is_staff:
            login(request, user)
            return redirect("dashboard:home")
        else:
            msg = "Invalid username or password."

    return render(request, "dashboard/login.html", {"msg": msg})



@login_required(login_url='dashboard:login')
def admin_logout(request):
    """Logout view"""
    logout(request)
    messages.success(request, 'You have been logged out successfully')
    return redirect('dashboard:login')


# ============================================================
# DASHBOARD HOME
# ============================================================

@login_required(login_url='dashboard:login')
def dashboard_home(request):
    """Main dashboard - shows three main buckets"""
    
    # Statistics
    total_workers = Worker.objects.count()
    pending_workers = Worker.objects.filter(verification_status='pending').count()
    verified_workers = Worker.objects.filter(verification_status='verified').count()
    
    total_tasks = Task.objects.count()
    pending_tasks = Task.objects.filter(status='pending').count()
    active_tasks = Task.objects.filter(status='active').count()
    completed_tasks = Task.objects.filter(status='completed').count()
    
    total_requirements = Requirement.objects.count()
    pending_requirements = Requirement.objects.filter(status='pending').count()
    
    # Recent activities
    recent_workers = Worker.objects.order_by('-created_at')[:5]
    recent_tasks = Task.objects.order_by('-created_at')[:5]
    recent_requirements = Requirement.objects.order_by('-created_at')[:5]
    
    context = {
        'total_workers': total_workers,
        'pending_workers': pending_workers,
        'verified_workers': verified_workers,
        'total_tasks': total_tasks,
        'pending_tasks': pending_tasks,
        'active_tasks': active_tasks,
        'completed_tasks': completed_tasks,
        'total_requirements': total_requirements,
        'pending_requirements': pending_requirements,
        'recent_workers': recent_workers,
        'recent_tasks': recent_tasks,
        'recent_requirements': recent_requirements,
    }
    
    return render(request, 'dashboard/home.html', context)


# ============================================================
# WORKER MANAGEMENT (BUCKET 1)
# ============================================================

from datetime import datetime
@login_required(login_url='dashboard:login')
def worker_list(request):
    workers = Worker.objects.select_related(
        'primary_category', 'location'
    ).prefetch_related('secondary_categories')

    date = request.GET.get('date')

    # Other filters (keep as-is)
    search = request.GET.get('search') or ''
    status = request.GET.get('status') or ''
    primary_cat = request.GET.get('primary_category') or ''
    sub_cat = request.GET.get('subcategory') or ''
    location_query = request.GET.get('location_query') or ''

    if search:
        workers = workers.filter(
            Q(name__icontains=search) |
            Q(phone__icontains=search)
        )

    if status:
        workers = workers.filter(verification_status=status)

    if primary_cat:
        workers = workers.filter(primary_category_id=primary_cat)

    if sub_cat:
        workers = workers.filter(secondary_categories__id=sub_cat)

    if location_query:
        workers = workers.filter(
            Q(location__city__icontains=location_query) |
            Q(location__area_code__icontains=location_query) |
            Q(location__pincode__icontains=location_query) |
            Q(location__street_address__icontains=location_query) |
            Q(location__state__icontains=location_query)
        )

    if date:
        available_workers = []
        for worker in workers:
            tasks = worker.task_list or []
            is_busy = False

            for t in tasks:
                if t.get("scheduled_date") == date:
                    is_busy = True
                    break

            if not is_busy:
                available_workers.append(worker)

        workers = available_workers

    context = {
        "workers": workers,
        "selected": {
            "search": search,
            "date": date or '',
            "status": status,
            "primary_category": primary_cat,
            "subcategory": sub_cat,
            "location": location_query,
        },
        "categories": Category.objects.filter(category_type="primary"),
        "locations": Location.objects.all(),
    }

    return render(request, "dashboard/worker_list.html", context)

@login_required(login_url='dashboard:login')
def worker_add(request):
    if request.method != "POST":
        return redirect("dashboard:worker_list")

    phone = request.POST.get("phone")
    if not phone or not request.POST.get("name"):
        messages.error(request, "Name and Phone are required.")
        return redirect("dashboard:worker_list")

    
    if request.method == 'POST':
        try:
            worker = Worker()
            worker.name = request.POST.get('name')
            worker.phone = request.POST.get('phone')

            # Auto-fill WhatsApp if checkbox selected
            whatsapp_same = request.POST.get('same_as_phone')
            worker.whatsapp_no = worker.phone if whatsapp_same else request.POST.get('whatsapp_no')

            worker.age = request.POST.get('age')
            worker.aadhar_no = request.POST.get('aadhar_no')
            worker.geo_location_link = request.POST.get('geo_location_link')

            # Primary category
            worker.primary_category_id = request.POST.get('category')

            # Address typed by user
            address_input = request.POST.get('address')

            # Apply fuzzy logic
            matched_location = find_best_matching_location(address_input)

            if matched_location:
                worker.location = matched_location
            else:
                messages.error(request, "Service not available for this location. Please enter a correct address.")
                return redirect('dashboard:worker_list')
        
            # Images
            worker.aadhar_img_front = request.FILES.get('aadhar_img_front')
            worker.aadhar_img_back = request.FILES.get('aadhar_img_back')
            worker.selfie_img = request.FILES.get('selfie_img')
            worker.gender = request.POST.get('gender')

            # Verification Status
            worker.verification_status = request.POST.get(
                "verification_status", "pending"
            )

            # Ranking Score
            ranking_score = request.POST.get("ranking_score")
            worker.ranking_score = float(ranking_score) if ranking_score else 0


            worker.save()

            # Add subcategories
            worker.secondary_categories.set(request.POST.getlist('secondary_categories'))

            # After save, if 'verify_now' in POST, redirect to verify
            if request.POST.get('verify_now'):
                return redirect('dashboard:worker_verify', pk=worker.id)
            
            # Else normal
            messages.success(request, "Registration Successful!")
            return redirect('dashboard:worker_list')

        except Exception as e:
            messages.error(request, f"Registration error: {e}")
            print(e)

    categories = Category.objects.filter(category_type='primary')
    
    # For GET, render add form template
    return render(request, 'dashboard/worker_form.html', {
        'categories': categories,
        'title': 'Add Worker',
        'action_url': reverse('dashboard:worker_add'),
    })


@login_required(login_url='dashboard:login')
def worker_edit(request, pk):
    """Update worker with all fields and files"""
    worker = get_object_or_404(Worker, pk=pk)
    
    if request.method == "POST":
        phone = request.POST.get('phone')
        
        if not phone:
            messages.error(request, "Phone number is required.")
            return redirect('dashboard:worker_list')
        
        try:
            # Basic fields
            worker.name = request.POST.get('name', worker.name)
            worker.phone = phone
            worker.whatsapp_no = request.POST.get('whatsapp_no', worker.whatsapp_no)
            
            # Age - handle empty value
            age = request.POST.get('age')
            if age:
                worker.age = int(age)
            
            worker.gender = request.POST.get('gender', worker.gender)
            # Aadhar
            worker.aadhar_no = request.POST.get('aadhar_no', worker.aadhar_no)
            
            # Geo Location Link - NEW!
            worker.geo_location_link = request.POST.get('geo_location_link', worker.geo_location_link)
            
            # Category
            category_id = request.POST.get('primary_category')
            if category_id:
                worker.primary_category = Category.objects.filter(id=category_id).first()
            
            # Location
            address_input = request.POST.get('location')
              # Apply fuzzy logic
            matched_location = find_best_matching_location(address_input)

            if matched_location:
                worker.location = matched_location
            else:
                messages.error(request, "Service not available for this location. Please enter a correct address.")
                return redirect('dashboard:worker_list')
            
            # Verification Status - NEW!
            verification_status = request.POST.get('verification_status')
            if verification_status:
                worker.verification_status = verification_status
            
            # Ranking Score - NEW!
            ranking_score = request.POST.get('ranking_score')
            if ranking_score:
                worker.ranking_score = float(ranking_score)
            
            # Handle file uploads - NEW!
            if 'aadhar_img_front' in request.FILES:
                worker.aadhar_img_front = request.FILES['aadhar_img_front']
            
            if 'aadhar_img_back' in request.FILES:
                worker.aadhar_img_back = request.FILES['aadhar_img_back']
            
            if 'selfie_img' in request.FILES:
                worker.selfie_img = request.FILES['selfie_img']
            
            # Save worker
            worker.save()
            
            # Handle secondary categories (Many-to-Many) - NEW!
            secondary_cats = request.POST.getlist('secondary_categories')
            if secondary_cats:
                worker.secondary_categories.set(secondary_cats)
            else:
                worker.secondary_categories.clear()
            
            # If 'verify_now' in POST, redirect to verify
            if request.POST.get('verify_now'):
                return redirect('dashboard:worker_verify', pk=worker.id)
            
            messages.success(request, f"Worker {worker.name} updated successfully!")
            return redirect('dashboard:worker_list')
            
        except Exception as e:
            messages.error(request, f"Error updating worker: {str(e)}")
            return redirect('dashboard:worker_list')
    
    # GET request - this shouldn't happen with modal, but just in case
    return render(request, 'dashboard/worker_form.html', {
        'worker': worker,
        'categories': categories,
        'title': 'Edit Worker',
        'action_url': reverse('dashboard:worker_edit', kwargs={'pk': pk}),
    })

@login_required(login_url='dashboard:login')
def worker_verify(request, pk):
    """Handle worker verification form"""
    worker = get_object_or_404(Worker, pk=pk)
    
    if request.method == 'POST':
        # Collect all form data
        form_data = request.POST.dict()
        
        # Compute scores server-side (duplicate JS logic)
        section_scores = {}
        total_score = 0
        
        # PAGE 1 is basic, no score, but stay_years in experience
        
        # PAGE 2: EXPERIENCE & SKILL (25) including stay
        stay_years = int(form_data.get('stay_years', 0))
        stay_score = 5 if stay_years >= 3 else 3 if stay_years >= 1 else 0
        
        work_score = 0
        works = ['clean', 'plumb', 'elec']
        for key in works:
            if form_data.get(f'work_{key}') == 'on':
                years = int(form_data.get(f'{key}_exp', 0))
                work_score += 4 if years >= 3 else 2 if years >= 1 else 0
                if form_data.get(f'{key}_recent') == 'on':
                    work_score += 2
        
        exp_raw = stay_score + work_score
        section_scores['experience'] = min(exp_raw, 25)
        total_score += section_scores['experience']
        
        # PAGE 3: BEHAVIOR (20)
        behavior_raw = 0
        for i in range(1, 5):
            val = form_data.get(f'b{i}')
            behavior_raw += 5 if val == 'good' else 2 if val == 'average' else 0
        section_scores['behavior'] = min(behavior_raw, 20)
        total_score += section_scores['behavior']
        
        # PAGE 4: EDUCATION (10)
        edu_score = 0
        edu_val = form_data.get('edu')
        edu_score += 4 if edu_val == 'graduate' else 3 if edu_val == '12th' else 2 if edu_val == '10th' else 0
        if form_data.get('local') == 'yes':
            edu_score += 3
        if form_data.get('hindi') == 'yes':
            edu_score += 3
        section_scores['education'] = min(edu_score, 10)
        total_score += section_scores['education']
        
        # PAGE 5: LEGAL (15)
        legal_score = 0
        police = form_data.get('police')
        if police == 'yes':
            legal_score = 0
        elif police == 'no':
            agree = form_data.get('agree')
            legal_score = 15 if agree == 'yes' else 0
        section_scores['legal'] = legal_score
        total_score += legal_score
        
        # PAGE 6: AVAILABILITY (10)
        avail_score = 5 if form_data.get('emer') == 'yes' else 0
        travel_km = int(form_data.get('travel_km', 0))
        avail_score += 5 if travel_km >= 15 else 3 if travel_km >= 5 else 0
        section_scores['availability'] = min(avail_score, 10)
        total_score += section_scores['availability']
        
        # PAGE 7: OTHER (5)
        other_score = 2 if form_data.get('short_job') == 'yes' else 0
        other_score += 3 if form_data.get('tools') == 'yes' else 0
        section_scores['other'] = min(other_score, 5)
        total_score += other_score
        
        # PAGE 8: VERIFIER (15)
        verifier_raw = 0
        verifier_raw += 5 if form_data.get('v1') == 'yes' else 0
        verifier_raw += 5 if form_data.get('v2') == 'no' else 0
        verifier_raw += 5 if form_data.get('v3') == 'yes' else 0
        verifier_raw += 3 if form_data.get('v4') == 'yes' else 0
        verifier_raw += 2 if form_data.get('v5') == 'yes' else 0
        v6 = form_data.get('v6')
        verifier_raw += 5 if v6 == 'excellent' else 3 if v6 == 'avg' else 0
        verifier_score = round((verifier_raw / 25) * 15)
        section_scores['verifier'] = verifier_score
        total_score += verifier_score
        
        # Final status
        status = 'CONDITIONAL'
        if total_score >= 80:
            status = 'APPROVED'
        elif total_score < 50:
            status = 'REJECTED'
        
        risk_band = 'Medium Risk'
        if total_score >= 80:
            risk_band = 'Low Risk'
        elif total_score < 50:
            risk_band = 'High Risk'
        
        final_status = f"{status} ({risk_band})"
        
        # Save to WorkerVerification
        verification, created = WorkerVerification.objects.get_or_create(worker=worker)
        verification.final_status = final_status
        verification.total_score = total_score
        verification.breakdown = section_scores
        verification.raw_data = form_data  # Optional
        verification.save()
        
        # Update worker
        worker.ranking_score = total_score / 20  # Scale to 0-5
        worker.verification_status = 'verified' if total_score >= 80 else 'rejected' if total_score < 50 else 'under_review'
        worker.save()
        
        messages.success(request, f'Worker verified successfully! Score: {total_score}/100')
        return redirect('dashboard:worker_detail', pk=pk)
    
    context = {
        'worker': worker,
    }
    return render(request, 'dashboard/worker_verify.html', context)

@login_required(login_url='dashboard:login')
def worker_delete(request, pk):
    """Delete worker"""
    worker = get_object_or_404(Worker, pk=pk)
    worker_name = worker.name
    worker.delete()
    messages.success(request, f"Worker {worker_name} deleted successfully!")
    return redirect('dashboard:worker_list')



@login_required(login_url='dashboard:login')
def worker_detail(request, pk):
    """Worker detail view with actions"""
    worker = get_object_or_404(Worker, pk=pk)
    
    # Get worker's tasks
    worker_tasks = Task.objects.filter(worker=worker).order_by('-created_at')
    
    context = {
        'worker': worker,
        'worker_tasks': worker_tasks,
    }
    
    return render(request, 'dashboard/worker_detail.html', context)


@login_required(login_url='dashboard:login')
def worker_verify(request, pk):
    """Verify a worker"""
    worker = get_object_or_404(Worker, pk=pk)
    worker.verification_status = 'verified'
    worker.save()
    messages.success(request, f'Worker {worker.name} has been verified!')
    return redirect('dashboard:worker_detail', pk=pk)


@login_required(login_url='dashboard:login')
def worker_reject(request, pk):
    """Reject a worker"""
    worker = get_object_or_404(Worker, pk=pk)
    worker.verification_status = 'rejected'
    worker.save()
    messages.warning(request, f'Worker {worker.name} has been rejected.')
    return redirect('dashboard:worker_detail', pk=pk)


@login_required(login_url='dashboard:login')
def worker_pdf(request, pk):
    worker = get_object_or_404(Worker, pk=pk)
    html_string = render_to_string('dashboard/worker_pdf.html', {'worker': worker})
    pdf_file = HTML(string=html_string).write_pdf()
    
    response = HttpResponse(pdf_file, content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="Worker_{worker.name}.pdf"'
    return response

# ============================================================
# TASK MANAGEMENT (BUCKET 2)
# ============================================================
def clean_param(val):
    if not val or val == "None":
        return None
    return val

@login_required(login_url='dashboard:login')
def task_list(request):
    tasks = Task.objects.select_related('category', 'worker', 'location')

    search = request.GET.get('search', '').strip()
    status = request.GET.get('status', '').strip()
    category = request.GET.get('category', '').strip()
    worker = request.GET.get('worker', '').strip()
    location = request.GET.get('location', '').strip()
    date = request.GET.get('date', '').strip()

    # 🔍 Search
    if search:
        tasks = tasks.filter(
            Q(cust_name__icontains=search) |
            Q(cust_phone__icontains=search)
        )

    # ✅ Status filter
    if status:
        tasks = tasks.filter(status=status)

    # ✅ Category filter
    if category:
        tasks = tasks.filter(category_id=category)

    # ✅ Worker filter (by ID)
    if worker:
        tasks = tasks.filter(worker_id=worker)

    # ✅ Location filter
    if location:
        tasks = tasks.filter(location_id=location)

    # ✅ Date filter
    if date:
        tasks = tasks.filter(schedule_date__date=date)

    return render(request, 'dashboard/task_list.html', {
        'tasks': tasks,
        'categories': Category.objects.filter(category_type='primary'),
        'workers': Worker.objects.all(),
        'locations': Location.objects.all(),
        'status_choices': Task.STATUS_CHOICES,
        'selected': {
            'search': search,
            'status': status,
            'category': category,
            'worker': worker,
            'location': location,
            'date': date,
        }
    })

@login_required(login_url='dashboard:login')
def task_add(request):
    categories = Category.objects.all()
    workers = Worker.objects.all()

    if request.method == "POST":
        task = Task()

        # ---------- CUSTOMER ----------
        task.cust_name = request.POST.get("cust_name")
        task.cust_phone = request.POST.get("cust_phone")
        task.cust_whatsapp = request.POST.get("cust_whatsapp")
        task.pincode = request.POST.get("pincode")

        address_input = request.POST.get("cust_location")
        matched_location = find_best_matching_location(address_input)

        if not matched_location:
            messages.error(request, "Service not available in this location.")
            return redirect("dashboard:task_list")

        task.location = matched_location
        task.cust_location = address_input

        # ---------- CATEGORY ----------
        category = request.POST.get("category")
        task.category_id = category if category else None

        task.additional_info = request.POST.get("additional_info")
        task.payment_received_amt = request.POST.get("payment_received_amt") or 0

        # ---------- WORKER ----------
        worker_id = request.POST.get("worker")
        if worker_id:
            task.worker_id = worker_id

        # ---------- SCHEDULE ----------
        schedule_date = request.POST.get("schedule_date")
        task.schedule_date = make_aware_datetime(schedule_date)

        # ---------- IMAGE ----------
        if request.FILES.get("task_image"):
            task.task_image = request.FILES["task_image"]

        # 🔥 SAVE TASK FIRST (VERY IMPORTANT)
        task.save()
        
        # ---------- SUBCATEGORIES ----------
        subcat_ids = [
            s for s in request.POST.getlist("subcategories") if s.strip()
        ]
        task.subcategories.set(subcat_ids)

        # ---------- REQUIREMENT ----------
        req_id = request.POST.get("requirement_id")
        if req_id:
            task.requirement_id = req_id
            Requirement.objects.filter(id=req_id).update(status="fulfilled")
            task.save(update_fields=["requirement"])

        # ---------- 🔥 UPDATE WORKER TASK LIST ----------
        if task.worker:
            add_task_to_worker(task.worker, task)

        # ---------- LOG ----------
        log_task_change(task, action="created")
        
        messages.success(request, "Task created successfully.")
        return redirect("dashboard:task_list")

    return render(request, "dashboard/task_list.html", {
        "categories": categories,
        "workers": workers,
    })


@login_required(login_url='dashboard:login')
def edit_task(request, task_id):
    task = get_object_or_404(Task, id=task_id)
    categories = Category.objects.filter(category_type='primary')  # Only primary for main select
    all_categories = Category.objects.all()  # If needed elsewhere
    # Before task.save()
    old_task_snapshot = Task.objects.get(id=task.id)  # Snapshot before changes
    if request.method == "POST":
        task.cust_name = request.POST.get("cust_name")
        task.cust_phone = request.POST.get("cust_phone")
        task.cust_whatsapp = request.POST.get("cust_whatsapp")
        task.pincode = request.POST.get("pincode")

        address_input = request.POST.get("cust_location")
        matched_location = find_best_matching_location(address_input)

        if not matched_location:
            messages.error(request, "Service not available in this location.")
            return redirect("dashboard:task_list")

        task.location = matched_location
        task.cust_location = address_input

        task.category_id = request.POST.get("category") or None
        task.additional_info = request.POST.get("additional_info")
        task.payment_received_amt = request.POST.get("payment_received_amt") or 0

        wid = request.POST.get("worker")
        if wid:
            task.worker_id = wid
            task.worker_name = request.POST.get("worker_name")
            task.worker_phone = request.POST.get("worker_phone")
            task.worker_category = request.POST.get("worker_category")

        schedule_date = request.POST.get("schedule_date")
        task.schedule_date = make_aware_datetime(schedule_date)

        task.day_service_done = request.POST.get("day_service_done") or None
        task.status = request.POST.get("status")

        task.feedback = request.POST.get("feedback")
        task.rating = request.POST.get("rating") or None

        if request.FILES.get("task_image"):
            task.task_image = request.FILES["task_image"]

        # ---------- 🔥 UPDATE WORKER TASK LIST ----------
        if task.worker:
            add_task_to_worker(task.worker, task)

        task.save()

        # SUBCATEGORIES
        task.subcategories.set(request.POST.getlist("subcategories"))

        # LOG
        old_task = Task.objects.get(id=task.id)

        task.save()
        # After save
        log_task_change(task, action="updated", old_task=old_task_snapshot)


        messages.success(request, "Task updated successfully.")
        return redirect("dashboard:task_list")

    # 🔥 PREPARE SUBCATEGORY IDS FOR TEMPLATE
    selected_subcategory_ids = list(task.subcategories.values_list('id', flat=True))

    context = {
        "task": task,
        "categories": categories,
        "workers": Worker.objects.all(),
        # Pass as list - Django will render it as JavaScript array
        "selected_subcategory_ids": selected_subcategory_ids,
    }
    return render(request, "dashboard/task_edit_form.html", context)


@require_POST
@login_required(login_url='dashboard:login')
def delete_task(request, task_id):
    task = get_object_or_404(Task, id=task_id)
    task.delete()
    return JsonResponse({"success": True})

from django.db.models import Q
from django.shortcuts import render
from django.contrib.auth.decorators import login_required

@login_required(login_url='dashboard:login')
def assign_worker_popup(request):
    categories = Category.objects.filter(category_type="primary")
    workers = Worker.objects.select_related('primary_category', 'location')

    # Get params
    search = request.GET.get('search', '').strip()
    status = request.GET.get('status', '').strip()
    primary_category = request.GET.get('primary_category', '').strip()
    location_query = request.GET.get('location_query', '').strip()
    date = request.GET.get('date', '').strip()

    print(f"🔍 DEBUG: search='{search}', status='{status}', category='{primary_category}'")  # Django console

    # 🔍 Search (case-insensitive, partial match)
    if search:
        workers = workers.filter(
            Q(name__icontains=search) |
            Q(phone__icontains=search) |
            Q(aadhar_no__icontains=search)
        )
        print(f"📊 After search '{search}': {workers.count()} workers")

    # ✅ Status (only if you have workers with these exact values)
    if status:
        workers = workers.filter(verification_status=status)
        print(f"📊 After status '{status}': {workers.count()} workers")

    # At the top of AJAX branch, before filters:
    print(f"🔍 RAW REQUEST: {request.GET}")
    print(f"🔍 Category param: '{primary_category}' (type: {type(primary_category)})")

    # Test if category exists:
    if primary_category:
        cat_count = Category.objects.filter(id=primary_category).count()
        workers = workers.filter(primary_category_id=primary_category)
        print(f"🔍 Category {primary_category} exists: {bool(cat_count)}")
       

    # ✅ Location
    if location_query:
        workers = workers.filter(
            Q(location__city__icontains=location_query) |
            Q(location__area__icontains=location_query) |
            Q(location__pincode__icontains=location_query) |
            Q(location__name__icontains=location_query)  # add this
        )

    # ✅ Date
    if date:
        workers = workers.filter(~Q(busy_dates__icontains=date))  # use ~Q for exclude

    print(f"📊 FINAL: {workers.count()} workers")  # Check Django console

    context = {
        "workers": workers,
        "categories": categories,
        "selected": {
            "search": search,
            "status": status,
            "primary_category": primary_category,
            "location": location_query,
            "date": date,
        },
    }

    if request.GET.get("ajax") == "1":
        return render(request, "dashboard/assign_worker_table.html", context)
    
    return render(request, "dashboard/assign_worker_model.html", context)



@login_required(login_url='dashboard:login')
def task_detail(request, pk):
    """Task detail view"""
    task = get_object_or_404(Task, pk=pk)
    
    # Get available workers for assignment
    if task.category:
        available_workers = Worker.objects.filter(
            verification_status='verified',
            primary_category=task.category
        )
    else:
        available_workers = Worker.objects.filter(verification_status='verified')
    
    context = {
        'task': task,
        'available_workers': available_workers,
    }
    
    return render(request, 'dashboard/task_detail.html', context)


@login_required(login_url='dashboard:login')
def task_assign_worker(request, pk):
    """Assign worker to task"""
    if request.method == 'POST':
        task = get_object_or_404(Task, pk=pk)
        worker_id = request.POST.get('worker_id')
        
        if worker_id:
            worker = get_object_or_404(Worker, pk=worker_id)
            task.worker = worker
            task.worker_name = worker.name
            task.status = 'scheduled'
            task.save()
            
            messages.success(request, f'Task assigned to {worker.name}')
        
        return redirect('dashboard:task_detail', pk=pk)
    
    return redirect('dashboard:task_list')


@login_required(login_url='dashboard:login')
def task_update_status(request, pk):
    """Update task status"""
    if request.method == 'POST':
        task = get_object_or_404(Task, pk=pk)
        new_status = request.POST.get('status')
        
        if new_status in ['pending', 'scheduled', 'active', 'completed', 'cancelled']:
            task.status = new_status
            
            if new_status == 'completed':
                task.day_service_done = timezone.now().date()
            
            task.save()
            messages.success(request, f'Task status updated to {new_status}')
        
        return redirect('dashboard:task_detail', pk=pk)
    
    return redirect('dashboard:task_list')


@login_required(login_url='dashboard:login')
def task_create_from_requirement(request, requirement_id):
    """Create task from requirement"""
    requirement = get_object_or_404(Requirement, pk=requirement_id)
    
    # Create new task from requirement
    task = Task()
    task.cust_name = requirement.name
    task.cust_phone = requirement.number
    task.cust_location = requirement.location
    task.category = requirement.category
    task.schedule_date = requirement.scheduled_date or timezone.now()
    task.status = 'pending'
    
    # Parse location for pincode (if format is: "address, city - pincode")
    if ' - ' in requirement.location:
        task.pincode = requirement.location.split(' - ')[-1].strip()
    
    task.save()
    
    # Update requirement status
    requirement.status = 'fulfilled'
    requirement.save()
    
    messages.success(request, f'Task created from requirement #{requirement.requirement_id}')
    return redirect('dashboard:task_detail', pk=task.pk)

@csrf_exempt
def filter_workers(request):
    data = json.loads(request.body)
    workers = Worker.objects.all()

    # Name or Phone filter
    if data.get("name"):
        workers = workers.filter(
            Q(name__icontains=data["name"]) |
            Q(phone__icontains=data["name"])
        )

    # Age range
    if data.get("age_min"):
        workers = workers.filter(age__gte=data["age_min"])
    if data.get("age_max"):
        workers = workers.filter(age__lte=data["age_max"])

    # Primary Category
    if data.get("category"):
        workers = workers.filter(primary_category_id=data["category"])

    # Secondary Categories
    if data.get("subcategories"):
        workers = workers.filter(secondary_categories__id__in=data["subcategories"]).distinct()

    # Location match with task location
    if data.get("match_location") and data.get("task_location"):
        workers = workers.filter(location_id=data["task_location"])

    # Date availability filter
    if data.get("date"):
        selected_date = data["date"]
        workers = workers.exclude(busy_dates__icontains=selected_date)

    html = render_to_string("dashboard/assign_worker_table.html", {"workers": workers})
    return JsonResponse({"html": html})

# ============================================================
# TASK LOG HISTORY (BUCKET 3)
# ============================================================

@login_required(login_url='dashboard:login')
def task_log_history(request):
    """View all calling summaries and task logs"""
    
    # Get calling summaries
    calling_logs = CallingSummary.objects.all().select_related(
        'task', 'worker', 'category'
    ).order_by('-created_at')
    
    # Get all requirements
    requirements = Requirement.objects.all().select_related(
        'category', 'worker'
    ).order_by('-created_at')
    
    # Filters
    date_from = request.GET.get('date_from')
    date_to = request.GET.get('date_to')
    status = request.GET.get('status')
    
    if date_from:
        calling_logs = calling_logs.filter(created_at__gte=date_from)
        requirements = requirements.filter(created_at__gte=date_from)
    
    if date_to:
        calling_logs = calling_logs.filter(created_at__lte=date_to)
        requirements = requirements.filter(created_at__lte=date_to)
    
    if status:
        requirements = requirements.filter(status=status)
    
    context = {
        'calling_logs': calling_logs[:50],  # Limit to 50 recent logs
        'requirements': requirements[:50],
        'date_from': date_from,
        'date_to': date_to,
        'selected_status': status,
    }
    
    return render(request, 'dashboard/task_log_history.html', context)


@login_required(login_url='dashboard:login')
def requirement_detail(request, pk):
    """Requirement detail view"""
    requirement = get_object_or_404(Requirement, pk=pk)
    
    # Check if task already created from this requirement
    related_tasks = Task.objects.filter(
        cust_name=requirement.name,
        cust_phone=requirement.number
    )
    
    context = {
        'requirement': requirement,
        'related_tasks': related_tasks,
    }
    
    return render(request, 'dashboard/requirement_detail.html', context)

# Replace these functions in apps/dashboard/views.py

@login_required(login_url='dashboard:login')
def calling_log_detail(request, log_id):
    log = get_object_or_404(CallingSummary, id=log_id)

    return render(request, "dashboard/calling_log_detail.html", {
        "log": log
    })

from django.core.paginator import Paginator

@login_required(login_url='dashboard:login')
def task_log_history(request):
    logs_qs = CallingSummary.objects.select_related(
        'task', 'worker', 'category'
    ).order_by('-created_at')

    requirements = Requirement.objects.select_related('category').order_by('-created_at')[:50]

    # === FILTERS ===
    search = request.GET.get('search', '').strip()        # Task ID, name, phone
    action = request.GET.get('action')
    worker_id = request.GET.get('worker')
    category_id = request.GET.get('category')
    date_from = request.GET.get('date_from')
    date_to = request.GET.get('date_to')

    if search:
        logs_qs = logs_qs.filter(
            Q(task__id__icontains=search) |
            Q(name__icontains=search) |
            Q(phone__icontains=search) |
            Q(caller_name__icontains=search)
        )

    if action:
        logs_qs = logs_qs.filter(action=action)

    if worker_id:
        logs_qs = logs_qs.filter(worker_id=worker_id)

    if category_id:
        logs_qs = logs_qs.filter(category_id=category_id)

    if date_from:
        logs_qs = logs_qs.filter(created_at__date__gte=date_from)

    if date_to:
        logs_qs = logs_qs.filter(created_at__date__lte=date_to)

    # Pagination
    paginator = Paginator(logs_qs, 15)
    page_number = request.GET.get('page')
    calling_logs = paginator.get_page(page_number)

    # In your task_log_history view
    context = {
        'calling_logs': calling_logs,
        'requirements': requirements,
        'categories': Category.objects.filter(category_type='primary'),
        'workers': Worker.objects.select_related('primary_category').all(),
        'selected': {
            'search': request.GET.get('search', ''),
            'action': request.GET.get('action', ''),
            'worker': request.GET.get('worker', ''),
            'category': request.GET.get('category', ''),
            'date_from': request.GET.get('date_from', ''),
            'date_to': request.GET.get('date_to', ''),
        }
    }
    return render(request, 'dashboard/task_log_history.html', context)

from django.shortcuts import render

def home(request):
    context = {
        "cleaning_subcategories": [
            "Full Home", "Kitchen", "Bathroom", "Sofa", "Mattress", "Office"
        ],
        "cleaning_services": [
            {"name": "Home Cleaning", "desc": "Complete house cleaning"},
            {"name": "Kitchen Deep Clean", "desc": "Oil & grease removal"},
            {"name": "Bathroom Deep Clean", "desc": "Tiles & fittings"},
            {"name": "Sofa Shampoo", "desc": "Fabric care"},
        ],
        "handyman_subcategories": [
            "Electrician", "Plumber", "Carpenter", "Painter", "AC Service"
        ],
        "handyman_services": [
            {"name": "Home Painting", "desc": "Interior & exterior"},
            {"name": "Electrical Repair", "desc": "Switches & wiring"},
            {"name": "Minor Plumbing", "desc": "Leak & tap repair"},
        ],
        "faqs": [
            {"q": "What is SahayakCircle?", "a": "We connect customers with verified local workers."},
            {"q": "Is it safe?", "a": "Workers go through basic verification."},
            {"q": "How do I pay?", "a": "Pay directly after service confirmation."},
        ],
        "popular_tags": [
            "Home Cleaning", "Electrician", "Plumber", "AC Service",
            "Pest Control", "Carpenter", "Salon at Home"
        ]
    }
    return render(request, "public/home.html", context)