import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Phone, Globe, Camera, Save, AtSign, Calendar } from 'lucide-react';
import { useUserProfile } from '../../hooks/useSupabaseData';
import { useAuth } from '../../contexts/AuthContext';
import FileUpload from '../Storage/FileUpload';
import { notificationService } from '../../services/notificationService';
import { updateUserProfile } from '../../lib/supabase';

const ProfileManager: React.FC = () => {
  const { user } = useAuth();
  const { profile, loading, refetch } = useUserProfile();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    nickname: '',
    phone: '',
    date_of_birth: '',
    language: 'ua',
  });

  React.useEffect(() => {
    if (profile) {
      setFormData({
        first_name: profile.first_name || '',
        last_name: profile.last_name || '',
        nickname: profile.nickname || '',
        phone: profile.phone || '',
        date_of_birth: profile.date_of_birth || '',
        language: profile.language || 'ua',
      });
    }
  }, [profile]);

  const handleSave = async () => {
    if (!user) {
      notificationService.sendToast('Користувач не авторизований', 'error');
      return;
    }

    try {
      const { error } = await updateUserProfile(formData);
      if (error) throw error;
      
      setEditing(false);
      refetch();
      notificationService.sendToast('Профіль оновлено', 'success');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      if (error.message.includes('nickname')) {
        notificationService.sendToast('Цей нікнейм вже зайнятий', 'error');
      } else {
        notificationService.sendToast('Помилка оновлення профілю', 'error');
      }
    }
  };

  const handleAvatarUpload = async (url: string) => {
    try {
      const { error } = await updateUserProfile({ avatar_url: url });
      if (error) throw error;
      
      refetch();
      notificationService.sendToast('Фото профілю оновлено', 'success');
    } catch (error: any) {
      console.error('Error updating avatar:', error);
      notificationService.sendToast('Помилка завантаження фото', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const displayName = profile?.first_name && profile?.last_name 
    ? `${profile.first_name} ${profile.last_name}`
    : profile?.nickname || profile?.phone || 'Користувач';

  const calculateAge = (birthDate: string) => {
    if (!birthDate) return null;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Особисті дані</h2>
        <button
          onClick={() => setEditing(!editing)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
        >
          {editing ? 'Скасувати' : 'Редагувати'}
        </button>
      </div>

      <div className="flex items-start space-x-6">
        <div className="flex-shrink-0">
          <div className="relative">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-12 h-12 text-gray-400" />
              )}
            </div>
            {editing && (
              <FileUpload
                bucket="avatars"
                userId={user?.id}
                onUpload={handleAvatarUpload}
                accept="image/*"
                maxSize={2}
                className="absolute -bottom-2 -right-2"
              >
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-blue-700 transition-colors duration-200">
                  <Camera className="w-4 h-4 text-white" />
                </div>
              </FileUpload>
            )}
          </div>
          <div className="text-center mt-3">
            <p className="font-medium text-gray-900">{displayName}</p>
            {profile?.nickname && (
              <p className="text-sm text-gray-500">@{profile.nickname}</p>
            )}
            {profile?.date_of_birth && (
              <p className="text-xs text-gray-400 mt-1">
                {calculateAge(profile.date_of_birth)} років
              </p>
            )}
          </div>
        </div>

        <div className="flex-1 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-1" />
                Ім'я
              </label>
              <input
                type="text"
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                disabled={!editing}
                className={`w-full px-3 py-2 border border-gray-300 rounded-lg transition-all duration-200 ${
                  editing ? 'bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent' : 'bg-gray-50 text-gray-500'
                }`}
                placeholder="Ваше ім'я"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-1" />
                Прізвище
              </label>
              <input
                type="text"
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                disabled={!editing}
                className={`w-full px-3 py-2 border border-gray-300 rounded-lg transition-all duration-200 ${
                  editing ? 'bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent' : 'bg-gray-50 text-gray-500'
                }`}
                placeholder="Ваше прізвище"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <AtSign className="w-4 h-4 inline mr-1" />
              Нікнейм
            </label>
            <input
              type="text"
              value={formData.nickname}
              onChange={(e) => setFormData({ ...formData, nickname: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })}
              disabled={!editing}
              className={`w-full px-3 py-2 border border-gray-300 rounded-lg transition-all duration-200 ${
                editing ? 'bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent' : 'bg-gray-50 text-gray-500'
              }`}
              placeholder="your_nickname"
            />
            <p className="text-xs text-gray-500 mt-1">
              Тільки латинські літери, цифри та підкреслення
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-1" />
              Дата народження
            </label>
            <input
              type="date"
              value={formData.date_of_birth}
              onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
              disabled={!editing}
              max={new Date().toISOString().split('T')[0]}
              className={`w-full px-3 py-2 border border-gray-300 rounded-lg transition-all duration-200 ${
                editing ? 'bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent' : 'bg-gray-50 text-gray-500'
              }`}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="w-4 h-4 inline mr-1" />
              Номер телефону
            </label>
            <input
              type="tel"
              value={profile?.phone || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Номер телефону не можна змінити
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Globe className="w-4 h-4 inline mr-1" />
              Мова інтерфейсу
            </label>
            <select
              value={formData.language}
              onChange={(e) => setFormData({ ...formData, language: e.target.value })}
              disabled={!editing}
              className={`w-full px-3 py-2 border border-gray-300 rounded-lg transition-all duration-200 ${
                editing ? 'bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent' : 'bg-gray-50 text-gray-500'
              }`}
            >
              <option value="ua">🇺🇦 Українська</option>
              <option value="en">🇬🇧 English</option>
            </select>
          </div>

          {editing && (
            <button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSave}
              className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200"
            >
              <Save className="w-4 h-4" />
              <span>Зберегти зміни</span>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProfileManager;