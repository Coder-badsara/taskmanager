import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import axiosClient from '../api/axiosClient';
import TaskCard from '../components/TaskCard';
import useTasks from '../hooks/useTasks';

const emptyTaskForm = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  due_date: '',
};

export default function Dashboard() {
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', ordering: '-created_at', page: 1 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState(emptyTaskForm);
  const [confirmationTask, setConfirmationTask] = useState(null);
  const { tasksResponse, loading, error, refreshTasks, setTasksResponse } = useTasks(filters);

  const tasks = tasksResponse?.results || [];
  const pagination = useMemo(() => {
    const currentPage = filters.page || 1;
    const totalPages = Math.max(1, Math.ceil((tasksResponse?.count || 0) / 10));
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);
    const visiblePages = [];
    for (let page = startPage; page <= endPage; page += 1) {
      visiblePages.push(page);
    }

    return {
      currentPage,
      totalPages,
      visiblePages,
      next: Boolean(tasksResponse?.next),
      previous: Boolean(tasksResponse?.previous),
    };
  }, [tasksResponse, filters.page]);

  const openCreateModal = () => {
    setEditingTask(null);
    setTaskForm(emptyTaskForm);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title || '',
      description: task.description || '',
      status: task.status || 'todo',
      priority: task.priority || 'medium',
      due_date: task.due_date || '',
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingTask(null);
    setTaskForm(emptyTaskForm);
  };

  const saveTask = async (event) => {
    event.preventDefault();
    try {
      if (editingTask) {
        await axiosClient.patch(`/tasks/${editingTask.id}/`, taskForm);
        toast.success('Task updated');
      } else {
        await axiosClient.post('/tasks/', taskForm);
        toast.success('Task created');
      }
      closeModal();
      refreshTasks();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || 'Unable to save task');
    }
  };

  const deleteTask = async () => {
    if (!confirmationTask) return;
    try {
      await axiosClient.delete(`/tasks/${confirmationTask.id}/`);
      toast.success('Task deleted');
      setConfirmationTask(null);
      refreshTasks();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || 'Unable to delete task');
    }
  };

  const goToPage = (pageNumber) => {
    setFilters((current) => ({ ...current, page: pageNumber }));
  };

  return (
    <section className="page-stack">
      <div className="hero-panel">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Plan, track, and ship tasks.</h1>
          <p>Search, filter, edit, and manage work from one responsive interface.</p>
        </div>
        <button type="button" className="button button--primary" onClick={openCreateModal}>New Task</button>
      </div>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search tasks"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
        />
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
          <option value="">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value, page: 1 })}>
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {error && <div className="empty-state">{error}</div>}
      {loading && <div className="empty-state">Loading tasks...</div>}

      {!loading && !error && (
        <div className="task-grid">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onEdit={openEditModal} onDelete={setConfirmationTask} />
          ))}
        </div>
      )}

      {!loading && tasks.length === 0 && !error && <div className="empty-state">No tasks found.</div>}

      {tasksResponse && (
        <div className="pagination">
          <button type="button" disabled={!pagination.previous} onClick={() => goToPage(pagination.currentPage - 1)}>
            Previous
          </button>
          {pagination.visiblePages.map((pageNumber) => (
            <button
              key={pageNumber}
              type="button"
              className={pageNumber === pagination.currentPage ? 'button button--primary' : ''}
              onClick={() => goToPage(pageNumber)}
            >
              {pageNumber}
            </button>
          ))}
          <button type="button" disabled={!pagination.next} onClick={() => goToPage(pagination.currentPage + 1)}>
            Next
          </button>
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onClick={closeModal} role="presentation">
          <div className="modal" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal__header">
              <h2>{editingTask ? 'Edit Task' : 'New Task'}</h2>
              <button type="button" className="icon-button" onClick={closeModal}>×</button>
            </div>
            <form className="modal__form" onSubmit={saveTask}>
              <label>
                Title
                <input type="text" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} required />
              </label>
              <label>
                Description
                <textarea value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} rows="4" />
              </label>
              <div className="two-up">
                <label>
                  Status
                  <select value={taskForm.status} onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </label>
                <label>
                  Priority
                  <select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </label>
              </div>
              <label>
                Due Date
                <input type="date" value={taskForm.due_date} onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })} />
              </label>
              <div className="modal__actions">
                <button type="button" className="button button--ghost" onClick={closeModal}>Cancel</button>
                <button type="submit" className="button button--primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmationTask && (
        <div className="modal-backdrop" onClick={() => setConfirmationTask(null)} role="presentation">
          <div className="modal modal--compact" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
            <h2>Delete task?</h2>
            <p>Are you sure you want to delete {confirmationTask.title}?</p>
            <div className="modal__actions">
              <button type="button" className="button button--ghost" onClick={() => setConfirmationTask(null)}>Cancel</button>
              <button type="button" className="button button--danger" onClick={deleteTask}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
