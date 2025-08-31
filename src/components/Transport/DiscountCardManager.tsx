import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CreditCard, Plus, Star, Calendar, CheckCircle, Clock, 
  AlertTriangle, Upload, Camera, X, Save, Eye 
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useUserSocialStatuses } from '../../hooks/useSupabaseData';
import { supabase } from '../../lib/supabase';
import { notificationService } from '../../services/notificationService';
import FileUpload from '../Storage/FileUpload';

const DiscountCardManager: React.FC = () => {
  const { user } = useAuth();
  const { data: socialStatuses, refetch } = useUserSocialStatuses();
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardType: '',
    expiresAt: '',
    digitalCardUrl: '',
  });

  const cardTypes = [
    { 
      value: 'pension', 
      label: 'Пенсійна пільгова картка', 
      icon: '👴', 
      discount: 50,
      requiredDocument: 'pension_certificate'
    },
    { 
      value: 'student', 
      label: 'Студентська пільгова картка', 
      icon: '🎓', 
      discount: 50,
      requiredDocument: 'student_id'
    },
    { 
      value: 'disability', 
      label: 'Картка особи з інвалідністю', 
      icon: '♿', 
      discount: 100,
      requiredDocument: 'disability_certificate'
    },
    { 
      value: 'veteran', 
      label: 'Ветеранська картка', 
      icon: '🎖️', 
      discount: 100,
      requiredDocument: 'veteran_certificate'
    },
    { 
      value: 'ubd', 
      label: 'Картка УБД', 
      icon: '🛡️', 
      discount: 100,
      requiredDocument: 'ubd_certificate'
    },
    { 
      value: 'large_family', 
      label: 'Картка багатодітної сім\'ї', 
      icon: '👨‍👩‍👧‍👦', 
      discount: 30,
      requiredDocument: 'large_family_certificate'
    },
  ];

  const saveDiscountCard = async () => {
    if (!user || !formData.cardNumber || !formData.cardType || !formData.expiresAt) {
      notificationService.sendToast('Заповніть всі обов\'язкові поля', 'error');
      return;
    }

    try {
      const { error } = await supabase
        .from('user_discount_cards')
        .insert({
          user_id: user.id,
          card_number: formData.cardNumber,
          card_type: formData.cardType,
          expires_at: formData.expiresAt,
          digital_card_url: formData.digitalCardUrl,
        });

      if (error) throw error;

      notificationService.sendToast('Пільгову картку додано', 'success');
      resetForm();
      refetch();
    } catch (error: any) {
      console.error('Error saving discount card:', error);
      if (error.message.includes('duplicate')) {
        notificationService.sendToast('Картка з таким номером вже існує', 'error');
      } else {
        notificationService.sendToast('Помилка збереження картки', 'error');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      cardNumber: '',
      cardType: '',
      expiresAt: '',
      digitalCardUrl: '',
    });
    setShowAddForm(false);
  };

  const getCardTypeInfo = (type: string) => {
    return cardTypes.find(ct => ct.value === type) || cardTypes[0];
  };

  const isCardExpired = (expiresAt: string) => {
    return new Date() > new Date(expiresAt);
  };

  // Фільтруємо картки на основі наявних документів
  const availableCardTypes = cardTypes.filter(cardType => {
    return socialStatuses.some(status => 
      status.verified && 
      status.social_statuses?.name.includes(cardType.requiredDocument.replace('_', ' '))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Star className="w-5 h-5 mr-2 text-purple-600" />
          Пільгові картки на транспорт
        </h3>
        {availableCardTypes.length > 0 && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors duration-200"
          >
            <Plus className="w-4 h-4" />
            <span>Додати картку</span>
          </button>
        )}
      </div>

      {availableCardTypes.length === 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-blue-600" />
            <p className="text-blue-700 text-sm">
              Для отримання пільгових карток спочатку додайте та верифікуйте відповідні документи у розділі "Документи"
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
            <div className="flex items-center justify-between mb-6">
              <h4 className="font-semibold text-gray-900">Додати пільгову картку</h4>
              <button
                onClick={resetForm}
                className="p-2 hover:bg-gray-200 rounded-lg transition-colors duration-200"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Тип картки *
                </label>
                <select
                  value={formData.cardType}
                  onChange={(e) => setFormData({ ...formData, cardType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                >
                  <option value="">Оберіть тип картки</option>
                  {availableCardTypes.map(cardType => (
                    <option key={cardType.value} value={cardType.value}>
                      {cardType.icon} {cardType.label} (знижка {cardType.discount}%)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Номер картки *
                </label>
                <input
                  type="text"
                  value={formData.cardNumber}
                  onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Номер пільгової картки"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Дата закінчення дії *
                </label>
                <input
                  type="date"
                  value={formData.expiresAt}
                  onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Цифрова копія картки (опціонально)
                </label>
                {formData.digitalCardUrl ? (
                  <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="text-sm text-green-700">Картку завантажено</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => window.open(formData.digitalCardUrl, '_blank')}
                        className="p-1 text-green-600 hover:bg-green-100 rounded transition-colors duration-200"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setFormData({ ...formData, digitalCardUrl: '' })}
                        className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors duration-200"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <FileUpload
                    bucket="documents"
                    userId={user?.id}
                    onUpload={(url) => setFormData({ ...formData, digitalCardUrl: url })}
                    accept="image/*,.pdf"
                    maxSize={5}
                  />
                )}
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
                onClick={saveDiscountCard}
                className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors duration-200"
              >
                <Save className="w-4 h-4" />
                <span>Зберегти картку</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DiscountCardManager;