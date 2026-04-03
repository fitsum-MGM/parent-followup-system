import django, os
os.environ['DJANGO_SETTINGS_MODULE'] = 'django_backend.settings'
django.setup()

from academics.models import Grade
from django.db.models import Count

# Find duplicate groups
dupes = Grade.objects.values('student_id', 'subject').annotate(cnt=Count('id')).filter(cnt__gt=1)
print(f"Found {len(dupes)} duplicate grade groups")

total_deleted = 0
for d in dupes:
    grades = Grade.objects.filter(
        student_id=d['student_id'], 
        subject=d['subject']
    ).order_by('-date_recorded', '-id')
    
    keep = grades.first()
    to_delete = grades.exclude(pk=keep.pk)
    count = to_delete.count()
    to_delete.delete()
    total_deleted += count
    print(f"  student_id={d['student_id']} subject={d['subject']}: kept id={keep.pk} (score={keep.score}), deleted {count} duplicates")

print(f"\nDone! Deleted {total_deleted} duplicate grades total.")

# Also fix students with assigned_class but no classroom FK
from students.models import Student, ClassRoom
students_to_fix = Student.objects.filter(classroom__isnull=True).exclude(assigned_class__isnull=True).exclude(assigned_class='')
fixed = 0
for s in students_to_fix:
    cr = ClassRoom.objects.filter(name=s.assigned_class).first()
    if cr:
        s.classroom = cr
        s.save()
        fixed += 1
        print(f"  Fixed student {s.user.first_name} {s.user.last_name}: linked to classroom {cr.name}")

print(f"Fixed {fixed} students with missing classroom FK.")
