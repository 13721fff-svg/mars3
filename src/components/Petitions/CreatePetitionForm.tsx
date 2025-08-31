import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Image, Calendar, Target } from 'lucide-react';
import { createPetition } from '../../lib/supabase';
import { StorageService } from '../../services/storageService';
import FileUpload from '../Storage/FileUpload';
import { useAuth } from '../../contexts/AuthContext';

interface CreatePetitionFormProps {
  onSuccess: () => void;
}

const CreatePetitionForm: React.FC<CreatePetitionFormProps> = ({ onSuccess }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    deadline: '',
    target_votes: 1000,
  });

  const categories = [
    { value: 'infrastructure', label: 'Інфраструктура' },
    { value: 'transport', label: 'Транспорт' },
    { value: 'safety', label: 'Безпека' },
    { value: 'environment', label: 'Екологія' },
    { value: 'social', label: 'Соціальні питання' },
    { value: 'utilities', label: 'Комунальні послуги' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await createPetition({
        ...formData,
        image_url: imageUrl,
      });

      if (error) throw error;

      // Reset form
      setFormData({
        title: '',
        description: '',
        category: '',
        deadline: '',
        target_votes: 1000,
      });
      setImageUrl('');
      
      onSuccess();
    } catch (error: any) {
      alert('Помилка створення петиції: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const minDate = new Date().toISOString().split('T')[0];
  const maxDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <h3 className="text-xl font-semibold text-gray-900 mb-6">Створити нову петицію</h3>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Назва петиції *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Коротка та зрозуміла назва..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Категорія *
          </label>
          <select 
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            required
          >
            <option value="">Оберіть категорію</option>
            {categories.map(cat => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Опис петиції *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={6}
            placeholder="Детальний опис проблеми та пропонованого рішення..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-1" />
              Дедлайн *
            </label>
            <input
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              min={minDate}
              max={maxDate}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Target className="w-4 h-4 inline mr-1" />
              Ціль (кількість голосів) *
            </label>
            <input
              type="number"
              value={formData.target_votes}
              onChange={(e) => setFormData({ ...formData, target_votes: parseInt(e.target.value) || 1000 })}
              min="100"
              max="10000"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Image className="w-4 h-4 inline mr-1" />
            Зображення (опціонально)
          </label>
          {imageUrl ? (
            <div className="relative">
              <img
                src={imageUrl}
                alt="Petition"
                className="w-full h-48 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={() => setImageUrl('')}
                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors duration-200"
              >
                <Plus className="w-4 h-4 rotate-45" />
              </button>
            </div>
          ) : (
            <FileUpload
              bucket="petition-images"
              onUpload={setImageUrl}
              accept="image/*"
              maxSize={5}
            />
          )}
        </div>
        
        <motion.button
          type="submit"
          disabled={loading}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold py-4 px-6 rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-200 flex items-center justify-center space-x-3 disabled:opacity-70"
        >
          <Plus className="w-6 h-6" />
          <span>{loading ? 'Створення...' : 'Створити петицію'}</span>
        </motion.button>
      </form>
    </motion.div>
  );
};

export default CreatePetitionForm;