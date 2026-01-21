"""
Views for serving the React frontend
"""
from django.shortcuts import render


def frontend(request):
    """
    Serve the React frontend for all non-API routes.
    This allows React Router to handle client-side routing.
    """
    return render(request, "index.html")
