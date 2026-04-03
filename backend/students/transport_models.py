from django.db import models
from students.models import Student

class TransportRecord(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='transport_records')
    bus_route = models.CharField(max_length=100)
    check_in_time = models.DateTimeField(null=True, blank=True)
    check_out_time = models.DateTimeField(null=True, blank=True)
    date = models.DateField(auto_now_add=True)

    def __str__(self):
        return f"Transport for {self.student} on {self.date}"
