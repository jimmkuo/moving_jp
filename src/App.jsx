import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import FilterBar from './components/FilterBar';
import ItemCard from './components/ItemCard';
import ItemForm from './components/ItemForm';

const CATEGORIES = ['大型家具家電', '生活必須', '之後再買'];
const STATUSES = ['未買', '已買'];

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('全部');
  const [activeStatus, setActiveStatus] = useState('全部');
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchItems = async () => {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const filtered = items.filter((item) => {
    if (activeCategory !== '全部' && item.category !== activeCategory) return false;
    if (activeStatus !== '全部' && item.status !== activeStatus) return false;
    return true;
  });

  const handleToggleStatus = async (item) => {
    const next = item.status === '未買' ? '已買' : '未買';
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, status: next } : i))
    );
    await supabase.from('items').update({ status: next }).eq('id', item.id);
  };

  const handleSave = async (form) => {
    if (editingItem) {
      const { data } = await supabase
        .from('items')
        .update({ ...form, updated_at: new Date() })
        .eq('id', editingItem.id)
        .select();
      if (data) setItems((prev) => prev.map((i) => (i.id === editingItem.id ? data[0] : i)));
    } else {
      const { data } = await supabase.from('items').insert(form).select();
      if (data) setItems((prev) => [data[0], ...prev]);
    }
    setFormOpen(false);
    setEditingItem(null);
  };

  const handleDelete = async (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    await supabase.from('items').delete().eq('id', id);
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
        <h1>搬家購物清單</h1>
        <span className="count">{filtered.length} 項</span>
      </header>

      <FilterBar
        categories={CATEGORIES}
        statuses={STATUSES}
        activeCategory={activeCategory}
        activeStatus={activeStatus}
        onCategoryChange={setActiveCategory}
        onStatusChange={setActiveStatus}
      />

      {loading ? (
        <p className="loading">載入中...</p>
      ) : filtered.length === 0 ? (
        <p className="empty">尚無項目，按右下角 + 新增</p>
      ) : (
        <ul className="item-list">
          {filtered.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onToggle={handleToggleStatus}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}

      <button className="fab" onClick={openAdd}>＋</button>

      {formOpen && (
        <ItemForm
          item={editingItem}
          categories={CATEGORIES}
          onSave={handleSave}
          onClose={() => { setFormOpen(false); setEditingItem(null); }}
        />
      )}
    </div>
  );
}
