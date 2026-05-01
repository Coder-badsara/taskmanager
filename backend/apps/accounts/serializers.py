from django.contrib.auth import authenticate
from drf_spectacular.utils import extend_schema_field, OpenApiTypes
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'role', 'created_at']
        read_only_fields = fields


class UserProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['name']

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError('Name cannot be blank.')
        return value


class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8, style={'input_type': 'password'})

    class Meta:
        model = User
        fields = ['name', 'email', 'password', 'role']

    def validate_email(self, value):
        normalized_email = value.strip().lower()
        if not normalized_email:
            raise serializers.ValidationError('Email cannot be blank.')
        return normalized_email

    @extend_schema_field(OpenApiTypes.STR)
    def validate_password(self, value):
        has_uppercase = any(character.isupper() for character in value)
        has_digit = any(character.isdigit() for character in value)
        has_special = any(not character.isalnum() for character in value)
        if not (has_uppercase and has_digit and has_special):
            raise serializers.ValidationError(
                'Password must contain at least 1 uppercase letter, 1 digit, and 1 special character.'
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        return User.objects.create_user(password=password, **validated_data)


class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        request = self.context.get('request')
        email = attrs.get('email', '').strip().lower()
        password = attrs.get('password')

        user = authenticate(request=request, email=email, password=password)
        if user is None:
            raise serializers.ValidationError('Invalid email or password.')
        if not user.is_active:
            raise serializers.ValidationError('This account is disabled.')

        refresh = RefreshToken.for_user(user)
        attrs['user'] = UserProfileSerializer(user).data
        attrs['access'] = str(refresh.access_token)
        attrs['refresh'] = str(refresh)
        return attrs


class UserListSerializer(serializers.ModelSerializer):
    task_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'role', 'task_count', 'created_at']

    @extend_schema_field(OpenApiTypes.INT)
    def get_task_count(self, obj):
        return getattr(obj, 'task_count', obj.tasks.count())
