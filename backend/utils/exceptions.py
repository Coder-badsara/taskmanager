from rest_framework import status
from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        error_data = {
            'success': False,
            'message': 'An error occurred',
            'errors': None,
        }
        response_data = response.data if isinstance(response.data, dict) else {}

        if response.status_code == status.HTTP_400_BAD_REQUEST:
            error_data['message'] = 'Validation error'
            error_data['errors'] = response.data
        elif response.status_code == status.HTTP_401_UNAUTHORIZED:
            error_data['message'] = 'Authentication credentials were not provided or are invalid'
        elif response.status_code == status.HTTP_403_FORBIDDEN:
            error_data['message'] = response_data.get('detail', 'You do not have permission to perform this action')
        elif response.status_code == status.HTTP_404_NOT_FOUND:
            error_data['message'] = 'Resource not found'
        elif response.status_code == status.HTTP_405_METHOD_NOT_ALLOWED:
            error_data['message'] = 'Method not allowed'
        else:
            error_data['message'] = str(response_data.get('detail', 'Server error'))

        response.data = error_data

    return response
