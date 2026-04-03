"""
Seed the database with realistic Ethiopian school data for Tana Hayk General Secondary School.
Usage: python manage.py seed_data
"""
import random
from datetime import date, time, timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from users.models import User
from students.models import Student, ClassRoom
from academics.models import (
    AcademicYear, Subject, Timetable, ExamSchedule,
    DisciplinaryRecord, Attendance, Grade, BehaviorNote
)
from communication.models import Announcement, Event, Notification, Message
from library.models import LibraryBook, BookLoan


# ─── Realistic Ethiopian Data ─────────────────────────────────────────────────
MALE_NAMES = [
    ('Abebe', 'Kebede'), ('Dawit', 'Tadesse'), ('Yohannes', 'Gebre'),
    ('Samuel', 'Asefa'), ('Henok', 'Alemu'), ('Biniam', 'Worku'),
    ('Nahom', 'Haile'), ('Kidus', 'Mulugeta'), ('Eyob', 'Tesfaye'),
    ('Abel', 'Bekele'), ('Fitsum', 'Girma'), ('Yared', 'Fikre'),
    ('Bereket', 'Assefa'), ('Dagmawi', 'Mengistu'), ('Mekdes', 'Solomon'),
]

FEMALE_NAMES = [
    ('Hiwot', 'Mekonnen'), ('Tigist', 'Yilma'), ('Meron', 'Desta'),
    ('Bethlehem', 'Hailu'), ('Rahel', 'Teshome'), ('Sara', 'Abate'),
    ('Liya', 'Negash'), ('Selam', 'Berhane'), ('Yemisrach', 'Alem'),
    ('Eden', 'Fekadu'), ('Mahlet', 'Getachew'), ('Tsion', 'Wolde'),
    ('Feven', 'Demissie'), ('Nardos', 'Eshetu'), ('Ruth', 'Abera'),
]

SUBJECT_DATA = [
    ('Mathematics', 'MATH101', 'Natural Science', 5),
    ('Physics', 'PHYS101', 'Natural Science', 4),
    ('Chemistry', 'CHEM101', 'Natural Science', 4),
    ('Biology', 'BIOL101', 'Natural Science', 4),
    ('English', 'ENG101', 'Language', 4),
    ('Amharic', 'AMH101', 'Language', 4),
    ('History', 'HIST101', 'Social Science', 3),
    ('Geography', 'GEO101', 'Social Science', 3),
    ('Civics', 'CIV101', 'Social Science', 3),
    ('ICT', 'ICT101', 'Technology', 3),
]

BOOK_DATA = [
    ('Mathematics Grade 9', 'Ministry of Education', 'Science', 10),
    ('Mathematics Grade 10', 'Ministry of Education', 'Science', 10),
    ('Physics Grade 9', 'Ministry of Education', 'Science', 8),
    ('Physics Grade 10', 'Ministry of Education', 'Science', 8),
    ('Chemistry Grade 9-10', 'Ministry of Education', 'Science', 8),
    ('Biology Grade 9-10', 'Ministry of Education', 'Science', 8),
    ('English for Ethiopia Grade 9', 'Ministry of Education', 'Language', 12),
    ('English for Ethiopia Grade 10', 'Ministry of Education', 'Language', 12),
    ('Amharic Literature', 'Addis Ababa University Press', 'Language', 6),
    ('History of Ethiopia', 'Berhanena Selam Press', 'Social Science', 5),
    ('World Geography', 'Oxford University Press', 'Social Science', 5),
    ('Introduction to ICT', 'Tech Education Press', 'Technology', 6),
    ('Things Fall Apart', 'Chinua Achebe', 'Literature', 4),
    ('The Beautiful Ones Are Not Yet Born', 'Ayi Kwei Armah', 'Literature', 3),
    ('Ethiopian Folktales', 'Abebe Desta', 'Literature', 5),
]


