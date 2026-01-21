from django.urls import path
from . import api_views

urlpatterns = [
    path("requirement/", api_views.create_requirement_api),
    path("worker/", api_views.worker_registration_api),
    path("categories/", api_views.category_list_api),  # 👈 NEW
]
