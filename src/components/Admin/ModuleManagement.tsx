import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings, Plus, Edit, Trash2, Eye, EyeOff, Save, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAdmin } from '../../contexts/AdminContext';
import { notificationService } from '../../services/notificationService';

const ModuleManagement: React.FC = () => {
  const { isSuperAdmin, logAdminAction } = useAdmin();
  const [modules, setModules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingModule, setEditingModule] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    icon: '',
    color: '',
    description: '',
    features: [],
  });

  useEffect(() => {
    fetchModules();
  }, []);

  const fetchModules = async () => {
    try {
      const { data, error } = await supabase
        .from('platform_modules')
        .select('*')
        .order('order_index', { ascending: true });

      if (error) throw error;
      setModules(data || []);
    } catch (error) {
      console.error('Error fetching modules:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleModuleStatus = async (moduleId: string, currentStatus: boolean) => {
    if (!isSuperAdmin) {
      notificationService.sendToast('Недостатньо прав для цієї дії', 'error');
      return;
    }

    try {
      const { error } = await supabase
        .from('platform_modules')
        .update({ is_active: !currentStatus })
        .eq('id', moduleId);

      if (error) throw error;

      await logAdminAction('UPDATE_MODULE_STATUS', { moduleId, newStatus: !currentStatus });
      notificationService.sendToast('Статус модуля оновлено', 'success');
      fetchModules();
    } catch (error: any) {
      console.error('Error updating module status:', error);
      notificationService.sendToast('Помилка оновлення статусу', 'error');
    }
  };

  const saveModule = async () => {
    if (!isSuperAdmin) {
      notificationService.sendToast('Недостатньо прав для цієї дії', 'error');
      return;
    }

    try {
      if (editingModule) {
        // Оновлення існуючого модуля
        const { error } = await supabase
          .from('platform_modules')
          .update(formData)
          .eq('id', editingModule);

        if (error) throw error;
        await logAdminAction('UPDATE_MODULE', { moduleId: editingModule, ...formData });
      } else {
        // Створення нового модуля
        const { error } = await supabase
          .from('platform_modules')
          .insert({
            ...formData,
            order_index: modules.length,
          });

        if (error) throw error;
        await logAdminAction('CREATE_MODULE', formData);
      }

      notificationService.sendToast('Модуль збережено', 'success');
      setEditingModule(null);
      setShowCreateForm(false);
      setFormData({ name: '', slug: '', icon: '', color: '', description: '', features: [] });
      fetchModules();
    } catch (error: any) {
      console.error('Error saving module:', error);
      notificationService.sendToast('Помилка збереження модуля', 'error');
    }
  };

  const deleteModule = async (moduleId: string) => {
    if (!isSuperAdmin) {
      notificationService.sendToast('Недостатньо прав для цієї дії', 'error');
      return;
    }

    if (!confirm('Ви впевнені, що хочете видалити цей модуль?')) return;

    try {
      const { error } = await supabase
        .from('platform_modules')
        .delete()
        .eq('id', moduleId);

      if (error) throw error;

      await logAdminAction('DELETE_MODULE', { moduleId });
      notificationService.sendToast('Модуль видалено', 'success');
      fetchModules();
    } catch (error: any) {
      console.error('Error deleting module:', error);
      notificationService.sendToast('Помилка видалення модуля', 'error');
    }
  };

  const startEdit = (module: any) => {
    setEditingModule(module.id);
    setFormData({
      name: module.name,
      slug: module.slug,
      icon: module.icon,
      color: module.color,
      description: module.description || '',
      features: module.features || [],
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Управління модулями</h2>
        {isSuperAdmin && (
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            <Plus className="w-4 h-4" />
            <span>Додати модуль</span>
          </button>
        )}
      </div>

      {(showCreateForm || editingModule) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              {editingModule ? 'Редагувати модуль' : 'Створити новий модуль'}
            </h3>
            <button
              onClick={() => {
                setEditingModule(null);
                setShowCreateForm(false);
                setFormData({ name: '', slug: '', icon: '', color: '', description: '', features: [] });
              }}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Назва модуля</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Транспорт"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Slug (URL)</label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="transport"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Іконка (Lucide)</label>
              <input
                type="text"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Bus"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Колір (Tailwind)</label>
              <input
                type="text"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="from-green-500 to-green-600"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Опис</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Опис функціональності модуля..."
            />
          </div>

          <div className="mt-6 flex justify-end space-x-3">
            <button
              onClick={() => {
                setEditingModule(null);
                setShowCreateForm(false);
              }}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors duration-200"
            >
              Скасувати
            </button>
            <button
              onClick={saveModule}
              className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200"
            >
              <Save className="w-4 h-4" />
              <span>Зберегти</span>
            </button>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {modules.map((module, index) => (
          <motion.div
            key={module.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl border border-gray-200 p-6 hover:border-blue-300 hover:shadow-lg transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${module.color} rounded-lg flex items-center justify-center`}>
                  <Settings className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{module.name}</h4>
                  <p className="text-sm text-gray-600">{module.description}</p>
                  <div className="flex items-center space-x-4 mt-1">
                    <span className="text-xs text-gray-500">Slug: {module.slug}</span>
                    <span className="text-xs text-gray-500">Порядок: {module.order_index}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => toggleModuleStatus(module.id, module.is_active)}
                  className={`p-2 rounded-lg transition-colors duration-200 ${
                    module.is_active 
                      ? 'text-green-600 hover:bg-green-50' 
                      : 'text-gray-400 hover:bg-gray-50'
                  }`}
                  title={module.is_active ? 'Деактивувати' : 'Активувати'}
                >
                  {module.is_active ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                </button>
                
                {isSuperAdmin && (
                  <>
                    <button
                      onClick={() => startEdit(module)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                      title="Редагувати"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => deleteModule(module.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                      title="Видалити"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ModuleManagement;