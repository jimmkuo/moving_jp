import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { DndContext, closestCenter, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import FilterBar from '../components/FilterBar';
import SortableItemCard from '../components/SortableItemCard';
import ItemForm from '../components/ItemForm';

const CATEGORIES = ['大型家具家電', '小型家電', '消耗品', '生活用品', '之後再買'];
const STATUSES = ['未買', '已買'];

const mergeReorder = (allItems, newFilteredIds) => {
  const idSet = new Set(newFilteredIds);
  const itemById = new Map(allItems.map((it) => [it.id, it]));
  const slots = allItems
    .map((it, i) => (idSet.has(it.id) ? i : null))
    .filter((i) => i !== null);
  const result = [...allItems];
  slots.forEach((slot, i) => {
    result[slot] = itemById.get(newFilteredIds[i]);
  });
  return result;
};

export default function ShoppingPage({ onBack }) {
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
      .order('sort_order', { ascending: true });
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

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { distance: 8 } })
  );

  const handleDragEnd = async ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const oldIndex = filtered.findIndex((i) => i.id === active.id);
    const newIndex = filtered.findIndex((i) => i.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const newFiltered = arrayMove(filtered, oldIndex, newIndex);
    const reordered = mergeReorder(items, newFiltered.map((i) => i.id));
    setItems(reordered);
    const { error } = await Promise.all(
      reordered.map((item, i) =>
        supabase.from('items')
          .update({ sort_order: i })
          .eq('id', item.id)
      )
    ).then((results) => results.find((r) => r.error) || { error: null });
    if (error) {
      alert('排序儲存失敗: ' + error.message);
      fetchItems();
    }
  };

  const sanitize = (form) => ({
    ...form,
    length_cm: form.length_cm === '' ? null : form.length_cm,
    width_cm: form.width_cm === '' ? null : form.width_cm,
    height_cm: form.height_cm === '' ? null : form.height_cm,
  });

  const handleSave = async (form) => {
    const payload = sanitize(form);
    if (editingItem) {
      setItems((prev) =>
        prev.map((i) => (i.id === editingItem.id ? { ...i, ...payload } : i))
      );
      setFormOpen(false);
      setEditingItem(null);
      const { error } = await supabase
        .from('items')
        .update({ ...payload, updated_at: new Date() })
        .eq('id', editingItem.id);
      if (error) {
        alert('更新失敗: ' + error.message);
        fetchItems();
      }
    } else {
      const { data, error } = await supabase.from('items').insert({ ...payload, sort_order: items.length }).select();
      if (error) { alert('新增失敗: ' + error.message); return; }
      if (data) setItems((prev) => [...prev, data[0]]);
      setFormOpen(false);
      setEditingItem(null);
    }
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
        <button className="btn-back" onClick={onBack}>← 返回</button>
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
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={filtered.map((i) => i.id)} strategy={verticalListSortingStrategy}>
            <ul className="item-list">
              {filtered.map((item) => (
                <SortableItemCard
                  key={item.id}
                  item={item}
                  onToggle={handleToggleStatus}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      <button className="fab" onClick={openAdd}>＋</button>

      {formOpen && (
        <ItemForm
          item={editingItem}
          categories={CATEGORIES}
          defaultCategory={activeCategory === '全部' ? '' : activeCategory}
          onSave={handleSave}
          onClose={() => { setFormOpen(false); setEditingItem(null); }}
        />
      )}
    </div>
  );
}