import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Menu as MenuIcon, 
  Bell, 
  BellOff, 
  Settings, 
  HelpCircle, 
  Info, 
  MessageCircle,
  RefreshCw,
  Phone,
  Mail,
  ExternalLink,
  ChevronRight,
  Check,
  X,
  Clock,
  Car,
  Bus,
  MapPin,
  AlertTriangle,
  Shield,
  FileText,
  CreditCard
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { notificationService } from '../services/notificationService';
import { useUserNotificationSettings } from '../hooks/useSupabaseData';

const Menu: React.FC = () => {
  const { user } = useAuth();
  const { settings: notificationSettings, loading: settingsLoading, updateSetting } = useUserNotificationSettings();
  const [activeSection, setActiveSection] = useState<'notifications' | 'support' | 'faq' | 'about'>('notifications');
  const [loading, setLoading] = useState(false);

  const updateNotificationSetting = async (key: string, value: boolean) => {
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await updateSetting(key, value);

      if (error) throw error;

      notificationService.sendToast(
        value ? 'Повідомлення увімкнено' : 'Повідомлення вимкнено', 
        'success'
      );
    } catch (error: any) {
      console.error('Error updating notification setting:', error);
      notificationService.sendToast('Помилка збереження налаштувань', 'error');
    } finally {
      setLoading(false);
    }
  };

  const requestNotificationPermission = async () => {
    const granted = await notificationService.requestPermission();
    if (granted) {
      notificationService.sendToast('Дозвіл на повідомлення надано', 'success');
    } else {
      notificationService.sendToast('Дозвіл на повідомлення відхилено', 'error');
    }
  };

  const menuSections = [
    { id: 'notifications', label: 'Повідомлення', icon: Bell, color: 'blue' },
    { id: 'support', label: 'Служба підтримки', icon: MessageCircle, color: 'green' },
    { id: 'faq', label: 'Питання та відповіді', icon: HelpCircle, color: 'purple' },
    { id: 'about', label: 'Про додаток', icon: Info, color: 'gray' },
  ];

  const notificationTypes = [
    {
      key: 'parking_expiry',
      title: 'Завершення паркування',
      description: 'Сповіщення за 15 хвилин до закінчення паркувальної сесії',
      icon: Car,
      color: 'text-blue-600',
    },
    {
      key: 'ticket_expiry',
      title: 'Закінчення квитка',
      description: 'Нагадування про закінчення терміну дії транспортного квитка',
      icon: Bus,
      color: 'text-green-600',
    },
    {
      key: 'city_updates',
      title: 'Новини міста',
      description: 'Важливі оновлення та новини про життя Білої Церкви',
      icon: MapPin,
      color: 'text-purple-600',
    },
    {
      key: 'system_maintenance',
      title: 'Технічні роботи',
      description: 'Повідомлення про планові технічні роботи системи',
      icon: Settings,
      color: 'text-orange-600',
    },
    {
      key: 'emergency_alerts',
      title: 'Екстрені сповіщення',
      description: 'Критично важливі повідомлення про безпеку',
      icon: AlertTriangle,
      color: 'text-red-600',
    },
    {
      key: 'petition_updates',
      title: 'Оновлення петицій',
      description: 'Статус петицій, які ви підтримали або створили',
      icon: FileText,
      color: 'text-indigo-600',
    },
    {
      key: 'payment_confirmations',
      title: 'Підтвердження платежів',
      description: 'Сповіщення про успішні та невдалі платежі',
      icon: CreditCard,
      color: 'text-emerald-600',
    },
  ];

  const faqItems = [
    {
      question: 'Як купити квиток на громадський транспорт?',
      answer: 'Перейдіть у розділ "Транспорт", оберіть тип транспорту та натисніть "Купити квиток". QR-код буде згенеровано автоматично.',
    },
    {
      question: 'Як оплатити паркування?',
      answer: 'У розділі "Транспорт" → "Паркування" введіть номер автомобіля, оберіть зону та тривалість паркування.',
    },
    {
      question: 'Як додати автомобіль до профілю?',
      answer: 'У розділі "Профіль" → "Автомобілі" натисніть "Додати авто" та заповніть необхідні дані.',
    },
    {
      question: 'Як отримати пільги на транспорт?',
      answer: 'Додайте відповідні документи у розділі "Профіль" → "Документи", після верифікації ви зможете використовувати пільгові тарифи.',
    },
    {
      question: 'Що робити, якщо квиток не працює?',
      answer: 'Перевірте термін дії квитка та інтернет-з\'єднання. Якщо проблема залишається, зверніться до служби підтримки.',
    },
    {
      question: 'Як створити петицію?',
      answer: 'У розділі "Петиції" натисніть "Створити петицію", заповніть форму та опублікуйте для голосування.',
    },
  ];

  const getTabColor = (color: string, isActive: boolean) => {
    const colors = {
      blue: isActive ? 'text-blue-600 bg-blue-50 border-b-2 border-blue-600' : 'text-gray-600 hover:text-blue-600',
      green: isActive ? 'text-green-600 bg-green-50 border-b-2 border-green-600' : 'text-gray-600 hover:text-green-600',
      purple: isActive ? 'text-purple-600 bg-purple-50 border-b-2 border-purple-600' : 'text-gray-600 hover:text-purple-600',
      gray: isActive ? 'text-gray-600 bg-gray-50 border-b-2 border-gray-600' : 'text-gray-600 hover:text-gray-600',
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Меню</h1>
          <p className="text-gray-600">Налаштування, підтримка та інформація про додаток</p>
        </motion.div>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="flex border-b overflow-x-auto">
            {menuSections.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id as any)}
                  className={`flex-shrink-0 py-4 px-6 text-center font-medium transition-colors duration-200 flex items-center space-x-2 ${getTabColor(section.color, isActive)}`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{section.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-8">
            <AnimatePresence mode="wait">
              {activeSection === 'notifications' && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-gray-900">Налаштування повідомлень</h3>
                    <button
                      onClick={requestNotificationPermission}
                      className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                    >
                      <Bell className="w-4 h-4" />
                      <span>Дозволити повідомлення</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {notificationTypes.map((type) => {
                      const Icon = type.icon;
                      const isEnabled = notificationSettings?.[type.key] ?? true;
                      
                      return (
                        <motion.div
                          key={type.key}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200"
                        >
                          <div className="flex items-center space-x-4">
                            <div className={`w-10 h-10 rounded-lg bg-white flex items-center justify-center ${type.color}`}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-900">{type.title}</h4>
                              <p className="text-sm text-gray-600">{type.description}</p>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => updateNotificationSetting(type.key, !isEnabled)}
                            disabled={loading}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                              isEnabled ? 'bg-blue-600' : 'bg-gray-300'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                                isEnabled ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <Shield className="w-4 h-4 text-blue-600" />
                      <p className="text-blue-700 text-sm">
                        Екстрені сповіщення завжди активні для вашої безпеки та не можуть бути вимкнені.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeSection === 'support' && (
                <motion.div
                  key="support"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">Служба підтримки</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
                          <Phone className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">Гаряча лінія</h4>
                          <p className="text-sm text-gray-600">Цілодобова підтримка</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <a 
                          href="tel:+380456123456"
                          className="flex items-center space-x-2 text-green-700 hover:text-green-800 font-medium"
                        >
                          <span>📞 +38 (04563) 1-23-45</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <p className="text-xs text-gray-500">Безкоштовно з мобільних та стаціонарних</p>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                          <Mail className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">Email підтримка</h4>
                          <p className="text-sm text-gray-600">Відповідь протягом 24 годин</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <a 
                          href="mailto:support@bc-mars.gov.ua"
                          className="flex items-center space-x-2 text-blue-700 hover:text-blue-800 font-medium"
                        >
                          <span>✉️ support@bc-mars.gov.ua</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <p className="text-xs text-gray-500">Офіційна електронна пошта</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Графік роботи служби підтримки</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="font-medium text-gray-700 mb-2">Телефонна підтримка:</p>
                        <ul className="space-y-1 text-gray-600">
                          <li>Пн-Пт: 08:00 - 20:00</li>
                          <li>Сб-Нд: 09:00 - 18:00</li>
                          <li>Екстрені випадки: 24/7</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-medium text-gray-700 mb-2">Email підтримка:</p>
                        <ul className="space-y-1 text-gray-600">
                          <li>Відповідь: до 24 годин</li>
                          <li>Екстрені: до 2 годин</li>
                          <li>Вихідні: до 48 годин</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <p className="text-amber-700 text-sm">
                        У разі технічних проблем з додатком, спочатку спробуйте оновити сторінку або перезапустити додаток.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeSection === 'faq' && (
                <motion.div
                  key="faq"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">Часті питання</h3>
                  
                  <div className="space-y-4">
                    {faqItems.map((item, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-gray-50 rounded-xl p-6"
                      >
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                          <HelpCircle className="w-5 h-5 mr-2 text-purple-600" />
                          {item.question}
                        </h4>
                        <p className="text-gray-700 leading-relaxed">{item.answer}</p>
                      </motion.div>
                    ))}
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <MessageCircle className="w-4 h-4 text-blue-600" />
                      <p className="text-blue-700 text-sm">
                        Не знайшли відповідь на своє питання? Зверніться до служби підтримки.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeSection === 'about' && (
                <motion.div
                  key="about"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">Про додаток</h3>
                  
                  <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <img 
                        src="https://images.pexels.com/photos/1462935/pexels-photo-1462935.jpeg?auto=compress&cs=tinysrgb&w=80&h=80" 
                        alt="Логотип Білої Церкви"
                        className="w-12 h-12 rounded-lg"
                      />
                    </div>
                    <h4 className="text-2xl font-bold text-gray-900 mb-2">MARS Platform</h4>
                    <p className="text-gray-600">Цифрова платформа Білої Церкви</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 rounded-xl p-6">
                      <h5 className="font-semibold text-gray-900 mb-3">Інформація про версію</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Версія додатку:</span>
                          <span className="font-medium">1.2.0</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Дата оновлення:</span>
                          <span className="font-medium">31.01.2025</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Платформа:</span>
                          <span className="font-medium">Web + Mobile</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">База даних:</span>
                          <span className="font-medium">Supabase</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-6">
                      <h5 className="font-semibold text-gray-900 mb-3">Розробник</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Організація:</span>
                          <span className="font-medium">Міська рада Білої Церкви</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Технічна підтримка:</span>
                          <span className="font-medium">IT відділ</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Ліцензія:</span>
                          <span className="font-medium">Муніципальна</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                    <h5 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <RefreshCw className="w-5 h-5 mr-2 text-green-600" />
                      Останні оновлення (v1.2.0)
                    </h5>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li className="flex items-center space-x-2">
                        <Check className="w-4 h-4 text-green-600" />
                        <span>Додано пільгові картки на транспорт</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <Check className="w-4 h-4 text-green-600" />
                        <span>Покращено систему паркування</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <Check className="w-4 h-4 text-green-600" />
                        <span>Оновлено карту міста з реальними локаціями</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <Check className="w-4 h-4 text-green-600" />
                        <span>Додано управління автомобілями в профілі</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <Check className="w-4 h-4 text-green-600" />
                        <span>Покращено систему повідомлень</span>
                      </li>
                    </ul>
                  </div>

                  <div className="text-center">
                    <p className="text-gray-500 text-sm">
                      © 2025 Міська рада Білої Церкви. Всі права захищені.
                    </p>
                    <p className="text-gray-400 text-xs mt-1">
                      Створено для покращення життя громадян Білої Церкви 🇺🇦
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Menu;