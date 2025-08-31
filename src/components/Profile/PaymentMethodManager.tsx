import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Plus, Edit, Trash2, Star, Save, X, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { createPaymentMethod, updatePaymentMethod, deletePaymentMethod } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useUserPaymentMethods } from '../../hooks/useSupabaseData';
import { notificationService } from '../../services/notificationService';

const PaymentMethodManager: React.FC = () => {
  const { user } = useAuth();
  const { data: paymentMethods, loading, refetch } = useUserPaymentMethods();
  const [editingMethod, setEditingMethod] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showCardNumber, setShowCardNumber] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    card_number: '',
    card_holder_name: '',
    expiry_month: new Date().getMonth() + 1,
    expiry_year: new Date().getFullYear(),
    bank_name: '',
    card_type: 'visa' as const,
    is_primary: false,
  });

  const MAX_PAYMENT_METHODS = 5;

  const cardTypes = [
    { value: 'visa', label: 'Visa', icon: '💳', color: 'from-blue-500 to-blue-600' },
    { value: 'mastercard', label: 'Mastercard', icon: '💳', color: 'from-red-500 to-red-600' },
    { value: 'maestro', label: 'Maestro', icon: '💳', color: 'from-blue-400 to-blue-500' },
    { value: 'american_express', label: 'American Express', icon: '💳', color: 'from-green-500 to-green-600' },
  ];

  const ukrainianBanks = [
    'ПриватБанк', 'Монобанк', 'Ощадбанк', 'ПУМБ', 'Райффайзен Банк Аваль',
    'УкрСиббанк', 'Альфа-Банк', 'ОТП Банк', 'Креді Агріколь Банк',
    'Укргазбанк', 'Укрексімбанк', 'Сітібанк', 'Кредобанк', 'Інший'
  ];

  useEffect(() => {
    if (user) {
      fetchPaymentMethods();
    }
  }, [user]);

  const fetchPaymentMethods = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_payment_methods')
        .select('*')
        .eq('user_id', user.id)
        .order('is_primary', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPaymentMethods(data || []);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    } finally {
      setLoading(false);
    }
  };

  const maskCardNumber = (cardNumber: string) => {
    const cleaned = cardNumber.replace(/\D/g, '');
    if (cleaned.length < 4) return cleaned;
    const masked = '*'.repeat(cleaned.length - 4) + cleaned.slice(-4);
    return masked.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatCardNumber = (cardNumber: string) => {
    const cleaned = cardNumber.replace(/\D/g, '');
    return cleaned.replace(/(.{4})/g, '$1 ').trim();
  };

  const validateCardNumber = (cardNumber: string) => {
    const cleaned = cardNumber.replace(/\D/g, '');
    return cleaned.length >= 13 && cleaned.length <= 19;
  };

  const validateExpiryDate = (month: number, year: number) => {
    const now = new Date();
    const expiry = new Date(year, month - 1);
    return expiry > now;
  };

  const savePaymentMethod = async () => {
    if (!user || !formData.card_number || !formData.card_holder_name || !formData.bank_name) {
      notificationService.sendToast('Заповніть всі обов\'язкові поля', 'error');
      return;
    }

    if (!validateCardNumber(formData.card_number)) {
      notificationService.sendToast('Невірний номер картки (13-19 цифр)', 'error');
      return;
    }

    if (!validateExpiryDate(formData.expiry_month, formData.expiry_year)) {
      notificationService.sendToast('Картка прострочена', 'error');
      return;
    }

    try {
      const cleanCardNumber = formData.card_number.replace(/\D/g, '');
      const maskedCardNumber = maskCardNumber(cleanCardNumber);

      if (editingMethod) {
        const { error } = await updatePaymentMethod(editingMethod, {
          ...formData,
          card_number: maskedCardNumber,
        });
        if (error) throw error;
        notificationService.sendToast('Платіжний засіб оновлено', 'success');
      } else {
        const { error } = await createPaymentMethod({
          ...formData,
          card_number: maskedCardNumber,
        });
        if (error) throw error;
        notificationService.sendToast('Платіжний засіб додано', 'success');
      }

      resetForm();
      fetchPaymentMethods();
    } catch (error: any) {
      console.error('Error saving payment method:', error);
      if (error.message.includes('duplicate')) {
        notificationService.sendToast('Картка з таким номером вже існує', 'error');
      } else {
        notificationService.sendToast('Помилка збереження', 'error');
      }
    }
  };

  const handleDeletePaymentMethod = async (methodId: string) => {
    if (!confirm('Ви впевнені, що хочете видалити цей платіжний засіб?')) return;

    try {
      const { error } = await deletePaymentMethod(methodId);
      if (error) throw error;

      notificationService.sendToast('Платіжний засіб видалено', 'success');
      fetchPaymentMethods();
    } catch (error: any) {
      console.error('Error deleting payment method:', error);
      notificationService.sendToast('Помилка видалення', 'error');
    }
  };

  const setPrimaryMethod = async (methodId: string) => {
    try {
      // Спочатку скидаємо всі primary
      await supabase
        .from('user_payment_methods')
        .update({ is_primary: false })
        .eq('user_id', user!.id);

      // Потім встановлюємо новий primary
      const { error } = await supabase
        .from('user_payment_methods')
        .update({ is_primary: true })
        .eq('id', methodId);

      if (error) throw error;

      notificationService.sendToast('Основний платіжний засіб встановлено', 'success');
      fetchPaymentMethods();
    } catch (error: any) {
      console.error('Error setting primary method:', error);
      notificationService.sendToast('Помилка встановлення основного засобу', 'error');
    }
  };

  const startEdit = (method: UserPaymentMethod) => {
    setEditingMethod(method.id);
    setFormData({
      card_number: method.card_number,
      card_holder_name: method.card_holder_name,
      expiry_month: method.expiry_month,
      expiry_year: method.expiry_year,
      bank_name: method.bank_name || '',
      card_type: method.card_type,
      is_primary: method.is_primary,
    });
    setShowAddForm(true);
  };

  const resetForm = () => {
    setFormData({
      card_number: '',
      card_holder_name: '',
      expiry_month: new Date().getMonth() + 1,
      expiry_year: new Date().getFullYear(),
      bank_name: '',
      card_type: 'visa',
      is_primary: false,
    });
    setEditingMethod(null);
    setShowAddForm(false);
  };

  const getCardTypeInfo = (type: string) => {
    return cardTypes.find(ct => ct.value === type) || cardTypes[0];
  };

  const canAddPaymentMethod = paymentMethods.length < MAX_PAYMENT_METHODS;
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 20 }, (_, i) => currentYear + i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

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
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <CreditCard className="w-5 h-5 mr-2 text-green-600" />
          Платіжні засоби ({paymentMethods.length}/{MAX_PAYMENT_METHODS})
        </h3>
        {canAddPaymentMethod && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200"
          >
            <Plus className="w-4 h-4" />
            <span>Додати картку</span>
          </button>
        )}
      </div>

      {!canAddPaymentMethod && !showAddForm && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <p className="text-amber-700 text-sm">
              Досягнуто максимальну кількість платіжних засобів ({MAX_PAYMENT_METHODS}). Видаліть один з існуючих для додавання нового.
            </p>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gray-50 rounded-xl border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-gray-900">
                {editingMethod ? 'Редагувати картку' : 'Додати нову картку'}
              </h4>
              <button
                onClick={resetForm}
                className="p-2 hover:bg-gray-200 rounded-lg transition-colors duration-200"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Номер картки *
                </label>
                <input
                  type="text"
                  value={formatCardNumber(formData.card_number)}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/\D/g, '');
                    setFormData({ ...formData, card_number: cleaned });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="1234 5678 9012 3456"
                  maxLength={23}
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Введіть 13-19 цифр номера картки
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ім'я власника картки *
                </label>
                <input
                  type="text"
                  value={formData.card_holder_name}
                  onChange={(e) => setFormData({ ...formData, card_holder_name: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="IVAN PETROV"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Як написано на картці (великими літерами)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Місяць закінчення *
                </label>
                <select
                  value={formData.expiry_month}
                  onChange={(e) => setFormData({ ...formData, expiry_month: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                >
                  {months.map(month => (
                    <option key={month} value={month}>
                      {month.toString().padStart(2, '0')} - {new Date(0, month - 1).toLocaleString('uk-UA', { month: 'long' })}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Рік закінчення *
                </label>
                <select
                  value={formData.expiry_year}
                  onChange={(e) => setFormData({ ...formData, expiry_year: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                >
                  {years.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Тип картки *
                </label>
                <select
                  value={formData.card_type}
                  onChange={(e) => setFormData({ ...formData, card_type: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                >
                  {cardTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Банк *
                </label>
                <select
                  value={formData.bank_name}
                  onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                >
                  <option value="">Оберіть банк</option>
                  {ukrainianBanks.map(bank => (
                    <option key={bank} value={bank}>{bank}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2 flex items-center">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_primary}
                    onChange={(e) => setFormData({ ...formData, is_primary: e.target.checked })}
                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-700">Основна картка для платежів</span>
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors duration-200"
              >
                Скасувати
              </button>
              <button
                onClick={savePaymentMethod}
                className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200"
              >
                <Save className="w-4 h-4" />
                <span>{editingMethod ? 'Оновити' : 'Додати'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {paymentMethods.length === 0 ? (
          <div className="text-center py-8">
            <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Немає доданих платіжних засобів</p>
            {canAddPaymentMethod && (
              <button
                onClick={() => setShowAddForm(true)}
                className="mt-3 text-green-600 hover:text-green-700 font-medium"
              >
                Додати першу картку
              </button>
            )}
          </div>
        ) : (
          paymentMethods.map((method, index) => {
            const cardInfo = getCardTypeInfo(method.card_type);
            return (
              <motion.div
                key={method.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                  method.is_primary 
                    ? 'border-green-300 bg-green-50' 
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 bg-gradient-to-r ${cardInfo.color} rounded-lg flex items-center justify-center`}>
                      <span className="text-lg">{cardInfo.icon}</span>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold text-gray-900">
                          {cardInfo.label}
                        </h4>
                        {method.is_primary && (
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <p className="text-sm text-gray-600 font-mono">
                          {showCardNumber === method.id ? formatCardNumber(method.card_number) : method.card_number}
                        </p>
                        <button
                          onClick={() => setShowCardNumber(showCardNumber === method.id ? null : method.id)}
                          className="p-1 hover:bg-gray-200 rounded transition-colors duration-200"
                        >
                          {showCardNumber === method.id ? 
                            <EyeOff className="w-3 h-3 text-gray-500" /> : 
                            <Eye className="w-3 h-3 text-gray-500" />
                          }
                        </button>
                      </div>
                      <p className="text-xs text-gray-500">
                        {method.card_holder_name} • {method.expiry_month.toString().padStart(2, '0')}/{method.expiry_year}
                        {method.bank_name && ` • ${method.bank_name}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {!method.is_primary && (
                      <button
                        onClick={() => setPrimaryMethod(method.id)}
                        className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors duration-200"
                        title="Зробити основною"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => startEdit(method)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                      title="Редагувати"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeletePaymentMethod(method.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                      title="Видалити"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default PaymentMethodManager;