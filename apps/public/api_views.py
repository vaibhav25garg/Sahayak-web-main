from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from apps.workers.models import Worker
from apps.requirements.models import Requirement
from apps.locations.utils import find_best_matching_location
from django.utils import timezone
from datetime import datetime
from apps.categories.models import Category
import uuid
import json

@csrf_exempt
@require_POST
def create_requirement_api(request):
    try:
        if request.content_type == "application/json":
            data = json.loads(request.body)
        else:
            data = request.POST

        print("==== API HIT ====")
        print("DATA:", data)

        category = data.get("category")

        if not category:
            return JsonResponse(
                {"success": False, "error": "category is required"},
                status=400
            )

        # If category is name, map it to ID
        if isinstance(category, str) and not category.isdigit():
            from apps.categories.models import Category
            category_obj = Category.objects.filter(name__iexact=category).first()
            if not category_obj:
                return JsonResponse(
                    {"success": False, "error": "Invalid category"},
                    status=400
                )
            category_id = category_obj.id
        else:
            category_id = int(category)

        requirement_id = f"REQ-{uuid.uuid4().hex[:8].upper()}"

        requirement = Requirement.objects.create(
            requirement_id=requirement_id,
            name=data.get("name"),
            number=data.get("phone"),
            location=f"{data.get('address')}, {data.get('landmark','')}, {data.get('city')} - {data.get('pincode')}",
            category_id=category_id,
            status="pending",
            scheduled_date=timezone.make_aware(
                datetime.strptime(data.get("preferred_date"), "%Y-%m-%d")
            ) if data.get("preferred_date") else None
        )

        return JsonResponse({
            "success": True,
            "message": "Requirement submitted successfully",
            "requirement_id": requirement_id
        })

    except Exception as e:
        return JsonResponse(
            {"success": False, "error": str(e)},
            status=400
        )


@csrf_exempt
@require_POST
def worker_registration_api(request):
    try:
        data = request.POST
        files = request.FILES

        print("==== WORKER API HIT ====")
        print("POST:", data)
        print("FILES:", files)

        # ---- BASIC VALIDATION ----
        required_fields = [
            "name", "phone", "age", "aadhar_no",
            "address", "pincode", "category"
        ]

        for field in required_fields:
            if not data.get(field):
                return JsonResponse(
                    {"success": False, "error": f"{field} is required"},
                    status=400
                )

        if not files.get("aadhar_img_front"):
            return JsonResponse({"success": False, "error": "Aadhar front image required"}, status=400)

        if not files.get("aadhar_img_back"):
            return JsonResponse({"success": False, "error": "Aadhar back image required"}, status=400)

        if not files.get("selfie_img"):
            return JsonResponse({"success": False, "error": "Selfie image required"}, status=400)

        # ---- LOCATION CHECK ----
        location = find_best_matching_location(data.get("address"))
        if not location:
            return JsonResponse(
                {"success": False, "error": "Service not available in this location"},
                status=400
            )

        category_value = data.get("category")

        if category_value.isdigit():
            category_id = int(category_value)
        else:
            category_obj = Category.objects.filter(name__iexact=category_value).first()
            if not category_obj:
                return JsonResponse(
                    {"success": False, "error": "Invalid category"},
                    status=400
                )
            category_id = category_obj.id

        
        # ---- CREATE WORKER ----
        worker = Worker.objects.create(
            name=data.get("name"),
            phone=data.get("phone"),
            whatsapp_no=data.get("whatsapp_no") or data.get("phone"),
            age=int(data.get("age")),
            aadhar_no=data.get("aadhar_no"),
            primary_category_id=category_id,
            location=location,
            aadhar_img_front=files.get("aadhar_img_front"),
            aadhar_img_back=files.get("aadhar_img_back"),
            selfie_img=files.get("selfie_img"),
        )

        # ---- SUB CATEGORIES ----
        # ---- SUB CATEGORIES (CORRECT USING parent FK) ----
        sub_category_names = data.getlist("secondary_categories")

        if sub_category_names:
            primary_category = Category.objects.get(id=category_id)

            sub_category_objs = list(
                Category.objects.filter(
                    name__in=sub_category_names,
                    category_type='subcategory',
                    parent=primary_category
                )
            )

            if len(sub_category_objs) != len(sub_category_names):
                return JsonResponse(
                    {
                        "success": False,
                        "error": "One or more subcategories are invalid"
                    },
                    status=400
                )

            worker.secondary_categories.set(sub_category_objs)


        return JsonResponse({
            "success": True,
            "message": "Worker registered successfully",
            "worker_id": worker.id
        })

    except Exception as e:
        return JsonResponse(
            {"success": False, "error": str(e)},
            status=400
        )

from django.views.decorators.http import require_GET

@require_GET
def category_list_api(request):
    primary_categories = Category.objects.filter(
        category_type='primary'
    ).prefetch_related('subcategories')

    data = []
    for cat in primary_categories:
        data.append({
            "id": cat.id,
            "name": cat.name,
            "image_url": cat.image.url if cat.image else None,
            "subcategories": [
                {
                    "id": sub.id,
                    "name": sub.name,
                    "image_url": sub.image.url if sub.image else None,
                }
                for sub in cat.subcategories.filter(category_type='subcategory')
            ]
        })

    return JsonResponse({
        "success": True,
        "categories": data
    })
