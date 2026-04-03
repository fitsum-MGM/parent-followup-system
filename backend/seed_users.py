import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'server.settings')
django.setup()

from django.contrib.auth import get_user_model
from students.models import Student, ClassRoom
from communication.models import Announcement, Event, Notification, Message
from library.models import LibraryBook, BookLoan

User = get_user_model()

def clear_database():
    print("Clearing database...")
    # Delete in order to respect potential dependencies if needed, 
    # though CASCADE handles most.
    BookLoan.objects.all().delete()
    LibraryBook.objects.all().delete()
    Notification.objects.all().delete()
    Message.objects.all().delete()
    Event.objects.all().delete()
    Announcement.objects.all().delete()
    Student.objects.all().delete()
    ClassRoom.objects.all().delete()
    User.objects.all().delete()
    print("Database cleared.")

def seed_users():
    print("Creating one user per role...")
    
    password = "password"
    
    users_data = [
        {
            "username": "admin",
            "email": "admin@example.com",
            "role": "ADMIN",
            "first_name": "System",
            "last_name": "Administrator"
        },
        {
            "username": "principal",
            "email": "principal@example.com",
            "role": "PRINCIPAL",
            "first_name": "Abebe",
            "last_name": "Bekele"
        },
        {
            "username": "dept_head",
            "email": "depthead@example.com",
            "role": "DEPARTMENT_HEAD",
            "first_name": "Tigist",
            "last_name": "Haile",
            "department": "Natural Science"
        },
        {
            "username": "teacher",
            "email": "teacher@example.com",
            "role": "TEACHER",
            "first_name": "Dawit",
            "last_name": "Mekonnen",
            "department": "Mathematics"
        },
        {
            "username": "librarian",
            "email": "librarian@example.com",
            "role": "LIBRARIAN",
            "first_name": "Yosef",
            "last_name": "Tadesse"
        },
        {
            "username": "registrar",
            "email": "registrar@example.com",
            "role": "REGISTRAR",
            "first_name": "Hana",
            "last_name": "Girma"
        },
        {
            "username": "parent",
            "email": "parent@example.com",
            "role": "PARENT",
            "first_name": "Kebede",
            "last_name": "Tesfaye"
        },
        {
            "username": "student",
            "email": "student@example.com",
            "role": "STUDENT",
            "first_name": "Biniam",
            "last_name": "Kebede"
        }
    ]

    created_users = {}

    for data in users_data:
        user = User.objects.create_user(
            username=data['username'],
            email=data['email'],
            password=password,
            first_name=data['first_name'],
            last_name=data['last_name'],
            role=data['role'],
            department=data.get('department', '')
        )
        
        if data['role'] == 'ADMIN':
            user.is_superuser = True
            user.is_staff = True
            user.save()
            
        created_users[data['role']] = user
        print(f"Created {data['role']}: {user.username}")

    # Create a Classroom and Student Profile for the student user
    print("Creating Student Profile and Classroom...")
    classroom = ClassRoom.objects.create(
        name="9A",
        grade_level="Grade 9",
        section="A",
        academic_year="2025/26",
        capacity=50
    )
    
    Student.objects.create(
        user=created_users['STUDENT'],
        parent=created_users['PARENT'],
        grade_level="Grade 9",
        classroom=classroom,
        student_id_number="STU001",
        gender="M"
    )
    print("Student profile and classroom created.")

if __name__ == "__main__":
    clear_database()
    seed_users()
    print("Done! Database reset and seeded with one user per role.")
