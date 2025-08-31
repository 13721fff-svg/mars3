import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Settings, 
  Users, 
  BarChart3, 
  Database,
  Activity,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  FileText,
  Shield
} from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';
import AdminLogin from '../components/Admin/AdminLogin';
import SystemSettings from '../components/Admin/SystemSettings';
import UserManagement from '../components/Admin/UserManagement';
import ModuleManagement from '../components/Admin/ModuleManagement';
import AuditLogs from '../components/Admin/AuditLogs';

const Admin: React.FC = () => {
  const { isAdmin, isSuperAdmin, loading } = useAdmin();
  const [activeTab, setActiveTab] = useState<'overview' | 'modules' | 'users' | 'settings' | 'audit'>('overview');
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Перевірка прав доступу...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin || !adminLoggedIn) {
    return <AdminLogin onSuccess={() => setAdminLoggedIn(true)} />;
  }

  const stats = [
    { 
      title: 'Активні користувачі', 
      value: '12,847', 
      change: '+8.2%', 
      icon: Users, 
      color: 'from-blue-500 to-blue-600' 
    },
    { 
      title: 'Продані квитки (сьогодні)', 
      value: '3,421', 
      change: '+12.5%', 
      icon: BarChart3, 
      color: 'from-green-500 to-green-600' 
    },
    { 
      title: 'Активні петиції', 
      value: '47', 
      change: '+3', 
      icon: TrendingUp, 
      color: 'from-purple-500 to-purple-600' 
    },
    { 
      title: 'Система', 
      value: '99.9%', 
      change: 'онлайн', 
      icon: Activity, 
      color: 'from-emerald-500 to-emerald-600' 
    },
  ];

  const tabs = [
    { id: 'overview', label: 'Огляд', icon: BarChart3 },
    { id: 'modules', label: 'Модулі', icon: Settings },
    { id: 'users', label: 'Користувачі', icon: Users },
    { id: 'settings', label: 'Налаштування', icon: Database, superAdminOnly: true },
    { id: 'audit', label: 'Аудит', icon: FileText, superAdminOnly: true },
  ];

  const visibleTabs = tabs.filter(tab => !tab.superAdminOnly || isSuperAdmin);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-red-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Панель адміністратора</h1>
          </div>
          <p className="text-gray-600">
            Управління платформою МАРС • Роль: {isSuperAdmin ? 'Супер-адміністратор' : 'Адміністратор'}
          </p>
        </motion.div>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="flex border-b overflow-x-auto">
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-shrink-0 py-4 px-6 text-center font-medium transition-colors duration-200 flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'text-blue-600 bg-blue-50 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-blue-600'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                  {tab.superAdminOnly && (
                    <Shield className="w-3 h-3 text-red-500" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-8">
            {activeTab === 'overview' && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                      <motion.div
                        key={stat.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-gradient-to-br from-white to-gray-50 rounded-xl border border-gray-200 p-6"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-lg flex items-center justify-center`}>
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <span className="text-sm font-medium text-green-600">{stat.change}</span>
                        </div>
                        <h4 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h4>
                        <p className="text-sm text-gray-600">{stat.title}</p>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Системні сповіщення</h3>
                    <div className="space-y-3">
                      <div className="flex items-center p-4 bg-green-50 rounded-lg">
                        <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
                        <div>
                          <p className="font-medium text-green-800">Backup завершено успішно</p>
                          <p className="text-sm text-green-600">5 хвилин тому</p>
                        </div>
                      </div>
                      <div className="flex items-center p-4 bg-yellow-50 rounded-lg">
                        <AlertTriangle className="w-5 h-5 text-yellow-600 mr-3" />
                        <div>
                          <p className="font-medium text-yellow-800">Планове обслуговування</p>
                          <p className="text-sm text-yellow-600">Завтра о 02:00</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Швидкі дії</h3>
                    <div className="space-y-3">
                      <button className="w-full text-left p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors duration-200">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-blue-800">Створити backup</span>
                          <Database className="w-5 h-5 text-blue-600" />
                        </div>
                      </button>
                      <button className="w-full text-left p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors duration-200">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-purple-800">Експорт даних</span>
                          <FileText className="w-5 h-5 text-purple-600" />
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'modules' && <ModuleManagement />}
            {activeTab === 'users' && <UserManagement />}
            {activeTab === 'settings' && isSuperAdmin && <SystemSettings />}
            {activeTab === 'audit' && isSuperAdmin && <AuditLogs />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;