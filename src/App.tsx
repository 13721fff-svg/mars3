import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AdminProvider } from './contexts/AdminContext';
import Header from './components/Layout/Header';
import AuthForm from './components/Auth/AuthForm';
import Home from './pages/Home';
import Transport from './pages/Transport';
import Utilities from './pages/Utilities';
import CityMap from './pages/CityMap';
import Petitions from './pages/Petitions';
import Admin from './pages/Admin';
import Profile from './pages/Profile';
import Menu from './pages/Menu';
import './i18n';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Завантаження платформи МАРС...</p>
        </div>
      </div>
    );
  }

  // Тимчасово показуємо головну сторінку для демонстрації
  // if (!user) {
  //   return <AuthForm />;
  // }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/transport" element={<Transport />} />
            <Route path="/utilities" element={<Utilities />} />
            <Route path="/map" element={<CityMap />} />
            <Route path="/petitions" element={<Petitions />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/menu" element={<Menu />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <AdminProvider>
        <AppContent />
      </AdminProvider>
    </AuthProvider>
  );
}

export default App;