class Command(BaseCommand):
    help = 'Seed the database with realistic test data for Tana Hayk School'

    def handle(self, *args, **options):
        self.stdout.write(self.style.WARNING('🌱 Seeding database...'))

        # ─── 1. Create Users ──────────────────────────────────────────────
        self.stdout.write('  Creating users...')

        admin = self._create_user('admin', 'admin123', 'ADMIN', 'Ato', 'Admin', 'admin@tanahayk.edu.et', '+251911000001')
        principal = self._create_user('principal', 'principal123', 'PRINCIPAL', 'Dr. Alemayehu', 'Tadesse', 'principal@tanahayk.edu.et', '+251911000002')

        dept_heads = []
        dh_data = [
            ('dept_natural', 'dept123', 'Ato Kassahun', 'Bekele', 'Natural Science'),
            ('dept_social', 'dept123', 'W/ro Almaz', 'Gebre', 'Social Science'),
        ]
        for uname, pwd, first, last, dept in dh_data:
            u = self._create_user(uname, pwd, 'DEPARTMENT_HEAD', first, last, f'{uname}@tanahayk.edu.et', f'+2519110000{random.randint(10,99)}')
            u.department = dept
            u.save()
            dept_heads.append(u)

        teachers = []
        teacher_names = random.sample(MALE_NAMES[:8] + FEMALE_NAMES[:4], 6)
        for i, (first, last) in enumerate(teacher_names):
            t = self._create_user(f'teacher{i+1}', 'teacher123', 'TEACHER', first, last,
                                  f'teacher{i+1}@tanahayk.edu.et', f'+2519120000{i+10}')
            teachers.append(t)

        librarian = self._create_user('librarian', 'lib123', 'LIBRARIAN', 'Wubit', 'Eshetu',
                                      'librarian@tanahayk.edu.et', '+251911000020')

        registrar = self._create_user('registrar', 'registrar123', 'REGISTRAR', 'Selamsew', 'Fikre',
                                      'registrar@tanahayk.edu.et', '+251911000030')

        parents = []
        parent_pool = random.sample(MALE_NAMES[5:] + FEMALE_NAMES[5:], 10)
        for i, (first, last) in enumerate(parent_pool):
            p = self._create_user(f'parent{i+1}', 'parent123', 'PARENT', first, last,
                                  f'parent{i+1}@tanahayk.edu.et', f'+2519130000{i+10}')
            parents.append(p)

        student_users = []
        student_pool = MALE_NAMES[:10] + FEMALE_NAMES[:10]
        random.shuffle(student_pool)
        for i, (first, last) in enumerate(student_pool[:20]):
            su = self._create_user(f'student{i+1}', 'student123', 'STUDENT', first, last,
                                   f'student{i+1}@tanahayk.edu.et', f'+2519140000{i+10}')
            student_users.append(su)

        self.stdout.write(self.style.SUCCESS(f'  ✅ Created {User.objects.count()} users'))

        # ─── 2. Academic Year ─────────────────────────────────────────────
        self.stdout.write('  Creating academic year...')
        ay, _ = AcademicYear.objects.get_or_create(
            name='2025/26',
            defaults={'start_date': date(2025, 9, 1), 'end_date': date(2026, 7, 15), 'is_current': True}
        )

        # ─── 3. Subjects ─────────────────────────────────────────────────
        self.stdout.write('  Creating subjects...')
        subjects = []
        for name, code, dept, credit in SUBJECT_DATA:
            s, _ = Subject.objects.get_or_create(name=name, defaults={'code': code, 'department': dept, 'credit_hours': credit})
            subjects.append(s)

        # ─── 4. Classrooms ────────────────────────────────────────────────
        self.stdout.write('  Creating classrooms...')
        classrooms = []
        cr_data = [
            ('9A', 'Grade 9', 'A'), ('9B', 'Grade 9', 'B'),
            ('10A', 'Grade 10', 'A'), ('10B', 'Grade 10', 'B'),
        ]
        for i, (name, gl, sec) in enumerate(cr_data):
            cr, _ = ClassRoom.objects.get_or_create(
                name=name,
                defaults={
                    'grade_level': gl, 'section': sec,
                    'homeroom_teacher': teachers[i] if i < len(teachers) else None,
                    'academic_year': '2025/26', 'capacity': 50
                }
            )
            classrooms.append(cr)

        # ─── 5. Students ─────────────────────────────────────────────────
        self.stdout.write('  Creating students...')
        students = []
        for i, su in enumerate(student_users):
            cr = classrooms[i % len(classrooms)]
            parent = parents[i % len(parents)]
            gender = 'M' if i < 10 else 'F'
            dob = date(2008, random.randint(1, 12), random.randint(1, 28))
            st, _ = Student.objects.get_or_create(
                user=su,
                defaults={
                    'parent': parent,
                    'grade_level': cr.grade_level,
                    'assigned_class': cr.name,
                    'classroom': cr,
                    'student_id_number': f'TH-{2025}-{i+1:04d}',
                    'date_of_birth': dob,
                    'gender': gender,
                }
            )
            students.append(st)
        self.stdout.write(self.style.SUCCESS(f'  ✅ Created {len(students)} students'))

        # ─── 6. Timetable ────────────────────────────────────────────────
        self.stdout.write('  Creating timetable...')
        days = ['MON', 'TUE', 'WED', 'THU', 'FRI']
        periods = [
            (time(8, 0), time(8, 45)), (time(8, 50), time(9, 35)),
            (time(9, 45), time(10, 30)), (time(10, 35), time(11, 20)),
            (time(13, 0), time(13, 45)), (time(13, 50), time(14, 35)),
        ]
        tt_count = 0
        for cr in classrooms:
            for day in days:
                for pi, (st, et) in enumerate(periods[:4]):
                    subj = subjects[(hash(f'{cr.name}{day}{pi}')) % len(subjects)]
                    tchr = teachers[pi % len(teachers)]
                    _, created = Timetable.objects.get_or_create(
                        classroom=cr, day=day, start_time=st,
                        defaults={
                            'subject': subj, 'teacher': tchr,
                            'end_time': et, 'room_number': f'Room {random.randint(1, 20)}'
                        }
                    )
                    if created: tt_count += 1
        self.stdout.write(self.style.SUCCESS(f'  ✅ Created {tt_count} timetable entries'))

        # ─── 7. Exam Schedules ────────────────────────────────────────────
        self.stdout.write('  Creating exam schedules...')
        for cr in classrooms:
            for i, subj in enumerate(subjects[:6]):
                ExamSchedule.objects.get_or_create(
                    classroom=cr, subject=subj, exam_type='MID',
                    date=date(2026, 3, 10 + i),
                    defaults={
                        'start_time': time(9, 0), 'end_time': time(11, 0),
                        'room_number': f'Exam Hall {random.randint(1, 4)}',
                        'academic_year': ay,
                    }
                )

        # ─── 8. Attendance ────────────────────────────────────────────────
        self.stdout.write('  Creating attendance records...')
        today = date.today()
        att_count = 0
        for st in students:
            for d in range(10):
                att_date = today - timedelta(days=d+1)
                if att_date.weekday() >= 5:
                    continue
                status = random.choices(['PRESENT', 'ABSENT', 'LATE'], weights=[80, 12, 8])[0]
                _, created = Attendance.objects.get_or_create(
                    student=st, date=att_date,
                    defaults={'status': status, 'marked_by': teachers[0]}
                )
                if created: att_count += 1
        self.stdout.write(self.style.SUCCESS(f'  ✅ Created {att_count} attendance records'))

        # ─── 9. Grades ───────────────────────────────────────────────────
        self.stdout.write('  Creating grades...')
        grade_count = 0
        for st in students:
            for subj in subjects[:6]:
                score = round(random.uniform(45, 98), 1)
                _, created = Grade.objects.get_or_create(
                    student=st, subject=subj.name,
                    defaults={
                        'subject_ref': subj,
                        'score': score,
                        'max_score': 100,
                        'semester': 'Semester 1',
                        'recorded_by': teachers[0],
                    }
                )
                if created: grade_count += 1
        self.stdout.write(self.style.SUCCESS(f'  ✅ Created {grade_count} grades'))

        # ─── 10. Behavior Notes ──────────────────────────────────────────
        self.stdout.write('  Creating behavior notes...')
        behaviors = [
            'Excellent participation in class discussion',
            'Consistently helps other students',
            'Late to class without valid reason',
            'Outstanding homework quality',
            'Disruptive behavior during study period',
            'Shows great improvement in Mathematics',
            'Active in extracurricular activities',
            'Needs improvement in time management',
        ]
        for i in range(12):
            st = students[i % len(students)]
            BehaviorNote.objects.create(
                student=st,
                teacher=teachers[i % len(teachers)],
                description=behaviors[i % len(behaviors)]
            )

        # ─── 11. Disciplinary Records ────────────────────────────────────
        self.stdout.write('  Creating disciplinary records...')
        disc_descriptions = [
            ('Unauthorized phone use during class', 'Phone confiscated for 1 week', 'WARNING'),
            ('Repeated tardiness', 'Written warning sent to parents', 'WARNING'),
            ('Fighting on school premises', 'Three-day suspension', 'SUSPENSION'),
            ('Cheating during midterm exam', 'Zero score on exam, parents notified', 'MAJOR'),
        ]
        for i, (desc, action, severity) in enumerate(disc_descriptions):
            DisciplinaryRecord.objects.create(
                student=students[i],
                issued_by=principal,
                severity=severity,
                description=desc,
                action_taken=action,
                parent_notified=True,
            )

        # ─── 12. Announcements ───────────────────────────────────────────
        self.stdout.write('  Creating announcements...')
        ann_data = [
            ('Welcome Back to School 2025/26', 'Dear students and parents, we welcome you to the new academic year. Classes begin September 1, 2025.'),
            ('Parent-Teacher Meeting', 'A parent-teacher meeting is scheduled for March 15, 2026 at 3:00 PM in the school auditorium.'),
            ('Midterm Exam Schedule Released', 'The midterm examination schedule has been released. Please check the timetable section for details.'),
            ('Sports Day Announcement', 'Annual sports day will be held on April 20, 2026. All students are encouraged to participate.'),
            ('Library New Books', 'The school library has received new science textbooks. Students can borrow them from the library.'),
        ]
        for title, content in ann_data:
            Announcement.objects.get_or_create(
                title=title,
                defaults={'content': content, 'author': admin}
            )

        # ─── 13. Events ──────────────────────────────────────────────────
        self.stdout.write('  Creating events...')
        event_data = [
            ('Parent-Teacher Conference', 'Discuss student progress with teachers', date(2026, 3, 15), time(15, 0), 'School Auditorium'),
            ('Annual Sports Day', 'Inter-class athletics and team sports', date(2026, 4, 20), time(8, 0), 'School Sports Field'),
            ('Science Fair', 'Student science project exhibitions', date(2026, 5, 10), time(9, 0), 'Main Hall'),
            ('Graduation Ceremony', 'Grade 10 graduation celebration', date(2026, 7, 5), time(10, 0), 'School Auditorium'),
            ('Cultural Day', 'Celebrating Ethiopian cultural diversity', date(2026, 3, 28), time(8, 30), 'School Compound'),
        ]
        for title, desc, d, t, loc in event_data:
            Event.objects.get_or_create(
                title=title,
                defaults={'description': f'{desc}. Location: {loc}', 'date': d, 'time': t, 'created_by': admin}
            )

        # ─── 14. Messages ────────────────────────────────────────────────
        self.stdout.write('  Creating messages...')
        msg_data = [
            (teachers[0], parents[0], 'Your child is performing well in Mathematics. Keep encouraging them!'),
            (parents[0], teachers[0], 'Thank you for the update. We will continue to support their studies at home.'),
            (teachers[1], parents[1], 'Please ensure your child brings the science lab notebook tomorrow.'),
            (admin, teachers[0], 'Staff meeting scheduled for Friday at 4:00 PM. Please attend.'),
            (parents[2], teachers[2], 'My child will be absent tomorrow due to a medical appointment.'),
        ]
        for sender, recipient, content in msg_data:
            Message.objects.create(sender=sender, recipient=recipient, content=content)

        # ─── 15. Notifications ───────────────────────────────────────────
        self.stdout.write('  Creating notifications...')
        notif_data = [
            (parents[0], 'Your child received a new grade in Mathematics: 92/100', 'grade'),
            (parents[1], 'Your child was marked absent today', 'attendance'),
            (teachers[0], 'New announcement: Parent-Teacher Meeting', 'announcement'),
            (admin, 'New student registration pending approval', 'system'),
        ]
        for recipient, msg, ntype in notif_data:
            Notification.objects.create(recipient=recipient, message=msg, type=ntype)

        # ─── 16. Library Books ────────────────────────────────────────────
        self.stdout.write('  Creating library books...')
        books = []
        for title, author, cat, copies in BOOK_DATA:
            b, _ = LibraryBook.objects.get_or_create(
                title=title,
                defaults={
                    'author': author, 'category': cat,
                    'total_copies': copies, 'available_copies': copies,
                    'shelf_location': f'Shelf {chr(65 + random.randint(0, 5))}{random.randint(1, 5)}',
                    'added_by': librarian,
                }
            )
            books.append(b)

        # ─── 17. Book Loans ──────────────────────────────────────────────
        self.stdout.write('  Creating book loans...')
        for i in range(6):
            book = books[i % len(books)]
            student = students[i]
            due = date.today() + timedelta(days=random.randint(-5, 14))
            loan_status = 'OVERDUE' if due < date.today() else 'BORROWED'
            BookLoan.objects.create(
                book=book, student=student, issued_by=librarian,
                due_date=due, status=loan_status
            )
            book.available_copies = max(0, book.available_copies - 1)
            book.save()

        # ─── Done ────────────────────────────────────────────────────────
        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS('🎉 Database seeded successfully!'))
        self.stdout.write(self.style.SUCCESS(f'    Users:       {User.objects.count()}'))
        self.stdout.write(self.style.SUCCESS(f'    Students:    {Student.objects.count()}'))
        self.stdout.write(self.style.SUCCESS(f'    Classrooms:  {ClassRoom.objects.count()}'))
        self.stdout.write(self.style.SUCCESS(f'    Subjects:    {Subject.objects.count()}'))
        self.stdout.write(self.style.SUCCESS(f'    Attendance:  {Attendance.objects.count()}'))
        self.stdout.write(self.style.SUCCESS(f'    Grades:      {Grade.objects.count()}'))
        self.stdout.write(self.style.SUCCESS(f'    Books:       {LibraryBook.objects.count()}'))
        self.stdout.write(self.style.SUCCESS(f'    Events:      {Event.objects.count()}'))
        self.stdout.write('')
        self.stdout.write(self.style.WARNING('📋 Login Credentials:'))
        self.stdout.write('    Admin:      admin / admin123')
        self.stdout.write('    Principal:  principal / principal123')
        self.stdout.write('    DeptHead:   dept_natural / dept123')
        self.stdout.write('    Teacher:    teacher1 / teacher123')
        self.stdout.write('    Librarian:  librarian / lib123')
        self.stdout.write('    Registrar:  registrar / registrar123')
        self.stdout.write('    Parent:     parent1 / parent123')
        self.stdout.write('    Student:    student1 / student123')

    def _create_user(self, username, password, role, first_name, last_name, email='', phone=''):
        user, created = User.objects.get_or_create(
            username=username,
            defaults={
                'role': role,
                'first_name': first_name,
                'last_name': last_name,
                'email': email,
                'phone_number': phone,
            }
        )
        if created:
            user.set_password(password)
            user.save()
        return user
