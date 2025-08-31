import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Plus, X, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { addUserSocialStatus, removeUserSocialStatus } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useSocialStatuses, useUserSocialStatuses } from '../../hooks/useSupabaseData';
import { notificationService } from '../../services/notificationService';

const SocialStatusManager: React.FC = () => {
  const { user } = useAuth();
  const { data: availableStatuses } = useSocialStatuses();
  const { data: userStatuses, loading, refetch } = useUserSocialStatuses();
  const [showStatusPicker, setShowStatusPicker] = useState(false);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    if (!user) return;

    try {
      // Fetch available social statuses
      const { data: statuses, error: statusError } = await supabase
        .from('social_statuses')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (statusError) throw statusError;

      // Fetch user's current statuses
      const { data: userStatusData, error: userStatusError } = await supabase
        .from('user_social_statuses')
        .select(`
          *,
          social_statuses(*)
        `)
        .eq('user_id', user.id);

      if (userStatusError) throw userStatusError;

      setAvailableStatuses(statuses || []);
      setUserStatuses(userStatusData || []);
    } catch (error) {
      console.error('Error fetching social status data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addSocialStatus = async (statusId: string) => {
    if (!user) return;

    try {
      const { error } = await addUserSocialStatus(statusId);
      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          notificationService.sendToast('Цей статус вже додано', 'error');
          return;
        }
        throw error;
      }

      notificationService.sendToast('Соціальний статус додано', 'success');
      setShowStatusPicker(false);
      fetchData();
    } catch (error: any) {
      console.error('Error adding social status:', error);
      notificationService.sendToast('Помилка додавання статусу', 'error');
    }
  };

  const removeSocialStatus = async (userStatusId: string) => {
    if (!confirm('Ви впевнені, що хочете видалити цей соціальний статус?')) return;

    try {
      const { error } = await removeUserSocialStatus(userStatusId);
      if (error) throw error;

      notificationService.sendToast('Соціальний статус видалено', 'success');
      fetchData();
    } catch (error: any) {
      console.error('Error removing social status:', error);
      notificationService.sendToast('Помилка видалення статусу', 'error');
    }
  };

  const getStatusIcon = (iconName: string) => {
    // Mapping icon names to actual icons
    const iconMap: Record<string, string> = {
      'Users': '👥',
      'Shield': '🛡️',
      'Heart': '❤️',
      'Award': '🏆',
      'Baby': '👶',
      'GraduationCap': '🎓',
    };
    return iconMap[iconName] || '📋';
  };

  const getVerificationStatus = (status: UserSocialStatus) => {
    if (status.verified) {
      return { icon: CheckCircle, color: 'text-green-600', text: 'Верифіковано' };
    } else {
      return { icon: Clock, color: 'text-orange-600', text: 'Очікує верифікації' };
    }
  };

  // Filter available statuses to exclude already added ones
  const availableToAdd = availableStatuses.filter(status => 
    !userStatuses.some(userStatus => userStatus.status_id === status.id)
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Award className="w-5 h-5 mr-2 text-orange-600" />
          Соціальні статуси
        </h3>
        {availableToAdd.length > 0 && (
          <div className="relative">
            <button
              onClick={() => setShowStatusPicker(!showStatusPicker)}
              className="flex items-center space-x-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors duration-200"
            >
              <Plus className="w-4 h-4" />
              <span>Додати статус</span>
            </button>

            <AnimatePresence>
              {showStatusPicker && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full right-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-xl z-20 max-h-80 overflow-y-auto"
                >
                  <div className="p-2">
                    {availableToAdd.map((status) => (
                      <button
                        key={status.id}
                        onClick={() => addSocialStatus(status.id)}
                        className="w-full flex items-center space-x-3 px-3 py-3 hover:bg-orange-50 rounded-lg transition-colors duration-200 text-left"
                      >
                        <span className="text-lg">{getStatusIcon(status.icon || '')}</span>
                        <div>
                          <div className="font-medium text-gray-900">{status.name}</div>
                          {status.description && (
                            <div className="text-sm text-gray-600">{status.description}</div>
                          )}
                          {status.benefits && (
                            <div className="text-xs text-green-600 mt-1">{status.benefits}</div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {userStatuses.length === 0 ? (
          <div className="text-center py-8">
            <Award className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Немає доданих соціальних статусів</p>
            {availableToAdd.length > 0 && (
              <button
                onClick={() => setShowStatusPicker(true)}
                className="mt-3 text-orange-600 hover:text-orange-700 font-medium"
              >
                Додати перший статус
              </button>
            )}
          </div>
        ) : (
          userStatuses.map((userStatus, index) => {
            const status = userStatus.social_statuses;
            const verificationInfo = getVerificationStatus(userStatus);
            const VerificationIcon = verificationInfo.icon;
            
            if (!status) return null;

            return (
              <motion.div
                key={userStatus.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 rounded-xl border border-gray-200 bg-white hover:border-orange-300 transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 bg-gradient-to-r ${status.color} rounded-lg flex items-center justify-center`}>
                      <span className="text-lg">{getStatusIcon(status.icon || '')}</span>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold text-gray-900">{status.name}</h4>
                        <VerificationIcon className={`w-4 h-4 ${verificationInfo.color}`} />
                      </div>
                      {status.description && (
                        <p className="text-sm text-gray-600">{status.description}</p>
                      )}
                      {status.benefits && (
                        <p className="text-xs text-green-600 mt-1">💰 {status.benefits}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        Статус: {verificationInfo.text}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {!userStatus.verified && (
                      <div className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
                        Потребує документів
                      </div>
                    )}
                    <button
                      onClick={() => removeSocialStatus(userStatus.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                      title="Видалити статус"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {userStatuses.length > 0 && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-blue-600" />
            <p className="text-blue-700 text-sm">
              Для отримання пільг завантажте відповідні документи та дочекайтеся верифікації адміністратором.
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default SocialStatusManager;