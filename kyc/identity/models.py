from django.db import models
import uuid

class VerifiedIdentity(models.Model):
    # The unique hash generated from biometrics (The "Human ID")
    nullifier_hash = models.CharField(max_length=255, unique=True, db_index=True)
    
    # User metadata
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    document_id = models.CharField(max_length=50, unique=True)
    
    # Security/Audit fields
    verified_at = models.DateTimeField(auto_now_add=True)
    device_id = models.CharField(max_length=255, blank=True, null=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name} - {self.nullifier_hash[:10]}..."