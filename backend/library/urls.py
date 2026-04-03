from django.urls import path
from view_controllers import LibraryBookListView, BookLoanListView, BookLoanReturnView

urlpatterns = [
    path('books/', LibraryBookListView.as_view(), name='library-book-list'),
    path('loans/', BookLoanListView.as_view(), name='book-loan-list'),
    path('loans/<int:loan_id>/return/', BookLoanReturnView.as_view(), name='book-loan-return'),
]
