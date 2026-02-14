from django.urls import path
from . import views

app_name = 'public'

urlpatterns = [
    path("", views.home, name="home"),
    path("worker_registration/", views.worker_registration, name="worker_registration"),
    path("requirement_form/", views.requirement_form, name="requirement_form"),
]
