
# ============================================================
# apps/public/urls.py - Same as before
# ============================================================
from django.urls import path, include
from . import views

app_name = 'public'

urlpatterns = [
    path("api/", include("apps.public.api_urls")),
]
