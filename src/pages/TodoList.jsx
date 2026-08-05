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
      .order('due_time', { ascending: true, nullsFirst: true })
      .order('sort_order', { ascending: true });
    if (!error) setTodos(data);
    setLoading(false);
  };

  useEffect(() => { fetchTodos(); }, []);

  const handleToggle = async (item) => {
    const next = !item.completed;
    setTodos((prev) => prev.map((t) => (t.id === item.id ? { ...t, completed: next } : t)));
    await supabase.from('todos').update({ completed: next }).eq('id', item.id);
  };

  const handleSave = async (form) => {
    if (editingItem) {
      setTodos((prev) =>
        prev.map((t) => (t.id === editingItem.id ? { ...t, ...form } : t))
      );
      setFormOpen(false);
      setEditingItem(null);
      await supabase
        .from('todos')
        .update({ ...form, updated_at: new Date() })
        .eq('id', editingItem.id);
    } else {
      const { data, error } = await supabase.from('todos').insert(form).select();
      if (error) { alert('新增失敗: ' + error.message); return; }
      if (data) setTodos((prev) => [data[0], ...prev]);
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
