from django.contrib import admin
from .models import LibraryBook, BookLoan

@admin.register(LibraryBook)
class LibraryBookAdmin(admin.ModelAdmin):
    list_display = ('title', 'author', 'category', 'available_copies', 'total_copies', 'shelf_location')
    list_filter = ('category', 'publish_year')
    search_fields = ('title', 'author', 'isbn')

@admin.register(BookLoan)
class BookLoanAdmin(admin.ModelAdmin):
    list_display = ('book', 'student', 'status', 'borrow_date', 'due_date', 'return_date')
    list_filter = ('status', 'borrow_date', 'due_date')
    search_fields = ('book__title', 'student__user__first_name', 'student__user__last_name')
