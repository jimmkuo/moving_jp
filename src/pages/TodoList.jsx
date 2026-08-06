import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import TodoItem from './TodoItem';
import TodoForm from './TodoForm';

export default function TodoList({ onBack }) {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchTodos = async () => {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('due_date', { ascending: true, nullsFirst: false })
      .order('due_time', { ascending: true, nullsFirst: false })
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });
    if (!error) setTodos(data);
    setLoading(false);
  };

  useEffect(() => { fetchTodos(); }, []);

  const handleToggle = async (item) => {
    const next = !item.completed;
    setTodos((prev) => prev.map((t) => (t.id === item.id ? { ...t, completed: next } : t)));
    await supabase.from('todos').update({ completed: next }).eq('id', item.id);
  };

  const sanitize = (form) => ({
    ...form,
    due_date: form.due_date === '' ? null : form.due_date,
    due_time: form.due_time === '' ? null : form.due_time,
    map_url: form.map_url === '' ? null : form.map_url,
  });

  const compareTodos = (a, b) => {
    const byDate = (a.due_date ?? '').localeCompare(b.due_date ?? '');
    if (byDate) return byDate;
    const byTime = (a.due_time ?? '').localeCompare(b.due_time ?? '');
    if (byTime) return byTime;
    const byOrder = (a.sort_order ?? 0) - (b.sort_order ?? 0);
    if (byOrder) return byOrder;
    return (a.created_at ?? '').localeCompare(b.created_at ?? '');
  };

  const handleSave = async (form) => {
    const payload = sanitize(form);
    if (editingItem) {
      setTodos((prev) =>
        prev.map((t) => (t.id === editingItem.id ? { ...t, ...payload } : t)).sort(compareTodos)
      );
      setFormOpen(false);
      setEditingItem(null);
      const { error } = await supabase
        .from('todos')
        .update({ ...payload, updated_at: new Date() })
        .eq('id', editingItem.id);
      if (error) {
        alert('更新失敗: ' + error.message);
        fetchTodos();
      }
    } else {
      const { data, error } = await supabase.from('todos').insert(payload).select();
      if (error) { alert('新增失敗: ' + error.message); return; }
      if (data) setTodos((prev) => [data[0], ...prev].sort(compareTodos));
      setFormOpen(false);
    }
  };

  const handleDelete = async (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    await supabase.from('todos').delete().eq('id', id);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setFormOpen(true);
  };

  const openAdd = () => {
    setEditingItem(null);
    setFormOpen(true);
  };

  return (
    <div className="app">
      <header className="app-header">
        <button className="btn-back" onClick={onBack}>← 返回</button>
        <h1>抵日待辦事項</h1>
        <span className="count">{todos.filter((t) => !t.completed).length} 項未完成</span>
      </header>

      {loading ? (
        <p className="loading">載入中...</p>
      ) : todos.length === 0 ? (
        <p className="empty">尚無項目，按右下角 + 新增</p>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              item={todo}
              onToggle={handleToggle}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}

      <button className="fab" onClick={openAdd}>＋</button>

      {formOpen && (
        <TodoForm
          item={editingItem}
          onSave={handleSave}
          onClose={() => { setFormOpen(false); setEditingItem(null); }}
        />
      )}
    </div>
  );
}
