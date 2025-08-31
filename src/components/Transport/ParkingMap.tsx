import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, Car, Navigation, Phone, Clock, CreditCard, 
  Users, Shield, Eye, Filter, Search, Star 
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface ParkingZone {
  id: string;
  name: string;
  zone_code: string;
  address: string;
  latitude: number;
  longitude: number;
  total_spaces: number;
  available_spaces: number;
  is_paid: boolean;
  hourly_rate: number;
  max_duration_hours: number;
  working_hours: string;
  payment_methods: string[];
  features: string[];
  zone_type: string;
  description: string;
  phone: string;
}

interface ParkingMapProps {
  onZoneSelect: (zone: ParkingZone) => void;
}

const ParkingMap: React.FC<ParkingMapProps> = ({ onZoneSelect }) => {
  const [parkingZones, setParkingZones] = useState<ParkingZone[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedZone, setSelectedZone] = useState<ParkingZone | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);

  const zoneTypes = [
    { value: 'all', label: 'Всі типи', icon: '🅿️', color: 'gray' },
    { value: 'street', label: 'Вуличні', icon: '🛣️', color: 'blue' },
    { value: 'lot', label: 'Майданчики', icon: '🏢', color: 'green' },
    { value: 'garage', label: 'Гаражі', icon: '🏠', color: 'purple' },
    { value: 'underground', label: 'Підземні', icon: '🕳️', color: 'orange' },
  ];

  useEffect(() => {
    fetchParkingZones();
    getUserLocation();
  }, []);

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
    } finally {
      setLoading(false);
    }
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () => {
          setUserLocation({ lat: 49.7985, lng: 30.1127 });
        }
      );
    } else {
      setUserLocation({ lat: 49.7985, lng: 30.1127 });
    }
  };

  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const getZoneIcon = (zone: ParkingZone) => {
    const color = zone.is_paid ? '#EF4444' : '#10B981';
    const occupancy = zone.total_spaces > 0 ? (zone.available_spaces / zone.total_spaces) : 0;
    const fillColor = occupancy > 0.5 ? '#10B981' : occupancy > 0.2 ? '#F59E0B' : '#EF4444';
    
    return L.divIcon({
      html: `
        <div style="
          background-color: ${fillColor}; 
          width: 32px; 
          height: 32px; 
          border-radius: 8px; 
          border: 3px solid white; 
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: white;
          font-size: 12px;
        ">
          🅿️
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      className: '',
    });
  };

  const getOccupancyColor = (available: number, total: number) => {
    if (total === 0) return 'text-gray-500';
    const percentage = (available / total) * 100;
    if (percentage > 50) return 'text-green-600';
    if (percentage > 20) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getFeatureIcon = (feature: string) => {
    const icons: Record<string, string> = {
      'covered': '🏠',
      'security': '🛡️',
      'cctv': '📹',
      'lighting': '💡',
      'accessibility': '♿',
      'electric_charging': '⚡',
      'car_wash': '🚿',
      'valet': '👨‍💼',
    };
    return icons[feature] || '✨';
  };

  const getFeatureName = (feature: string) => {
    const names: Record<string, string> = {
      'covered': 'Критий',
      'security': 'Охорона',
      'cctv': 'Відеоспостереження',
      'lighting': 'Освітлення',
      'accessibility': 'Доступність',
      'electric_charging': 'Зарядка електрокарів',
      'car_wash': 'Автомийка',
      'valet': 'Valet паркування',
    };
    return names[feature] || feature;
  };

  const filteredZones = parkingZones.filter(zone => {
    const matchesSearch = zone.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         zone.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         zone.zone_code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || zone.zone_type === filterType;
    return matchesSearch && matchesType;
  });

  const sortedZones = userLocation 
    ? filteredZones.map(zone => ({
        ...zone,
        distance: calculateDistance(userLocation.lat, userLocation.lng, zone.latitude, zone.longitude)
      })).sort((a, b) => a.distance - b.distance)
    : filteredZones;

  if (loading) {
    return (
      <div className="h-96 bg-gray-100 rounded-xl flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-2"></div>
          <p className="text-gray-600">Завантаження карти паркування...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Фільтри та пошук */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Пошук паркувальних зон..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {zoneTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <p className="text-2xl font-bold text-green-600">
              {parkingZones.filter(z => !z.is_paid).length}
            </p>
            <p className="text-sm text-gray-600">Безкоштовні</p>
          </div>
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <p className="text-2xl font-bold text-blue-600">
              {parkingZones.filter(z => z.is_paid).length}
            </p>
            <p className="text-sm text-gray-600">Платні</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <p className="text-2xl font-bold text-purple-600">
              {parkingZones.reduce((sum, z) => sum + z.total_spaces, 0)}
            </p>
            <p className="text-sm text-gray-600">Всього місць</p>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <p className="text-2xl font-bold text-orange-600">
              {parkingZones.reduce((sum, z) => sum + z.available_spaces, 0)}
            </p>
            <p className="text-sm text-gray-600">Вільні</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Карта */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-lg overflow-hidden"
          >
            <div className="h-96">
              <MapContainer
                center={[49.7985, 30.1127]}
                zoom={14}
                style={{ height: '100%', width: '100%' }}
                className="z-0"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                
                {filteredZones.map((zone) => (
                  <Marker
                    key={zone.id}
                    position={[zone.latitude, zone.longitude]}
                    icon={getZoneIcon(zone)}
                    eventHandlers={{
                      click: () => setSelectedZone(zone),
                    }}
                  >
                    <Popup className="custom-popup">
                      <div className="p-3 min-w-[250px]">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-gray-900">{zone.name}</h4>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            zone.is_paid ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                          }`}>
                            {zone.is_paid ? `${zone.hourly_rate} грн/год` : 'Безкоштовно'}
                          </span>
                        </div>
                        
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center text-gray-600">
                            <MapPin className="w-4 h-4 mr-2" />
                            <span>{zone.address}</span>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Місця:</span>
                            <span className={`font-medium ${getOccupancyColor(zone.available_spaces, zone.total_spaces)}`}>
                              {zone.available_spaces}/{zone.total_spaces}
                            </span>
                          </div>
                          
                          <div className="flex items-center text-gray-600">
                            <Clock className="w-4 h-4 mr-2" />
                            <span>{zone.working_hours}</span>
                          </div>
                          
                          {zone.features.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {zone.features.slice(0, 4).map(feature => (
                                <span
                                  key={feature}
                                  className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded"
                                  title={getFeatureName(feature)}
                                >
                                  {getFeatureIcon(feature)}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex space-x-2 mt-4">
                          <button
                            onClick={() => onZoneSelect(zone)}
                            className="flex-1 bg-blue-600 text-white py-2 px-3 rounded text-sm hover:bg-blue-700 transition-colors duration-200"
                          >
                            Обрати зону
                          </button>
                          <button
                            onClick={() => {
                              const url = `https://www.google.com/maps/dir/?api=1&destination=${zone.latitude},${zone.longitude}`;
                              window.open(url, '_blank');
                            }}
                            className="p-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors duration-200"
                            title="Маршрут"
                          >
                            <Navigation className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </motion.div>
        </div>

        {/* Список зон */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
              <Filter className="w-4 h-4 mr-2 text-blue-600" />
              Фільтри
            </h4>
            <div className="space-y-2">
              {zoneTypes.map(type => (
                <button
                  key={type.value}
                  onClick={() => setFilterType(type.value)}
                  className={`w-full text-left p-2 rounded-lg transition-all duration-200 flex items-center space-x-2 ${
                    filterType === type.value
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <span>{type.icon}</span>
                  <span className="text-sm font-medium">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 max-h-96 overflow-y-auto">
            <div className="p-4 border-b border-gray-200">
              <h4 className="font-semibold text-gray-900">Паркувальні зони</h4>
              <p className="text-sm text-gray-600">{sortedZones.length} зон знайдено</p>
            </div>
            
            <div className="divide-y divide-gray-100">
              {sortedZones.map((zone, index) => (
                <motion.div
                  key={zone.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 hover:bg-gray-50 cursor-pointer transition-colors duration-200"
                  onClick={() => {
                    setSelectedZone(zone);
                    onZoneSelect(zone);
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-medium text-gray-900">{zone.name}</h5>
                    <div className="flex items-center space-x-2">
                      {zone.is_paid ? (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
                          {zone.hourly_rate} грн/год
                        </span>
                      ) : (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                          Безкоштовно
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <p className="text-xs text-gray-600 mb-2">{zone.address}</p>
                  
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-3">
                      <span className={`font-medium ${getOccupancyColor(zone.available_spaces, zone.total_spaces)}`}>
                        {zone.available_spaces}/{zone.total_spaces} місць
                      </span>
                      {userLocation && (
                        <span className="text-gray-500">
                          📍 {calculateDistance(userLocation.lat, userLocation.lng, zone.latitude, zone.longitude).toFixed(1)} км
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      {zone.features.slice(0, 3).map(feature => (
                        <span key={feature} title={getFeatureName(feature)}>
                          {getFeatureIcon(feature)}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {sortedZones.length === 0 && (
              <div className="p-8 text-center">
                <Car className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Паркувальні зони не знайдено</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Детальна інформація про обрану зону */}
      <AnimatePresence>
        {selectedZone && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-xl border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900">{selectedZone.name}</h4>
              <button
                onClick={() => setSelectedZone(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <h5 className="font-medium text-gray-900 mb-2">Основна інформація</h5>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Код зони:</span>
                    <span className="font-mono font-medium">{selectedZone.zone_code}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Тип:</span>
                    <span className="font-medium">{zoneTypes.find(t => t.value === selectedZone.zone_type)?.label}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Вартість:</span>
                    <span className={`font-medium ${selectedZone.is_paid ? 'text-red-600' : 'text-green-600'}`}>
                      {selectedZone.is_paid ? `${selectedZone.hourly_rate} грн/год` : 'Безкоштовно'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Макс. час:</span>
                    <span className="font-medium">{selectedZone.max_duration_hours} год</span>
                  </div>
                </div>
              </div>

              <div>
                <h5 className="font-medium text-gray-900 mb-2">Доступність</h5>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Вільні місця:</span>
                    <span className={`font-bold ${getOccupancyColor(selectedZone.available_spaces, selectedZone.total_spaces)}`}>
                      {selectedZone.available_spaces}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Всього місць:</span>
                    <span className="font-medium">{selectedZone.total_spaces}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Заповненість:</span>
                    <span className="font-medium">
                      {selectedZone.total_spaces > 0 
                        ? Math.round(((selectedZone.total_spaces - selectedZone.available_spaces) / selectedZone.total_spaces) * 100)
                        : 0}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Режим роботи:</span>
                    <span className="font-medium">{selectedZone.working_hours}</span>
                  </div>
                </div>
              </div>

              <div>
                <h5 className="font-medium text-gray-900 mb-2">Особливості</h5>
                <div className="space-y-2">
                  {selectedZone.features.map(feature => (
                    <div key={feature} className="flex items-center space-x-2 text-sm">
                      <span>{getFeatureIcon(feature)}</span>
                      <span className="text-gray-700">{getFeatureName(feature)}</span>
                    </div>
                  ))}
                  
                  <div className="mt-3">
                    <p className="text-xs text-gray-600 mb-2">Способи оплати:</p>
                    <div className="flex flex-wrap gap-1">
                      {selectedZone.payment_methods.map(method => (
                        <span
                          key={method}
                          className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded"
                        >
                          {method === 'card' ? '💳 Картка' : 
                           method === 'cash' ? '💵 Готівка' : 
                           method === 'app' ? '📱 Додаток' : 
                           method === 'free' ? '🆓 Безкоштовно' : method}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {selectedZone.description && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700">{selectedZone.description}</p>
              </div>
            )}

            <div className="flex space-x-3 mt-4">
              <button
                onClick={() => onZoneSelect(selectedZone)}
                className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <Car className="w-5 h-5" />
                <span>Оплатити паркування</span>
              </button>
              <button
                onClick={() => {
                  const url = `https://www.google.com/maps/dir/?api=1&destination=${selectedZone.latitude},${selectedZone.longitude}`;
                  window.open(url, '_blank');
                }}
                className="bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center justify-center"
                title="Побудувати маршрут"
              >
                <Navigation className="w-5 h-5" />
              </button>
              {selectedZone.phone && (
                <button
                  onClick={() => window.open(`tel:${selectedZone.phone}`, '_self')}
                  className="bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors duration-200 flex items-center justify-center"
                  title="Зателефонувати"
                >
                  <Phone className="w-5 h-5" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ParkingMap;