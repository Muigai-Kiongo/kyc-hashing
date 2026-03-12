from django.contrib import admin
from .models import VerifiedIdentity

@admin.register(VerifiedIdentity)
class VerifiedIdentityAdmin(admin.ModelAdmin):
    # What columns to show in the list view
    list_display = ('first_name', 'last_name', 'document_id', 'nullifier_hash_short', 'verified_at')
    
    # Add a search bar for names and IDs
    search_fields = ('first_name', 'last_name', 'document_id', 'nullifier_hash')
    
    # Add a filter sidebar on the right
    list_filter = ('verified_at',)
    
    # Read-only fields (so you can't accidentally change a hash)
    readonly_fields = ('nullifier_hash', 'verified_at')

    # Helper to show a shorter version of the hash in the table
    def nullifier_hash_short(self, obj):
        return f"{obj.nullifier_hash[:10]}..."
    nullifier_hash_short.short_description = "Nullifier Hash"