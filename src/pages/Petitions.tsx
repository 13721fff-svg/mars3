import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Plus, 
  ThumbsUp, 
  Calendar, 
  User, 
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useActivePetitions } from '../hooks/useSupabaseData';
import { voteOnPetition } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import CreatePetitionForm from '../components/Petitions/CreatePetitionForm';
import { notificationService } from '../services/notificationService';

const Petitions: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'active' | 'my' | 'create'>('active');
  const { data: petitions, loading, refetch } = useActivePetitions();
  const [votingLoading, setVotingLoading] = useState<string | null>(null);

  const handleVote = async (petitionId: string) => {
    if (!user) return;
    
    setVotingLoading(petitionId);
    try {
      const { error } = await voteOnPetition(petitionId);
      if (error) throw error;
      
      notificationService.sendToast('Ваш голос зараховано!', 'success');
      refetch();
    } catch (error: any) {
      if (error.message.includes('duplicate')) {
        notificationService.sendToast('Ви вже голосували за цю петицію', 'error');
      } else {
        notificationService.sendToast('Помилка голосування', 'error');
      }
    } finally {
      setVotingLoading(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-blue-600 bg-blue-100';
      case 'completed': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return Clock;
      case 'completed': return CheckCircle;
      case 'rejected': return XCircle;
      default: return Clock;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Активна';
      case 'completed': return 'Виконана';
      case 'rejected': return 'Відхилена';
      default: return 'Невідомо';
    }
  };

  const getProgressPercentage = (votes: number, targetVotes: number) => {
    return Math.min((votes / targetVotes) * 100, 100);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Завантаження петицій...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t('petitionsTitle')}</h1>
          <p className="text-gray-600">Електронні петиції для покращення життя міста</p>
        </motion.div>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('active')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors duration-200 ${
                activeTab === 'active'
                  ? 'text-purple-600 bg-purple-50 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-purple-600'
              }`}
            >
              <TrendingUp className="w-5 h-5 inline-block mr-2" />
              Активні петиції
            </button>
            <button
              onClick={() => setActiveTab('my')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors duration-200 ${
                activeTab === 'my'
                  ? 'text-purple-600 bg-purple-50 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-purple-600'
              }`}
            >
              <User className="w-5 h-5 inline-block mr-2" />
              Мої петиції
            </button>
            <button
              onClick={() => setActiveTab('create')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors duration-200 ${
                activeTab === 'create'
                  ? 'text-purple-600 bg-purple-50 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-purple-600'
              }`}
            >
              <Plus className="w-5 h-5 inline-block mr-2" />
              {t('createPetition')}
            </button>
          </div>

          <div className="p-8">
            {activeTab === 'active' && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                {petitions.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">Немає активних петицій</p>
                  </div>
                ) : (
                  petitions.map((petition, index) => {
                  const StatusIcon = getStatusIcon(petition.status);
                  const progress = getProgressPercentage(petition.votes_count, petition.target_votes);
                  
                  return (
                    <motion.div
                      key={petition.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.01 }}
                      className="border border-gray-200 rounded-xl p-6 hover:border-purple-300 hover:shadow-lg transition-all duration-300"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">{petition.title}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(petition.status)}`}>
                              <StatusIcon className="w-3 h-3" />
                              <span>{getStatusText(petition.status)}</span>
                            </span>
                          </div>
                          <p className="text-gray-600 mb-3">{petition.description}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span className="flex items-center">
                              <User className="w-4 h-4 mr-1" />
                              {petition.user_profiles?.full_name || 'Анонім'}
                            </span>
                            <span className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              {petition.deadline}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">
                            {petition.votes_count.toLocaleString()} з {petition.target_votes.toLocaleString()} голосів
                          </span>
                          <span className="text-sm font-medium text-purple-600">
                            {progress.toFixed(1)}%
                          </span>
                        </div>
                        
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 1, delay: index * 0.2 }}
                            className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full"
                          />
                        </div>

                        {petition.status === 'active' && (
                          <motion.button
                            onClick={() => handleVote(petition.id)}
                            disabled={votingLoading === petition.id}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full bg-gradient-to-r from-purple-600 to-purple-700 text-white font-medium py-3 px-4 rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-70"
                          >
                            <ThumbsUp className="w-5 h-5" />
                            <span>{votingLoading === petition.id ? 'Голосування...' : t('vote')}</span>
                          </motion.button>
                        )}
                      </div>
                    </motion.div>
                  );
                })
                )}
              </motion.div>
            )}

            {activeTab === 'create' && (
              <CreatePetitionForm onSuccess={() => {
                setActiveTab('active');
                refetch();
                notificationService.sendToast('Петицію створено успішно!', 'success');
              }} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Petitions;