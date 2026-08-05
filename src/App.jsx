import { useState } from 'react';
import HomePage from './pages/HomePage';
import ShoppingPage from './pages/ShoppingPage';
import TodoList from './pages/TodoList';

export default function App() {
  const [page, setPage] = useState('home');

  if (page === 'list') {
    return <ShoppingPage onBack={() => setPage('home')} />;
  }
  if (page === 'todos') {
    return <TodoList onBack={() => setPage('home')} />;
  }
  return <HomePage onNavigate={setPage} />;
}