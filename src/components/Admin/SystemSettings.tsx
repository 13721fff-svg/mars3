import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings, Save, RefreshCw, Database, Shield, Zap } from 'lucide-react';
import { getSystemSettings, updateSystemSetting } from '../../lib/supabase';
import { useAdmin } from '../../contexts/AdminContext';
import { notificationService } from '../../services/notificationService';

const SystemSettings: React.FC = () => {
  const { logAdminAction } = useAdmin();
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await getSystemSettings();

      if (error) throw error;

      const settingsMap = data.reduce((acc, setting) => {
        acc[setting.key] = setting.value;
        return acc;
      }, {});

      setSettings(settingsMap);
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (key: string, value: any) => {
    try {
      setSaving(true);

      const { error } = await updateSystemSetting(key, value);

      if (error) throw error;

      setSettings(prev => ({ ...prev, [key]: value }));
      await logAdminAction('UPDATE_SETTING', { key, value });
      notificationService.sendToast('Налаштування збережено', 'success');
    } catch (error: any) {
      console.error('Error updating setting:', error);
      notificationService.sendToast('Помилка збереження', 'error');
    } finally {
      setSaving(false);
    }
  };

  const settingsCategories = [
    {
      title: 'Загальні налаштування',
      icon: Settings,
      color: 'from-blue-500 to-blue-600',
      settings: [
        { key: 'platform_name', label: 'Назва платформи', type: 'text' },
        { key: 'platform_version', label: 'Версія', type: 'text' },
        { key: 'maintenance_mode', label: 'Режим обслуговування', type: 'boolean' },
      ]
    },
    {
      title: 'Зберігання файлів',
      icon: Database,
      color: 'from-green-500 to-green-600',
      settings: [
        { key: 'max_file_size_mb', label: 'Макс. розмір файлу (МБ)', type: 'number' },
      ]
    },
    {
      title: 'Транспорт',
      icon: Zap,
      color: 'from-orange-500 to-orange-600',
      settings: [
        { key: 'ticket_validity_hours', label: 'Термін дії квитків (години)', type: 'number' },
        { key: 'parking_max_hours', label: 'Макс. паркування (години)', type: 'number' },
      ]
    },
    {
      title: 'Петиції',
      icon: Shield,
      color: 'from-purple-500 to-purple-600',
      settings: [
        { key: 'petition_min_votes', label: 'Мін. кількість голосів', type: 'number' },
        { key: 'petition_max_duration_days', label: 'Макс. тривалість (дні)', type: 'number' },
      ]
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Системні налаштування</h2>
        <button
          onClick={fetchSettings}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Оновити</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {settingsCategories.map((category, index) => {
          const Icon = category.icon;
          return (
            <motion.div
              key={category.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl shadow-lg overflow-hidden"
            >
              <div className={`h-16 bg-gradient-to-r ${category.color} flex items-center px-6`}>
                <Icon className="w-6 h-6 text-white mr-3" />
                <h3 className="text-lg font-semibold text-white">{category.title}</h3>
              </div>

              <div className="p-6 space-y-4">
                {category.settings.map((setting) => (
                  <div key={setting.key} className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      {setting.label}
                    </label>
                    
                    {setting.type === 'boolean' ? (
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => updateSetting(setting.key, !settings[setting.key])}
                          disabled={saving}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                            settings[setting.key] ? 'bg-green-600' : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                              settings[setting.key] ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                        <span className="text-sm text-gray-600">
                          {settings[setting.key] ? 'Увімкнено' : 'Вимкнено'}
                        </span>
                      </div>
                    ) : setting.type === 'number' ? (
                      <input
                        type="number"
                        value={settings[setting.key] || ''}
                        onChange={(e) => setSettings(prev => ({ ...prev, [setting.key]: parseInt(e.target.value) || 0 }))}
                        onBlur={() => updateSetting(setting.key, settings[setting.key])}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    ) : (
                      <input
                        type="text"
                        value={settings[setting.key] || ''}
                        onChange={(e) => setSettings(prev => ({ ...prev, [setting.key]: e.target.value }))}
                        onBlur={() => updateSetting(setting.key, settings[setting.key])}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default SystemSettings;