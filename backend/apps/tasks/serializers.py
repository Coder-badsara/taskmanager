from django.utils import timezone
from drf_spectacular.utils import OpenApiTypes, extend_schema_field
from rest_framework import serializers

from .models import Task


class TaskSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = ['id', 'user', 'title', 'description', 'status', 'priority', 'due_date', 'created_at', 'updated_at']

    @extend_schema_field(OpenApiTypes.OBJECT)
    def get_user(self, obj):
        return {'id': obj.user.id, 'name': obj.user.name, 'email': obj.user.email}


class TaskCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = ['title', 'description', 'status', 'priority', 'due_date']
        extra_kwargs = {
            'description': {'required': False, 'allow_null': True, 'allow_blank': True},
            'status': {'required': False},
            'priority': {'required': False},
            'due_date': {'required': False, 'allow_null': True},
        }

    def validate_title(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError('Title cannot be blank.')
        return value

    def validate_due_date(self, value):
        if value and value < timezone.now().date():
            raise serializers.ValidationError('Due date cannot be in the past.')
        return value

    def create(self, validated_data):
        request = self.context.get('request')
        if request is None:
            raise serializers.ValidationError('Request context is required.')
        user = validated_data.pop('user', None) or request.user
        return Task.objects.create(user=user, **validated_data)


class TaskUpdateSerializer(TaskCreateSerializer):
    class Meta(TaskCreateSerializer.Meta):
        pass
