from django.core.management.base import BaseCommand

from apps.accounts.models import User
from apps.tasks.models import Task


class Command(BaseCommand):
    help = 'Seed initial demo data for the task manager project.'

    def handle(self, *args, **options):
        user, user_created = User.objects.get_or_create(
            email='test@user.com',
            defaults={
                'name': 'Test User',
                'role': 'user',
                'is_active': True,
                'is_staff': False,
            },
        )
        user.set_password('Test@1234')
        user.save(update_fields=['password'])
        self.stdout.write(self.style.SUCCESS(f'User account ready: {user.email}'))

        admin_user, admin_created = User.objects.get_or_create(
            email='test@admin.com',
            defaults={
                'name': 'Test Admin',
                'role': 'admin',
                'is_active': True,
                'is_staff': True,
                'is_superuser': True,
            },
        )
        admin_user.role = 'admin'
        admin_user.is_staff = True
        admin_user.is_superuser = True
        admin_user.set_password('Test@1234')
        admin_user.save()
        self.stdout.write(self.style.SUCCESS(f'Admin account ready: {admin_user.email}'))

        sample_tasks = [
            {'title': 'Prepare internship report', 'description': 'Draft the weekly status report.', 'status': 'todo', 'priority': 'high', 'due_date': '2026-05-10'},
            {'title': 'Review pull requests', 'description': 'Check open repository changes.', 'status': 'in_progress', 'priority': 'medium', 'due_date': '2026-05-08'},
            {'title': 'Fix dashboard filters', 'description': 'Polish search and filter experience.', 'status': 'done', 'priority': 'high', 'due_date': '2026-05-02'},
            {'title': 'Write API documentation', 'description': 'Document auth and tasks endpoints.', 'status': 'todo', 'priority': 'low', 'due_date': '2026-05-14'},
            {'title': 'Test production build', 'description': 'Validate Docker and deployment flow.', 'status': 'in_progress', 'priority': 'medium', 'due_date': '2026-05-12'},
        ]

        for task_data in sample_tasks:
            task, task_created = Task.objects.get_or_create(
                user=user,
                title=task_data['title'],
                defaults=task_data,
            )
            if not task_created:
                updated = False
                for field, value in task_data.items():
                    if getattr(task, field) != value:
                        setattr(task, field, value)
                        updated = True
                if updated:
                    task.save()

        self.stdout.write(self.style.SUCCESS('Sample tasks ready: 5 tasks for test@user.com'))
