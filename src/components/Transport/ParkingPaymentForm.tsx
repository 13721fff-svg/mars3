import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Car, Clock, MapPin, CreditCard, Star, ChevronDown, Check } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useUserVehicles, useUserPaymentMethods } from '../../hooks/useSupabaseData';
import { createParkingPayment, supabase } from '../../lib/supabase';
import { notificationService } from '../../services/notificationService';

interface ParkingPaymentFormProps {
  onSuccess: () => void;
  selectedZone?: any;
}

const ParkingPaymentForm: React.FC<ParkingPaymentFormProps> = ({ onSuccess, selectedZone }) => {
  const { user } = useAuth();
  const { data: vehicles } = useUserVehicles();
  const { data: paymentMethods } = useUserPaymentMethods();
  const [loading, setLoading] = useState(false);
  const [showVehiclePicker, setShowVehiclePicker] = useState(false);
  const [showPaymentPicker, setShowPaymentPicker] = useState(false);
  const [parkingZones, setParkingZones] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    vehicleId: '',
    zoneId: '',
    duration: 2,
    paymentMethodId: '',
  });

  useEffect(() => {
    fetchParkingZones();
  }, []);

  useEffect(() => {
    // Встановлюємо обрану зону, якщо передана
    if (selectedZone) {
      setFormData(prev => ({ ...prev, zoneId: selectedZone.id }));
    }
    
    // Встановлюємо основний автомобіль та платіжний засіб за замовчуванням
    if (vehicles.length > 0) {
      const primaryVehicle = vehicles.find(v => v.is_primary) || vehicles[0];
      setFormData(prev => ({ ...prev, vehicleId: primaryVehicle.id }));
    }
    
    if (paymentMethods.length > 0) {
      const primaryMethod = paymentMethods.find(m => m.is_primary) || paymentMethods[0];
      setFormData(prev => ({ ...prev, paymentMethodId: primaryMethod.id }));
    }
  }, [vehicles, paymentMethods, selectedZone]);

  const fetchParkingZones = async () => {
    try {
      const { data, error } = await supabase
        .from('map_locations')
        .select('*')
        .eq('type', 'parking')
        .eq('status', 'active')
        .order('name');

      if (error) throw error;
      
      // Перетворюємо дані з map_locations в формат parking zones
      const zones = (data || []).map(location => ({
        id: location.id,
        name: location.name,
        zone_code: `P${Math.random().toString(36).substr(2, 3).toUpperCase()}`,
        address: location.address,
        latitude: parseFloat(location.latitude),
        longitude: parseFloat(location.longitude),
        total_spaces: location.capacity || 50,
        available_spaces: Math.floor((location.capacity || 50) * 0.7),
        is_paid: Math.random() > 0.4,
        hourly_rate: Math.random() > 0.4 ? Math.floor(Math.random() * 15) + 5 : 0,
        max_duration_hours: 8,
        working_hours: location.working_hours || '24/7',
        payment_methods: ['card', 'app', 'cash'],
        features: ['lighting', 'security'],
        zone_type: 'lot',
        description: location.description,
        phone: location.phone
      }));
      
      setParkingZones(zones);
    } catch (error) {
      console.error('Error fetching parking zones:', error);
    }
  };

  const selectedVehicle = vehicles.find(v => v.id === formData.vehicleId);
  const selectedPaymentMethod = paymentMethods.find(m => m.id === formData.paymentMethodId);
  const selectedParkingZone = parkingZones.find(z => z.id === formData.zoneId);
  const totalAmount = selectedParkingZone?.is_paid 
    ? (selectedParkingZone.hourly_rate || 0) * formData.duration 
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedVehicle) {
      notificationService.sendToast('Оберіть автомобіль', 'error');
      return;
    }
    
    if (!selectedPaymentMethod) {
      notificationService.sendToast('Оберіть спосіб оплати', 'error');
      return;
    }

    setLoading(true);
    try {
      const expiresAt = new Date(Date.now() + formData.duration * 3600000).toISOString();

      const { data, error } = await createParkingPayment({
        zone: selectedParkingZone?.zone_code || formData.zoneId,
        license_plate: selectedVehicle.license_plate,
        duration_hours: formData.duration,
        amount: totalAmount,
        expires_at: expiresAt,
        vehicle_id: formData.vehicleId,
      });

      if (error) throw error;

      // Створюємо транзакцію оплати
      await supabase.from('payment_transactions').insert({
        user_id: user!.id,
        type: 'parking',
        reference_id: data.id,
        amount: totalAmount,
        status: 'completed',
        payment_method: formData.paymentMethodId,
        description: `Паркування ${selectedVehicle.license_plate} в зоні ${selectedParkingZone?.name}`,
      });

      // Відправляємо сповіщення
      await supabase.from('notifications').insert({
        user_id: user!.id,
        title: 'Паркування оплачено',
        message: `Оплата за ${selectedVehicle.license_plate} в зоні ${selectedParkingZone?.name} активна до ${new Date(expiresAt).toLocaleString('uk-UA')}`,
        type: 'success',
        module: 'transport',
      });

      notificationService.sendToast('Паркування успішно оплачено!', 'success');
      onSuccess();
    } catch (error: any) {
      console.error('Error creating parking payment:', error);
      notificationService.sendToast('Помилка оплати паркування', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (vehicles.length === 0) {
    return (
      <div className="text-center py-8">
        <Car className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500 mb-3">Додайте автомобіль у профілі для оплати паркування</p>
        <button
          onClick={() => window.location.href = '/profile'}
          className="text-blue-600 hover:text-blue-700 font-medium"
        >
          Перейти до профілю
        </button>
      </div>
    );
  }

  if (paymentMethods.length === 0) {
    return (
      <div className="text-center py-8">
        <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500 mb-3">Додайте платіжний засіб у профілі для оплати</p>
        <button
          onClick={() => window.location.href = '/profile'}
          className="text-blue-600 hover:text-blue-700 font-medium"
        >
          Перейти до профілю
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Вибір автомобіля */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Автомобіль *
        </label>
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowVehiclePicker(!showVehiclePicker)}
            className="w-full flex items-center justify-between px-4 py-3 border border-gray-300 rounded-lg bg-white hover:border-green-400 focus:ring-2 focus:ring-green-500/20 transition-all duration-200"
          >
            {selectedVehicle ? (
              <div className="flex items-center space-x-3">
                <Car className="w-5 h-5 text-green-600" />
                <div className="text-left">
                  <div className="font-medium text-gray-900">
                    {selectedVehicle.brand} {selectedVehicle.model}
                  </div>
                  <div className="text-sm text-gray-600 font-mono">
                    {selectedVehicle.license_plate}
                  </div>
                </div>
              </div>
            ) : (
              <span className="text-gray-500">Оберіть автомобіль</span>
            )}
            <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${showVehiclePicker ? 'rotate-180' : ''}`} />
          </button>

          {showVehiclePicker && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowVehiclePicker(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-xl z-20"
              >
                {vehicles.map((vehicle) => (
                  <button
                    key={vehicle.id}
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, vehicleId: vehicle.id });
                      setShowVehiclePicker(false);
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-green-50 transition-colors duration-200 text-left"
                  >
                    <div className="flex items-center space-x-3">
                      <Car className="w-4 h-4 text-gray-600" />
                      <div>
                        <div className="font-medium text-gray-900">
                          {vehicle.brand} {vehicle.model}
                        </div>
                        <div className="text-sm text-gray-600 font-mono">
                          {vehicle.license_plate}
                        </div>
                      </div>
                    </div>
                    {formData.vehicleId === vehicle.id && (
                      <Check className="w-4 h-4 text-green-600" />
                    )}
                  </button>
                ))}
              </motion.div>
            </>
          )}
        </div>
      </div>

      {/* Зона паркування */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Зона паркування *
        </label>
        <select 
          value={formData.zoneId}
          onChange={(e) => setFormData({ ...formData, zoneId: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          required
        >
          <option value="">Оберіть зону паркування</option>
          {parkingZones.map(zone => (
            <option key={zone.id} value={zone.id}>
              {zone.name} - {zone.is_paid ? `${zone.hourly_rate} грн/год` : 'Безкоштовно'}
            </option>
          ))}
        </select>
        {selectedZone && (
          <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-700 text-sm">
              📍 Обрана зона: {selectedZone.name} ({selectedZone.address})
            </p>
          </div>
        )}
      </div>

      {/* Тривалість */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Тривалість (години) *
        </label>
        <input
          type="number"
          min="1"
          max="24"
          value={formData.duration}
          onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 1 })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          required
        />
      </div>

      {/* Спосіб оплати */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Спосіб оплати *
        </label>
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowPaymentPicker(!showPaymentPicker)}
            className="w-full flex items-center justify-between px-4 py-3 border border-gray-300 rounded-lg bg-white hover:border-green-400 focus:ring-2 focus:ring-green-500/20 transition-all duration-200"
          >
            {selectedPaymentMethod ? (
              <div className="flex items-center space-x-3">
                <CreditCard className="w-5 h-5 text-green-600" />
                <div className="text-left">
                  <div className="font-medium text-gray-900">
                    {selectedPaymentMethod.card_type.toUpperCase()} •••• {selectedPaymentMethod.card_number.slice(-4)}
                  </div>
                  <div className="text-sm text-gray-600">
                    {selectedPaymentMethod.bank_name}
                  </div>
                </div>
              </div>
            ) : (
              <span className="text-gray-500">Оберіть спосіб оплати</span>
            )}
            <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${showPaymentPicker ? 'rotate-180' : ''}`} />
          </button>

          {showPaymentPicker && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowPaymentPicker(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-xl z-20"
              >
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, paymentMethodId: method.id });
                      setShowPaymentPicker(false);
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-green-50 transition-colors duration-200 text-left"
                  >
                    <div className="flex items-center space-x-3">
                      <CreditCard className="w-4 h-4 text-gray-600" />
                      <div>
                        <div className="font-medium text-gray-900">
                          {method.card_type.toUpperCase()} •••• {method.card_number.slice(-4)}
                        </div>
                        <div className="text-sm text-gray-600">
                          {method.card_holder_name} • {method.bank_name}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {method.is_primary && (
                        <Star className="w-3 h-3 text-yellow-500 fill-current" />
                      )}
                      {formData.paymentMethodId === method.id && (
                        <Check className="w-4 h-4 text-green-600" />
                      )}
                    </div>
                  </button>
                ))}
              </motion.div>
            </>
          )}
        </div>
      </div>

      {/* Деталі оплати */}
      <div className="bg-gray-50 rounded-xl p-6">
        <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
          <Clock className="w-5 h-5 mr-2 text-green-600" />
          Деталі оплати
        </h4>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Автомобіль:</span>
            <span className="font-medium font-mono">
              {selectedVehicle?.license_plate || 'Не обрано'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Зона:</span>
            <span className="font-medium">{selectedParkingZone?.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Тривалість:</span>
            <span className="font-medium">{formData.duration} години</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Тариф:</span>
            <span className="font-medium">
              {selectedParkingZone?.is_paid 
                ? `${selectedParkingZone.hourly_rate} грн/год` 
                : 'Безкоштовно'}
            </span>
          </div>
          <hr className="my-3" />
          <div className="flex justify-between text-lg font-bold">
            <span>Сума:</span>
            <span className="text-green-600">{totalAmount} грн</span>
          </div>
        </div>
      </div>

      <motion.button
        type="submit"
        disabled={loading || !selectedVehicle || !selectedParkingZone || 
                 (selectedParkingZone?.is_paid && !selectedPaymentMethod)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold py-4 px-6 rounded-xl hover:from-green-700 hover:to-green-800 transition-all duration-200 flex items-center justify-center space-x-3 disabled:opacity-70"
      >
        <CreditCard className="w-6 h-6" />
        <span>
          {loading ? 'Обробка...' : 
           totalAmount > 0 ? `Оплатити паркування - ${totalAmount} грн` : 
           'Зарезервувати місце (безкоштовно)'}
        </span>
      </motion.button>
    </form>
  );
};

export default ParkingPaymentForm;