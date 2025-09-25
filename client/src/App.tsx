import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from './store';
import { fetchTasks, addTask, deleteTask, toggleTask } from './store/taskSlice';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';
import FilterControls from './components/FilterControls';
import type { Task } from './store/taskSlice';

const App = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { tasks, loading, error } = useSelector((state: RootState) => state.tasks);

  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    search: ''
  });

  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  const handleAdd = (title: string, priority: 'low' | 'medium' | 'high') => {
    dispatch(addTask({ title, priority, completed: false }));
  };

  const handleToggle = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) dispatch(toggleTask(task));
  };

  const handleDelete = (id: string) => {
    dispatch(deleteTask(id));
  };

  const handleUpdate = (title: string, priority: 'low' | 'medium' | 'high') => {
    if (!editingTask) return;
    const updated = { ...editingTask, title, priority };
    dispatch({ type: 'tasks/toggleTask/fulfilled', payload: updated });
    setEditingTask(null);
  };

  const filteredTasks = tasks.filter(t => {
    const matchStatus = filters.status === 'all' || (filters.status === 'completed' && t.completed) || (filters.status === 'active' && !t.completed);

    const matchPriority = filters.priority === 'all' || t.priority === filters.priority;

    const matchSearch = t.title.toLowerCase().includes(filters.search.toLowerCase());

    return matchStatus && matchPriority && matchSearch;
  });

  return (
    <div className="max-w-2xl mx-auto p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-center">📝 Task Manager</h1>

      <TaskForm onAdd={handleAdd} onUpdate={handleUpdate} editingTask={editingTask} />

      <FilterControls status={filters.status} priority={filters.priority} search={filters.search} onStatusChange={status => setFilters({ ...filters, status })} onPriorityChange={priority => setFilters({ ...filters, priority })} onSearchChange={search => setFilters({ ...filters, search })} />

      {loading && <p className="text-center">Đang tải...</p>}
      {error && <p className="text-center text-red-500">{error}</p>}

      <div>{filteredTasks.length > 0 ? filteredTasks.map(task => <TaskItem key={task.id} {...task} onToggle={handleToggle} onDelete={handleDelete} onEdit={() => setEditingTask(task)} />) : <p className="text-center text-gray-500 mt-4">Không có công việc nào</p>}</div>
    </div>
  );
};

export default App;
