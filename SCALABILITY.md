# Scalability Notes

1. Stateless JWT auth allows horizontal scaling with multiple Gunicorn workers or containers behind Nginx without shared server sessions.
2. Django ORM usage with `select_related` and `prefetch_related` reduces N+1 query patterns on relational endpoints.
3. Database indexing on `user`, `status`, and `priority` fields is already defined in the task model to support filtering and listing.
4. Read replicas can be introduced by extending Django `DATABASES` with replica routing for read-heavy traffic.
5. Celery with Redis is a clean next step for asynchronous email notifications, report generation, and other background jobs.
6. `django-cachalot` or per-view caching can be applied to read-heavy endpoints like admin dashboards and task lists.
7. Docker and Kubernetes map well to this structure, with each service in its own pod and HPA handling automatic scale-out.
8. drf-spectacular auto-generates the OpenAPI schema, which keeps API contracts visible and reduces drift between backend and frontend.
9. The modular app layout means adding `apps/notifications` or `apps/payments` does not require invasive changes to the existing codebase.
