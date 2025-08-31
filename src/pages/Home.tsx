import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Bus, CreditCard, Map, FileText, Shield, Car } from 'lucide-react';
import ModuleCard from '../components/Home/ModuleCard';
import { useAppAssets } from '../hooks/useSupabaseData';

const Home: React.FC = () => {
  const { t } = useTranslation();
  const { data: cityAssets } = useAppAssets('city', 'logo');

  const cityLogo = cityAssets.find(asset => asset.name === 'bila-tserkva-logo')?.file_url || 
    'https://images.pexels.com/photos/1462935/pexels-photo-1462935.jpeg?auto=compress&cs=tinysrgb&w=120&h=120';

  const modules = [
    {
      title: t('transport'),
      description: 'QR-квитки, оплата паркування, розклад транспорту',
      icon: Bus,
      path: '/transport',
      color: 'from-green-500 to-green-600',
    },
    {
      title: t('utilities'),
      description: 'Сплата комунальних послуг, показники лічильників',
      icon: CreditCard,
      path: '/utilities',
      color: 'from-orange-500 to-orange-600',
    },
    {
      title: t('map'),
      description: 'Укриття, ЦНАПи, лікарні та інші важливі локації',
      icon: Map,
      path: '/map',
      color: 'from-red-500 to-red-600',
    },
    {
      title: t('petitions'),
      description: 'Електронні петиції, голосування, громадські ініціативи',
      icon: FileText,
      path: '/petitions',
      color: 'from-purple-500 to-purple-600',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center mb-6">
            <img 
              src={cityLogo}
              alt="Логотип Білої Церкви"
              className="w-20 h-20 rounded-full mr-4 shadow-lg"
            />
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">БЦ</h1>
              <p className="text-lg text-blue-600 font-semibold">Біла Церква</p>
            </div>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Вітаємо в єдиному цифровому міському помічнику
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-8 text-center">
            {t('selectModule')}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {modules.map((module, index) => (
              <ModuleCard
                key={module.path}
                title={module.title}
                description={module.description}
                icon={module.icon}
                path={module.path}
                color={module.color}
                delay={index * 0.1}
              />
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="bg-white rounded-2xl shadow-lg p-8 text-center"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Shield className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Безпека</h3>
              <p className="text-gray-600 text-sm">Захищені дані та надійна аутентифікація</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Car className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Мобільність</h3>
              <p className="text-gray-600 text-sm">Зручне керування транспортом та паркуванням</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Участь</h3>
              <p className="text-gray-600 text-sm">Активна участь у житті міста через петиції</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Home;