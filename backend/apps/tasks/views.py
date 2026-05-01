from drf_spectacular.utils import OpenApiResponse, extend_schema, extend_schema_view
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.permissions import IsOwnerOrAdmin

from .filters import TaskFilter
from .models import Task
from .serializers import TaskCreateSerializer, TaskSerializer, TaskUpdateSerializer


@extend_schema_view(
    get=extend_schema(
        tags=['Tasks'],
        summary='List tasks or create a new task',
        responses={200: TaskSerializer(many=True)},
    ),
    post=extend_schema(
        tags=['Tasks'],
        summary='List tasks or create a new task',
        responses={201: TaskSerializer},
    ),
)
class TaskListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    filterset_class = TaskFilter
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'due_date', 'priority']

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return Task.objects.all().select_related('user')
        return Task.objects.filter(user=self.request.user).select_related('user')

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return TaskCreateSerializer
        return TaskSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        task = serializer.instance
        response_serializer = TaskSerializer(task, context=self.get_serializer_context())
        headers = self.get_success_headers(response_serializer.data)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


@extend_schema_view(
    get=extend_schema(tags=['Tasks'], responses={200: TaskSerializer}),
    patch=extend_schema(tags=['Tasks'], responses={200: TaskSerializer}),
    delete=extend_schema(tags=['Tasks'], responses={204: OpenApiResponse(description='Deleted')}),
)
class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAuthenticated, IsOwnerOrAdmin]
    http_method_names = ['get', 'patch', 'delete', 'head', 'options']

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return Task.objects.all().select_related('user')
        return Task.objects.filter(user=self.request.user).select_related('user')

    def get_serializer_class(self):
        if self.request.method == 'PATCH':
            return TaskUpdateSerializer
        return TaskSerializer

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response(TaskSerializer(instance, context=self.get_serializer_context()).data, status=status.HTTP_200_OK)

    def perform_update(self, serializer):
        serializer.save()
