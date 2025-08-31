import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Car, CreditCard, FileText, Award, Settings } from 'lucide-react';
import ProfileManager from '../components/Profile/ProfileManager';
import VehicleManager from '../components/Profile/VehicleManager';
import PaymentMethodManager from '../components/Profile/PaymentMethodManager';
import DocumentManager from '../components/Profile/DocumentManager';
import SocialStatusManager from '../components/Profile/SocialStatusManager';
import { useUserTickets, useUserParkingPayments, useUserUtilityBills } from '../hooks/useSupabaseData';
import { useNotifications } from '../hooks/useNotifications';

const Profile: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'personal' | 'vehicles' | 'payments' | 'documents' | 'statuses'>('personal');
  const { data: tickets } = useUserTickets();
  const { data: parkingPayments } = useUserParkingPayments();
  const { data: utilityBills } = useUserUtilityBills();
  const { notifications, unreadCount } = useNotifications();

  const tabs = [
    { id: 'personal', label: 'Особисті дані', icon: User, color: 'blue' },
    { id: 'vehicles', label: 'Автомобілі', icon: Car, color: 'green' },
    { id: 'payments', label: 'Платіжні засоби', icon: CreditCard, color: 'emerald' },
    { id: 'documents', label: 'Документи', icon: FileText, color: 'purple' },
    { id: 'statuses', label: 'Соціальні статуси', icon: Award, color: 'orange' },
  ];

  const stats = [
    {
      label: 'Активні квитки',
      value: tickets.length,
      icon: FileText,
      color: 'text-green-600 bg-green-100',
    },
    {
      label: 'Паркування',
      value: parkingPayments.length,
      icon: Car,
      color: 'text-blue-600 bg-blue-100',
    },
    {
      label: 'Рахунки до сплати',
      value: utilityBills.filter(bill => bill.status === 'pending').length,
      icon: Settings,
      color: 'text-orange-600 bg-orange-100',
    },
    {
      label: 'Непрочитані сповіщення',
      value: unreadCount,
      icon: Award,
      color: 'text-purple-600 bg-purple-100',
    },
  ];

  const getTabColor = (color: string, isActive: boolean) => {
    const colors = {
      blue: isActive ? 'text-blue-600 bg-blue-50 border-b-2 border-blue-600' : 'text-gray-600 hover:text-blue-600',
      green: isActive ? 'text-green-600 bg-green-50 border-b-2 border-green-600' : 'text-gray-600 hover:text-green-600',
      emerald: isActive ? 'text-emerald-600 bg-emerald-50 border-b-2 border-emerald-600' : 'text-gray-600 hover:text-emerald-600',
      purple: isActive ? 'text-purple-600 bg-purple-50 border-b-2 border-purple-600' : 'text-gray-600 hover:text-purple-600',
      orange: isActive ? 'text-orange-600 bg-orange-50 border-b-2 border-orange-600' : 'text-gray-600 hover:text-orange-600',
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Профіль користувача</h1>
          <p className="text-gray-600">Управління особистими даними та налаштуваннями</p>
        </motion.div>

        <div className="space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Статистика активності</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="text-center p-4 bg-gray-50 rounded-xl"
                  >
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 ${stat.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
                    <p className="text-sm text-gray-600">{stat.label}</p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="flex border-b overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex-shrink-0 py-4 px-6 text-center font-medium transition-colors duration-200 flex items-center space-x-2 ${getTabColor(tab.color, isActive)}`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-8">
              <AnimatePresence mode="wait">
                {activeTab === 'personal' && (
                  <motion.div
                    key="personal"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                  >
                    <ProfileManager />
                  </motion.div>
                )}

                {activeTab === 'vehicles' && (
                  <motion.div
                    key="vehicles"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                  >
                    <VehicleManager />
                  </motion.div>
                )}

                {activeTab === 'payments' && (
                  <motion.div
                    key="payments"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                  >
                    <PaymentMethodManager />
                  </motion.div>
                )}

                {activeTab === 'documents' && (
                  <motion.div
                    key="documents"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                  >
                    <DocumentManager />
                  </motion.div>
                )}

                {activeTab === 'statuses' && (
                  <motion.div
                    key="statuses"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                  >
                    <SocialStatusManager />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;