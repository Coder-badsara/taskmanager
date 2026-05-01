from django.db.models import Count
from drf_spectacular.utils import OpenApiResponse, extend_schema, extend_schema_view
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView as SimpleJWTTokenRefreshView

from utils.responses import success_response

from .models import User
from .permissions import IsAdminRole
from .serializers import (
    UserListSerializer,
    UserLoginSerializer,
    UserProfileSerializer,
    UserProfileUpdateSerializer,
    UserRegisterSerializer,
)


@extend_schema_view(
    post=extend_schema(
        tags=['Authentication'],
        summary='Register a new user',
        responses={201: UserProfileSerializer},
    )
)
class RegisterView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = UserRegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        headers = self.get_success_headers(serializer.data)
        response_serializer = UserProfileSerializer(user)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED, headers=headers)


@extend_schema(
    tags=['Authentication'],
    summary='Login and get JWT tokens',
    responses={200: OpenApiResponse(description='JWT tokens and user profile')},
)
class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = UserLoginSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        return Response(
            {
                'access': serializer.validated_data['access'],
                'refresh': serializer.validated_data['refresh'],
                'user': serializer.validated_data['user'],
            },
            status=status.HTTP_200_OK,
        )


@extend_schema(
    tags=['Authentication'],
    summary='Logout and blacklist refresh token',
    responses={200: OpenApiResponse(description='Logout successful')},
)
class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get('refresh')
        if not refresh_token:
            return Response({'detail': 'Refresh token is required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except TokenError:
            return Response({'detail': 'Invalid refresh token.'}, status=status.HTTP_400_BAD_REQUEST)

        return Response({'detail': 'Logged out successfully.'}, status=status.HTTP_200_OK)


@extend_schema_view(
    get=extend_schema(
        tags=['Authentication'],
        summary='Get authenticated user profile',
        responses={200: UserProfileSerializer},
    ),
    patch=extend_schema(
        tags=['Authentication'],
        summary='Update authenticated user profile',
        responses={200: UserProfileSerializer},
    ),
)
class ProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'patch', 'head', 'options']

    def get_object(self):
        return self.request.user

    def get_serializer_class(self):
        if self.request.method == 'PATCH':
            return UserProfileUpdateSerializer
        return UserProfileSerializer

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        serializer = self.get_serializer(self.get_object(), data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response(UserProfileSerializer(self.get_object()).data, status=status.HTTP_200_OK)


@extend_schema(
    tags=['Admin'],
    summary='List all users with task counts — admin only',
    responses={200: UserListSerializer(many=True)},
)
class UserListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated, IsAdminRole]
    serializer_class = UserListSerializer

    def get_queryset(self):
        return User.objects.all().annotate(task_count=Count('tasks'))


@extend_schema_view(
    post=extend_schema(
        tags=['Authentication'],
        summary='Refresh access token',
        responses={200: OpenApiResponse(description='New access token')},
    )
)
class TokenRefreshView(SimpleJWTTokenRefreshView):
    pass
