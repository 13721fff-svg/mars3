import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Building2, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import PhoneInput from './PhoneInput';
import { countries } from './CountrySelector';

const AuthForm: React.FC = () => {
  const { t } = useTranslation();
  const { signIn, signUp } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    phone: '+380',
    fullName: '',
  });

  const validatePhone = (phone: string) => {
    // Дозволяємо номер з принаймні 1 цифрою після коду країни
    const country = countries.find(c => phone.startsWith(c.dialCode));
    if (!country) return false;
    
    const phoneWithoutCode = phone.replace(country.dialCode, '');
    return phoneWithoutCode.length >= 1;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.phone || formData.phone.length < 4) {
      alert('Будь ласка, введіть номер телефону');
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const { data, error } = await signIn(formData.phone);
        if (error) {
          throw error;
        }
        if (data.user) {
          // Успішний вхід або автоматична реєстрація
          console.log('User logged in successfully');
        }
      } else {
        const { data, error } = await signUp(formData.phone, formData.fullName);
        if (error) {
          if (error.message.includes('already registered')) {
            // Якщо користувач вже існує, просто входимо
            const { error: signInError } = await signIn(formData.phone);
            if (signInError) throw signInError;
          } else {
            throw error;
          }
        }
        if (data.user) {
          console.log('User registered successfully');
        }
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      alert('Помилка входу в систему. Спробуйте ще раз.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <img 
                src="https://images.pexels.com/photos/1462935/pexels-photo-1462935.jpeg?auto=compress&cs=tinysrgb&w=64&h=64"
                alt="Логотип Білої Церкви"
                className="w-8 h-8 rounded-lg"
              />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {isLogin ? t('welcomeBack') : t('welcome')}
            </h1>
            <p className="text-gray-600">Біла Церква - цифрова платформа</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <PhoneInput
              value={formData.phone}
              onChange={(phone) => setFormData({ ...formData, phone })}
              required
            />

            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-1" />
                  {t('fullName')} (опціонально)
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Ваше повне ім'я"
                  />
                </div>
              </div>
            )}

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-3 px-4 rounded-lg hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 transition-all duration-200 disabled:opacity-70"
            >
              {loading ? t('loading') : (isLogin ? t('login') : t('register'))}
            </motion.button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200"
            >
              {isLogin 
                ? 'Немає акаунту? Зареєструйтеся' 
                : 'Маєте акаунт? Увійдіть'
              }
            </button>
          </div>

          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <span className="text-xl">🇺🇦</span>
              <p className="text-blue-700 text-xs">
                Підтримуються номери телефонів з усіх європейських країн. Підтвердження не потрібне.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthForm;