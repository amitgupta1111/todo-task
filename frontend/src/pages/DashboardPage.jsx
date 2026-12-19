import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, ClipboardList, AlertCircle, RotateCcw } from 'lucide-react';
import Navbar from '../components/Navbar';
import SummaryCards from '../components/SummaryCards';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { taskAPI } from '../services/api';

export default function DashboardPage() {
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    overdue: 0,
    upcoming: 0,
  });

  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('dueDateAsc');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3000);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchStats = useCallback(async () => {
    try {
      const data = await taskAPI.getStats();
      setStats(data.stats);
    } catch {
      // Errors handled by task list fetch
    }
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await taskAPI.list({
        status: statusFilter,
        priority: priorityFilter,
        search: debouncedSearch,
        sort: sortBy,
      });
      setTasks(data.tasks || []);
    } catch (err) {
      setError(err.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, debouncedSearch, sortBy]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    setSaving(true);
    try {
      if (editingTask) {
        await taskAPI.update(editingTask.id || editingTask._id, payload);
        showToast('Task updated.');
      } else {
        await taskAPI.create(payload);
        showToast('Task created.');
      }
      setModalOpen(false);
      setEditingTask(null);
      await Promise.all([fetchTasks(), fetchStats()]);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleTask = async (id) => {
    try {
      const data = await taskAPI.toggle(id);
      showToast(data.message || 'Task status updated.');
      await Promise.all([fetchTasks(), fetchStats()]);
    } catch (err) {
      showToast(err.message || 'Failed to update task.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await taskAPI.remove(deleteTarget.id || deleteTarget._id);
      setDeleteTarget(null);
      showToast('Task deleted.');
      await Promise.all([fetchTasks(), fetchStats()]);
    } catch (err) {
      showToast(err.message || 'Failed to delete task.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters =
    statusFilter !== 'all' || priorityFilter !== 'all' || debouncedSearch !== '';

  const resetFilters = () => {
    setStatusFilter('all');
    setPriorityFilter('all');
    setSearchInput('');
    setDebouncedSearch('');
    setSortBy('dueDateAsc');
  };

  const firstName = (user?.name || 'there').split(' ')[0];

  return (
    <>
      <Navbar />

      <main className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Hello, {firstName}</h1>
            <p className="page-subtitle">
              {stats.total === 0
                ? 'Create your first private task to get started.'
                : `You have ${stats.pending} pending task${stats.pending === 1 ? '' : 's'}${
                    stats.overdue > 0 ? ` (${stats.overdue} overdue)` : ''
                  }.`}
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
            <Plus size={17} />
            <span>New Task</span>
          </button>
        </div>

        <SummaryCards
          stats={stats}
          activeStatus={statusFilter}
          onSelectStatus={setStatusFilter}
        />

        <div className="toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="search"
              className="form-input"
              placeholder="Search tasks by title or description…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search tasks"
            />
          </div>

          <div className="toolbar-controls">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="overdue">Overdue</option>
              <option value="upcoming">Upcoming</option>
            </select>

            <select
              className="form-select"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
            >
              <option value="all">All priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <select
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort tasks"
            >
              <option value="dueDateAsc">Due soonest</option>
              <option value="dueDateDesc">Due latest</option>
              <option value="priority">Highest priority</option>
              <option value="newest">Newest created</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={resetFilters}
                title="Reset filters"
              >
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 16 }}>
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="empty-state" style={{ borderStyle: 'solid' }}>
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            <p style={{ margin: 0 }}>Loading your tasks…</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <ClipboardList size={24} />
            </div>
            <h3>{hasActiveFilters ? 'No matching tasks' : 'No tasks yet'}</h3>
            <p>
              {hasActiveFilters
                ? 'Try adjusting your search or filter settings.'
                : 'Add a personal task with a priority and due date to stay organized.'}
            </p>
            {hasActiveFilters ? (
              <button type="button" className="btn btn-secondary" onClick={resetFilters}>
                Clear Filters
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
                <Plus size={16} />
                <span>Create First Task</span>
              </button>
            )}
          </div>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <TaskCard
                key={task.id || task._id}
                task={task}
                onToggle={handleToggleTask}
                onEdit={handleOpenEdit}
                onDelete={(t) => setDeleteTarget(t)}
              />
            ))}
          </div>
        )}
      </main>

      <TaskModal
        isOpen={modalOpen}
        task={editingTask}
        saving={saving}
        onClose={() => {
          if (!saving) {
            setModalOpen(false);
            setEditingTask(null);
          }
        }}
        onSave={handleSaveTask}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTarget?.title || ''}"? This action cannot be undone.`}
        confirmLabel="Delete Task"
        loading={deleting}
        onCancel={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      {toast && (
        <div className={`toast${toast.type === 'error' ? ' error' : ''}`} role="status">
          {toast.message}
        </div>
      )}
    </>
  );
}
