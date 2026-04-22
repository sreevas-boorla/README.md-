import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../AuthContext';
import { taskAPI } from '../api';
import TaskModal from '../components/TaskModal';

const STATUS_BADGES = {
  PENDING: 'badge-pending',
  IN_PROGRESS: 'badge-in-progress',
  COMPLETED: 'badge-completed',
};

const PRIORITY_BADGES = {
  LOW: 'badge-low',
  MEDIUM: 'badge-medium',
  HIGH: 'badge-high',
};

const STATUS_LABELS = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
};

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [deletingId, setDeletingId] = useState(null);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3500);
  };

  const fetchData = useCallback(async () => {
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterPriority) params.priority = filterPriority;

      const [tasksRes, statsRes] = await Promise.all([
        taskAPI.getAll(params),
        taskAPI.getStats(),
      ]);

      setTasks(tasksRes.data.data.tasks);
      setStats(statsRes.data.data.stats);
    } catch (err) {
      showMessage('error', 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterPriority]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreateOrUpdate = async (data) => {
    if (editingTask) {
      await taskAPI.update(editingTask.id, data);
      showMessage('success', 'Task updated successfully!');
    } else {
      await taskAPI.create(data);
      showMessage('success', 'Task created successfully!');
    }
    setShowModal(false);
    setEditingTask(null);
    fetchData();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    setDeletingId(id);
    try {
      await taskAPI.delete(id);
      showMessage('success', 'Task deleted.');
      fetchData();
    } catch {
      showMessage('error', 'Failed to delete task.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleQuickStatus = async (task, newStatus) => {
    try {
      await taskAPI.update(task.id, { status: newStatus });
      fetchData();
    } catch {
      showMessage('error', 'Failed to update status.');
    }
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setShowModal(true);
  };

  const openCreate = () => {
    setEditingTask(null);
    setShowModal(true);
  };

  return (
    <div className="app-container">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-brand">
          ✦ <span>TaskManager</span>
        </div>
        <div className="navbar-right">
          <div className="user-badge">
            👤 {user?.name}
            <span className={`role-tag ${user?.role?.toLowerCase()}`}>{user?.role}</span>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={logout} id="logout-btn">
            Logout →
          </button>
        </div>
      </nav>

      {/* Dashboard Content */}
      <main className="dashboard">
        {/* Messages */}
        {message.text && (
          <div className={`alert alert-${message.type}`}>
            {message.type === 'success' ? '✓' : '⚠'} {message.text}
          </div>
        )}

        {/* Header */}
        <div className="dashboard-header">
          <h2>
            Dashboard
            <span>— {user?.role === 'ADMIN' ? 'All Tasks' : 'My Tasks'}</span>
          </h2>
          <button className="btn btn-primary" onClick={openCreate} id="create-task-btn">
            + New Task
          </button>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-value">{stats.pending}</div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔄</div>
            <div className="stat-value">{stats.inProgress}</div>
            <div className="stat-label">In Progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-value">{stats.completed}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-bar">
          <select
            className="filter-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            id="filter-status"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
          <select
            className="filter-select"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            id="filter-priority"
          >
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
          {(filterStatus || filterPriority) && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => { setFilterStatus(''); setFilterPriority(''); }}
            >
              ✕ Clear
            </button>
          )}
        </div>

        {/* Tasks List */}
        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>No tasks found. Create your first task!</p>
            <button className="btn btn-primary btn-sm" onClick={openCreate}>
              + Create Task
            </button>
          </div>
        ) : (
          <div className="tasks-list">
            {tasks.map((task) => (
              <div className="task-card" key={task.id}>
                <div className="task-content">
                  <div className="task-title">{task.title}</div>
                  {task.description && (
                    <div className="task-desc">{task.description}</div>
                  )}
                  <div className="task-meta">
                    <span className={`badge ${STATUS_BADGES[task.status]}`}>
                      {STATUS_LABELS[task.status]}
                    </span>
                    <span className={`badge ${PRIORITY_BADGES[task.priority]}`}>
                      {task.priority}
                    </span>
                    {user?.role === 'ADMIN' && task.user && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        by {task.user.name}
                      </span>
                    )}
                  </div>
                </div>
                <div className="task-actions">
                  {task.status !== 'COMPLETED' && (
                    <button
                      className="btn btn-ghost btn-sm"
                      title={task.status === 'PENDING' ? 'Start' : 'Complete'}
                      onClick={() =>
                        handleQuickStatus(
                          task,
                          task.status === 'PENDING' ? 'IN_PROGRESS' : 'COMPLETED'
                        )
                      }
                    >
                      {task.status === 'PENDING' ? '▶' : '✓'}
                    </button>
                  )}
                  <button
                    className="btn btn-ghost btn-sm"
                    title="Edit"
                    onClick={() => openEdit(task)}
                  >
                    ✏️
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    title="Delete"
                    onClick={() => handleDelete(task.id)}
                    disabled={deletingId === task.id}
                    style={{ color: 'var(--danger-400)' }}
                  >
                    {deletingId === task.id ? '…' : '🗑'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      {showModal && (
        <TaskModal
          task={editingTask}
          onClose={() => { setShowModal(false); setEditingTask(null); }}
          onSave={handleCreateOrUpdate}
        />
      )}
    </div>
  );
}
