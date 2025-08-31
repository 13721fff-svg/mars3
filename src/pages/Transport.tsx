import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Bus, Car, CreditCard, QrCode, Clock, MapPin, Ticket, Star, Route, Search } from 'lucide-react';
import TicketPurchaseModal from '../components/Transport/TicketPurchaseModal';
import ParkingPaymentForm from '../components/Transport/ParkingPaymentForm';
import DiscountCardManager from '../components/Transport/DiscountCardManager';
import RouteSearch from '../components/Transport/RouteSearch';
import ParkingMap from '../components/Transport/ParkingMap';
import { supabase } from '../lib/supabase';
import { useUserTickets, useUserParkingPayments } from '../hooks/useSupabaseData';
import { createParkingPayment } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { notificationService } from '../services/notificationService';

const Transport: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'tickets' | 'routes' | 'parking' | 'parking-map' | 'cards'>('tickets');
  const [selectedTicketType, setSelectedTicketType] = useState<'bus' | 'trolleybus' | 'marshrutka'>('bus');
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [selectedParkingZone, setSelectedParkingZone] = useState<any>(null);
  const { data: userTickets, refetch: refetchTickets } = useUserTickets();
  const { data: parkingPayments, refetch: refetchParkingPayments } = useUserParkingPayments();
  const [loading, setLoading] = useState(false);

  const ticketPrices = {
    bus: 15,
    trolleybus: 5,
    marshrutka: 15,
  };

  const parkingZones = [
    { id: 'center', name: 'Центр міста', rate: 20 },
    { id: 'residential', name: 'Житловий район', rate: 10 },
    { id: 'business', name: 'Бізнес-район', rate: 15 },
  ];

  const [parkingForm, setParkingForm] = useState({
    zone: 'center',
    licensePlate: '',
    duration: 2,
  });

  const handleBuyTicket = async () => {
    setShowQRModal(true);
  };

  const handleParkingPayment = async () => {
    if (!user || !parkingForm.licensePlate.trim()) {
      notificationService.sendToast('Будь ласка, введіть номер автомобіля', 'error');
      return;
    }

    setLoading(true);
    try {
      const selectedZone = parkingZones.find(z => z.id === parkingForm.zone);
      const amount = selectedZone!.rate * parkingForm.duration;
      const expiresAt = new Date(Date.now() + parkingForm.duration * 3600000).toISOString();

      const { data, error } = await createParkingPayment({
        zone: parkingForm.zone,
        license_plate: parkingForm.licensePlate.toUpperCase(),
        duration_hours: parkingForm.duration,
        amount,
        expires_at: expiresAt,
      });

      if (error) throw error;

      await supabase.from('payment_transactions').insert({
        user_id: user.id,
        type: 'parking',
        reference_id: data.id,
        amount,
        status: 'completed',
        description: `Паркування в зоні ${selectedZone!.name}`,
      });

      notificationService.sendToast('Паркування успішно оплачено!', 'success');
      refetchParkingPayments();
      setParkingForm({ zone: 'center', licensePlate: '', duration: 2 });
    } catch (error: any) {
      console.error('Error creating parking payment:', error);
      notificationService.sendToast('Помилка оплати паркування', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();
    
    if (diff <= 0) return 'Закінчився';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours} год ${minutes} хв`;
    }
    return `${minutes} хв`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t('transportTitle')}</h1>
          <p className="text-gray-600">QR-квитки та система оплати паркування</p>
        </motion.div>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('tickets')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors duration-200 ${
                activeTab === 'tickets'
                  ? 'text-green-600 bg-green-50 border-b-2 border-green-600'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              <Bus className="w-5 h-5 inline-block mr-2" />
              {t('buyTicket')}
            </button>
            <button
              onClick={() => setActiveTab('routes')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors duration-200 ${
                activeTab === 'routes'
                  ? 'text-green-600 bg-green-50 border-b-2 border-green-600'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              <Route className="w-5 h-5 inline-block mr-2" />
              Маршрути
            </button>
            <button
              onClick={() => setActiveTab('parking')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors duration-200 ${
                activeTab === 'parking'
                  ? 'text-green-600 bg-green-50 border-b-2 border-green-600'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              <Car className="w-5 h-5 inline-block mr-2" />
              {t('parking')}
            </button>
            <button
              onClick={() => setActiveTab('parking-map')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors duration-200 ${
                activeTab === 'parking-map'
                  ? 'text-green-600 bg-green-50 border-b-2 border-green-600'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              <MapPin className="w-5 h-5 inline-block mr-2" />
              Карта паркування
            </button>
            <button
              onClick={() => setActiveTab('cards')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors duration-200 ${
                activeTab === 'cards'
                  ? 'text-green-600 bg-green-50 border-b-2 border-green-600'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              <Star className="w-5 h-5 inline-block mr-2" />
              Пільгові картки
            </button>
          </div>

          <div className="p-8">
            {activeTab === 'tickets' && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Оберіть тип транспорту</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(ticketPrices).map(([type, price]) => (
                    <motion.button
                      key={type}
                      onClick={() => setSelectedTicketType(type as any)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                        selectedTicketType === type
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 hover:border-green-300'
                      }`}
                    >
                      <Bus className="w-8 h-8 mx-auto mb-3 text-green-600" />
                      <h4 className="font-semibold text-gray-900">
                        {type === 'bus' ? 'Автобус' : type === 'trolleybus' ? 'Тролейбус' : 'Маршрутне таксі'}
                      </h4>
                      <p className="text-2xl font-bold text-green-600 mt-2">{price} грн</p>
                    </motion.button>
                  ))}
                </div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <button
                    onClick={() => setShowTicketModal(true)}
                    className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold py-4 px-6 rounded-xl hover:from-green-700 hover:to-green-800 transition-all duration-200 flex items-center justify-center space-x-3"
                  >
                    <QrCode className="w-6 h-6" />
                    <span>Купити QR-квиток - {ticketPrices[selectedTicketType]} грн</span>
                  </button>
                </motion.div>
              </motion.div>
            )}

            {activeTab === 'routes' && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <RouteSearch />
              </motion.div>
            )}

            {activeTab === 'parking' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <ParkingPaymentForm 
                  onSuccess={refetchParkingPayments}
                  selectedZone={selectedParkingZone}
                />
              </motion.div>
            )}

            {activeTab === 'parking-map' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <ParkingMap onZoneSelect={(zone) => {
                  setSelectedParkingZone(zone);
                  setActiveTab('parking');
                }} />
              </motion.div>
            )}

            {activeTab === 'cards' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <DiscountCardManager />
              </motion.div>
            )}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 bg-white rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <MapPin className="w-5 h-5 mr-2 text-green-600" />
            Мої активні сесії
          </h3>
          
          <div className="space-y-3">
            {userTickets.map((ticket) => (
              <div key={ticket.id} className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">
                    {t(`ticketTypes.${ticket.type}`)} - {ticket.price} грн
                  </p>
                  <p className="text-sm text-gray-600">
                    Дійсний до {new Date(ticket.expires_at).toLocaleString('uk-UA')}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                    {getTimeRemaining(ticket.expires_at)}
                  </span>
                  <QrCode className="w-8 h-8 text-green-600" />
                </div>
              </div>
            ))}

            {parkingPayments.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">
                    Паркування - {parkingZones.find(z => z.id === payment.zone)?.name}
                  </p>
                  <p className="text-sm text-gray-600">
                    {payment.license_plate} • До {new Date(payment.expires_at).toLocaleString('uk-UA')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-blue-600">{payment.license_plate}</p>
                  <p className="text-xs text-blue-600">{getTimeRemaining(payment.expires_at)}</p>
                </div>
              </div>
            ))}

            {userTickets.length === 0 && parkingPayments.length === 0 && (
              <div className="text-center py-8">
                <Ticket className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Немає активних квитків або паркування</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <TicketPurchaseModal
        isOpen={showTicketModal}
        onClose={() => {
          setShowTicketModal(false);
          refetchTickets();
        }}
        ticketType={selectedTicketType}
        price={ticketPrices[selectedTicketType]}
        onSuccess={refetchTickets}
      />
    </div>
  );
};

export default Transport;