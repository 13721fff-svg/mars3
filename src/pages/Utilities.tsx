import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { 
  Zap, 
  Flame, 
  Droplets, 
  Thermometer, 
  CreditCard, 
  Calendar,
  DollarSign,
  Clock
} from 'lucide-react';
import { useUserUtilityBills } from '../hooks/useSupabaseData';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { notificationService } from '../services/notificationService';

const Utilities: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { data: bills, loading, refetch } = useUserUtilityBills();
  const [selectedBill, setSelectedBill] = useState<string | null>(null);
  const [paymentLoading, setPaymentLoading] = useState<string | null>(null);

  const getUtilityIcon = (type: string) => {
    switch (type) {
      case 'electricity': return Zap;
      case 'gas': return Flame;
      case 'water': return Droplets;
      case 'heating': return Thermometer;
      default: return CreditCard;
    }
  };

  const getUtilityColor = (type: string) => {
    switch (type) {
      case 'electricity': return 'from-yellow-500 to-orange-500';
      case 'gas': return 'from-blue-500 to-blue-600';
      case 'water': return 'from-blue-400 to-cyan-500';
      case 'heating': return 'from-red-500 to-pink-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getUtilityName = (type: string) => {
    switch (type) {
      case 'electricity': return t('electricityBill');
      case 'gas': return t('gasBill');
      case 'water': return t('waterBill');
      case 'heating': return t('heatingBill');
      default: return type;
    }
  };

  const handlePayBill = async (billId: string, amount: number) => {
    if (!user) return;

    setPaymentLoading(billId);
    try {
      // Update bill status
      const { error: billError } = await supabase
        .from('utility_bills')
        .update({ status: 'paid' })
        .eq('id', billId);

      if (billError) throw billError;

      // Create payment transaction
      await supabase.from('payment_transactions').insert({
        user_id: user.id,
        type: 'utility',
        reference_id: billId,
        amount,
        status: 'completed',
        description: 'Оплата комунального рахунку',
      });

      notificationService.sendToast('Рахунок успішно оплачено!', 'success');
      refetch();
    } catch (error: any) {
      console.error('Error paying bill:', error);
      notificationService.sendToast('Помилка оплати рахунку', 'error');
    } finally {
      setPaymentLoading(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-orange-600 bg-orange-100';
      case 'paid': return 'text-green-600 bg-green-100';
      case 'overdue': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'До сплати';
      case 'paid': return 'Сплачено';
      case 'overdue': return 'Прострочено';
      default: return 'Невідомо';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Завантаження рахунків...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t('utilitiesTitle')}</h1>
          <p className="text-gray-600">Управління комунальними платежами та показниками лічильників</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {bills.map((bill, index) => {
                const Icon = getUtilityIcon(bill.type);
                const color = getUtilityColor(bill.type);
                const name = getUtilityName(bill.type);
                return (
                  <motion.div
                    key={bill.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    className="bg-white rounded-2xl shadow-lg overflow-hidden cursor-pointer"
                    onClick={() => setSelectedBill(bill.id)}
                  >
                    <div className={`h-24 bg-gradient-to-r ${color} relative`}>
                      <Icon className="absolute top-4 left-4 w-8 h-8 text-white" />
                      <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(bill.status)}`}>
                        {getStatusText(bill.status)}
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{name}</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Сума:</span>
                          <span className="text-2xl font-bold text-gray-900">{Number(bill.amount).toFixed(2)} грн</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">До сплати:</span>
                          <span className="text-sm font-medium text-orange-600">{bill.due_date}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Останні показники:</span>
                          <span className="text-sm font-medium">{bill.last_reading || 'Не вказано'}</span>
                        </div>
                        {bill.status === 'pending' && (
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePayBill(bill.id, bill.amount);
                            }}
                            disabled={paymentLoading === bill.id}
                            className="w-full mt-3 bg-gradient-to-r from-orange-600 to-orange-700 text-white font-medium py-2 px-4 rounded-lg hover:from-orange-700 hover:to-orange-800 transition-all duration-200 disabled:opacity-70"
                          >
                            {paymentLoading === bill.id ? 'Оплата...' : t('payBill')}
                          </motion.button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <DollarSign className="w-5 h-5 mr-2 text-orange-600" />
                Загальна статистика
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Всього до сплати:</span>
                  <span className="text-2xl font-bold text-orange-600">
                    {bills.filter(b => b.status === 'pending').reduce((sum, bill) => sum + Number(bill.amount), 0).toFixed(2)} грн
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Прострочених:</span>
                  <span className="font-medium text-red-600">
                    {bills.filter(bill => bill.status === 'overdue').length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">До сплати:</span>
                  <span className="font-medium text-orange-600">
                    {bills.filter(bill => bill.status === 'pending').length}
                  </span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-blue-600" />
                Швидкі дії
              </h3>
              <div className="space-y-3">
                <button className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Подати показники</span>
                    <span className="text-blue-600 text-sm">→</span>
                  </div>
                </button>
                <button className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Історія платежів</span>
                    <span className="text-blue-600 text-sm">→</span>
                  </div>
                </button>
                <button className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Налаштувати автоплатіж</span>
                    <span className="text-blue-600 text-sm">→</span>
                  </div>
                </button>
              </div>
            </motion.div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-orange-600 to-orange-700 text-white font-semibold py-4 px-6 rounded-xl hover:from-orange-700 hover:to-orange-800 transition-all duration-200 flex items-center justify-center space-x-3"
            >
              <CreditCard className="w-6 h-6" />
              <span>Сплатити всі рахунки</span>
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Utilities;