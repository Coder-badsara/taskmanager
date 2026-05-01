import { useEffect, useMemo, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function useTasks(filters) {
  const [tasksResponse, setTasksResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set('page', String(filters.page || 1));
    if (filters.search) params.set('search', filters.search);
    if (filters.status) params.set('status', filters.status);
    if (filters.priority) params.set('priority', filters.priority);
    if (filters.ordering) params.set('ordering', filters.ordering);
    return params.toString();
  }, [filters]);

  const fetchTasks = async (pageQuery = queryString) => {
    setLoading(true);
    setError('');
    try {
      const response = await axiosClient.get(`/tasks/?${pageQuery}`);
      setTasksResponse(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks(queryString);
  }, [queryString]);

  return {
    tasksResponse,
    loading,
    error,
    refreshTasks: () => fetchTasks(queryString),
    setTasksResponse,
  };
}
