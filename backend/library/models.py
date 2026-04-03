from django.db import models
from students.models import Student
from users.models import User

class LibraryBook(models.Model):
    """Book inventory for the school library."""
    title = models.CharField(max_length=200)
    author = models.CharField(max_length=200)
    isbn = models.CharField(max_length=20, blank=True, null=True, unique=True)
    category = models.CharField(max_length=100, blank=True, null=True, help_text="e.g. Science, Literature, History")
    publisher = models.CharField(max_length=200, blank=True, null=True)
    publish_year = models.IntegerField(blank=True, null=True)
    total_copies = models.IntegerField(default=1)
    available_copies = models.IntegerField(default=1)
    shelf_location = models.CharField(max_length=50, blank=True, null=True, help_text="e.g. Shelf A3, Row 2")
    added_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    date_added = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['title']

    def __str__(self):
        return f"{self.title} by {self.author}"

class BookLoan(models.Model):
    """Tracks book borrowing and returns."""
    STATUS_CHOICES = (
        ('BORROWED', 'Borrowed'),
        ('RETURNED', 'Returned'),
        ('OVERDUE', 'Overdue'),
    )
    book = models.ForeignKey(LibraryBook, on_delete=models.CASCADE, related_name='loans')
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='book_loans')
    issued_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='issued_loans')
    borrow_date = models.DateField(auto_now_add=True)
    due_date = models.DateField()
    return_date = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='BORROWED')

    class Meta:
        ordering = ['-borrow_date']

    def __str__(self):
        return f"{self.student} borrowed '{self.book.title}' — {self.status}"
