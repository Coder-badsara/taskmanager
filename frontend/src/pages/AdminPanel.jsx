import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await axiosClient.get('/admin/users/');
        setUsers(response.data.results || response.data);
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Unable to load users');
      }
    };

    loadUsers();
  }, []);

  return (
    <section className="page-stack">
      <div className="hero-panel">
        <div>
          <p className="eyebrow">Admin Panel</p>
          <h1>User oversight</h1>
          <p>Review users and their task activity at a glance.</p>
        </div>
      </div>

      {error && <div className="empty-state">{error}</div>}

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Task Count</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td><span className={`role-pill role-${user.role}`}>{user.role}</span></td>
                <td>{user.task_count}</td>
                <td>{new Date(user.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
