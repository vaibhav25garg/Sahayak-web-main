from django.db import models
import random, string
from apps.categories.models import Category
from apps.locations.models import Location


def generate_random_id(length=None):
    if length is None:
        length = random.randint(15, 20)
    chars = string.ascii_uppercase + string.digits
    return ''.join(random.choice(chars) for _ in range(length))


class Worker(models.Model):

    # ------------------
    # PRIMARY KEY
    # ------------------
    id = models.CharField(
        primary_key=True,
        max_length=25,
        editable=False,
        unique=True
    )

    # ------------------
    # CHOICES
    # ------------------
    VERIFICATION_STATUS = (
        ('verified', 'Verified'),
        ('rejected', 'Rejected'),
        ('under_review', 'Under Review'),
        ('pending', 'Pending'),
    )

    GENDER_CHOICES = (
        ('male', 'Male'),
        ('female', 'Female'),
        ('other', 'Other'),
    )

    # ------------------
    # BASIC INFO
    # ------------------
    name = models.CharField(max_length=200)
    phone = models.CharField(max_length=15)
    whatsapp_no = models.CharField(max_length=15, blank=True, null=True)
    age = models.IntegerField(blank=True, null=True)
    gender = models.CharField(
        max_length=10,
        choices=GENDER_CHOICES,
        blank=True,
        null=True
    )
    aadhar_no = models.CharField(max_length=12, unique=True, blank=True, null=True)

    # ------------------
    # CATEGORY
    # ------------------
    primary_category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        related_name='primary_workers'
    )
    secondary_categories = models.ManyToManyField(
        Category,
        blank=True,
        related_name='secondary_workers'
    )

    # ------------------
    # LOCATION
    # ------------------
    location = models.ForeignKey(
        Location,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    geo_location_link = models.URLField(blank=True, null=True)

    # ------------------
    # TASK HISTORY (🔥 NEW)
    # ------------------
    task_list = models.JSONField(
        default=list,
        blank=True,
        help_text="List of task objects assigned to this worker"
    )

    # ------------------
    # PERFORMANCE
    # ------------------
    ranking_score = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0
    )

    # ------------------
    # VERIFICATION
    # ------------------
    verification_status = models.CharField(
        max_length=20,
        choices=VERIFICATION_STATUS,
        default='pending'
    )

    aadhar_img_front = models.ImageField(upload_to='workers/aadhar/', blank=True, null=True)
    aadhar_img_back = models.ImageField(upload_to='workers/aadhar/', blank=True, null=True)
    selfie_img = models.ImageField(upload_to='workers/selfies/', blank=True, null=True)

    # ------------------
    # META
    # ------------------
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'workers'
        ordering = ['-ranking_score', 'name']

    def save(self, *args, **kwargs):
        if not self.id:
            new_id = generate_random_id()
            while Worker.objects.filter(id=new_id).exists():
                new_id = generate_random_id()
            self.id = new_id
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} - {self.phone}"

class WorkerVerification(models.Model):
    worker = models.OneToOneField(Worker, on_delete=models.CASCADE, related_name='verification')
    final_status = models.CharField(max_length=50, blank=True)
    total_score = models.IntegerField(default=0)
    breakdown = models.JSONField(default=dict, blank=True)  # Section-wise scores
    raw_data = models.JSONField(default=dict, blank=True)  # Optional: store all form inputs
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'worker_verifications'

    def __str__(self):
        return f"Verification for {self.worker.name} - Score: {self.total_score}"