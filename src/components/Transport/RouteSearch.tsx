import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Bus, Clock, MapPin, Route, Navigation, 
  ChevronRight, Star, Filter, Calendar 
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface TransportRoute {
  id: string;
  route_number: string;
  route_name: string;
  transport_type: string;
  start_point: string;
  end_point: string;
  distance_km: number;
  duration_minutes: number;
  price: number;
  color: string;
  description: string;
}

interface TransportStop {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  stop_type: string;
  has_shelter: boolean;
  has_bench: boolean;
  accessibility: boolean;
}

interface RouteSchedule {
  id: string;
  route_id: string;
  day_type: string;
  departure_time: string;
}

const RouteSearch: React.FC = () => {
  const [routes, setRoutes] = useState<TransportRoute[]>([]);
  const [stops, setStops] = useState<TransportStop[]>([]);
  const [schedules, setSchedules] = useState<RouteSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedRoute, setSelectedRoute] = useState<TransportRoute | null>(null);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);

  const transportTypes = [
    { value: 'all', label: 'Всі види', icon: '🚌', color: 'gray' },
    { value: 'bus', label: 'Автобуси', icon: '🚌', color: 'green' },
    { value: 'trolleybus', label: 'Тролейбуси', icon: '🚎', color: 'blue' },
    { value: 'marshrutka', label: 'Маршрутки', icon: '🚐', color: 'orange' },
    { value: 'tram', label: 'Трамваї', icon: '🚋', color: 'purple' },
  ];

  useEffect(() => {
    fetchTransportData();
    getUserLocation();
  }, []);

  const fetchTransportData = async () => {
    try {
      // Отримуємо маршрути
      // Використовуємо існуючі дані з map_locations для зупинок
      const { data: stopsData, error: stopsError } = await supabase
        .from('map_locations')
        .select('*')
        .eq('type', 'transport_stop')
        .eq('status', 'active')
        .order('name');

      if (stopsError) throw stopsError;

      // Створюємо тестові маршрути
      const mockRoutes = [
        {
          id: '1',
          route_number: '1',
          route_name: 'Центр - Мікрорайон',
          transport_type: 'bus',
          start_point: 'Центральна площа',
          end_point: 'Мікрорайон',
          distance_km: 8.5,
          duration_minutes: 25,
          price: 8,
          color: '#3B82F6',
          description: 'Основний маршрут через центр міста'
        },
        {
          id: '2',
          route_number: '2',
          route_name: 'Вокзал - Лісопарк',
          transport_type: 'bus',
          start_point: 'Залізничний вокзал',
          end_point: 'Лісопарк',
          distance_km: 6.2,
          duration_minutes: 18,
          price: 8,
          color: '#10B981',
          description: 'Маршрут до зони відпочинку'
        },
        {
          id: '101',
          route_number: '101',
          route_name: 'Центр - Фастів',
          transport_type: 'marshrutka',
          start_point: 'Центральна площа',
          end_point: 'Фастів',
          distance_km: 15.3,
          duration_minutes: 35,
          price: 25,
          color: '#F59E0B',
          description: 'Міжміський маршрут'
        }
      ];

      const mockSchedules = [
        { id: '1', route_id: '1', day_type: 'weekday', departure_time: '06:00' },
        { id: '2', route_id: '1', day_type: 'weekday', departure_time: '06:30' },
        { id: '3', route_id: '1', day_type: 'weekday', departure_time: '07:00' },
        { id: '4', route_id: '2', day_type: 'weekday', departure_time: '07:15' },
        { id: '5', route_id: '2', day_type: 'weekday', departure_time: '08:00' },
      ];

      setRoutes(mockRoutes);
      setStops(stopsData?.map(stop => ({
        id: stop.id,
        name: stop.name,
        address: stop.address,
        latitude: parseFloat(stop.latitude),
        longitude: parseFloat(stop.longitude),
        stop_type: 'mixed',
        has_shelter: true,
        has_bench: true,
        accessibility: false
      })) || []);
      setSchedules(mockSchedules);
    } catch (error) {
      console.error('Error fetching transport data:', error);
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
        (error) => {
          console.log('Geolocation error:', error);
          // Використовуємо центр Білої Церкви як fallback
          setUserLocation({ lat: 49.7985, lng: 30.1127 });
        }
      );
    } else {
      setUserLocation({ lat: 49.7985, lng: 30.1127 });
    }
  };

  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 6371; // Радіус Землі в км
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const findNearestStop = () => {
    if (!userLocation) return null;

    let nearestStop = null;
    let minDistance = Infinity;

    stops.forEach(stop => {
      const distance = calculateDistance(
        userLocation.lat, userLocation.lng,
        stop.latitude, stop.longitude
      );
      if (distance < minDistance) {
        minDistance = distance;
        nearestStop = { ...stop, distance };
      }
    });

    return nearestStop;
  };

  const getRouteSchedule = (routeId: string) => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    let dayType = 'weekday';
    
    if (dayOfWeek === 6) dayType = 'saturday';
    else if (dayOfWeek === 0) dayType = 'sunday';

    return schedules
      .filter(s => s.route_id === routeId && s.day_type === dayType)
      .sort((a, b) => a.departure_time.localeCompare(b.departure_time));
  };

  const getNextDepartures = (routeId: string, limit = 3) => {
    const schedule = getRouteSchedule(routeId);
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5);

    return schedule
      .filter(s => s.departure_time > currentTime)
      .slice(0, limit);
  };

  const filteredRoutes = routes.filter(route => {
    const matchesSearch = route.route_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         route.route_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         route.start_point.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         route.end_point.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || route.transport_type === selectedType;
    return matchesSearch && matchesType;
  });

  const getTransportIcon = (type: string) => {
    switch (type) {
      case 'bus': return '🚌';
      case 'trolleybus': return '🚎';
      case 'marshrutka': return '🚐';
      case 'tram': return '🚋';
      default: return '🚌';
    }
  };

  const getTransportName = (type: string) => {
    switch (type) {
      case 'bus': return 'Автобус';
      case 'trolleybus': return 'Тролейбус';
      case 'marshrutka': return 'Маршрутка';
      case 'tram': return 'Трамвай';
      default: return type;
    }
  };

  const nearestStop = findNearestStop();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Пошук та фільтри */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center space-x-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Пошук маршрутів, зупинок..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {transportTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Найближча зупинка */}
        {nearestStop && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-green-50 border border-green-200 rounded-lg p-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-green-800">Найближча зупинка</h4>
                  <p className="text-sm text-green-700">{nearestStop.name}</p>
                  <p className="text-xs text-green-600">
                    📍 {nearestStop.distance?.toFixed(1)} км • {nearestStop.address}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  const url = `https://www.google.com/maps/dir/?api=1&destination=${nearestStop.latitude},${nearestStop.longitude}`;
                  window.open(url, '_blank');
                }}
                className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200"
              >
                <Navigation className="w-4 h-4" />
                <span>Маршрут</span>
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Список маршрутів */}
      <div className="space-y-4">
        {filteredRoutes.map((route, index) => {
          const nextDepartures = getNextDepartures(route.id);
          return (
            <motion.div
              key={route.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:border-green-300 hover:shadow-lg transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div 
                    className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-lg"
                    style={{ backgroundColor: route.color }}
                  >
                    <span className="text-2xl">{getTransportIcon(route.transport_type)}</span>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {getTransportName(route.transport_type)} №{route.route_number}
                      </h3>
                      <span className="text-sm bg-gray-100 text-gray-700 px-2 py-1 rounded">
                        {route.price} грн
                      </span>
                    </div>
                    <p className="text-gray-600">{route.route_name}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                      <span className="flex items-center">
                        <Route className="w-4 h-4 mr-1" />
                        {route.distance_km} км
                      </span>
                      <span className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {route.duration_minutes} хв
                      </span>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => setSelectedRoute(selectedRoute?.id === route.id ? null : route)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${
                    selectedRoute?.id === route.id ? 'rotate-90' : ''
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Маршрут:</span>
                  <span className="font-medium">{route.start_point}</span>
                  <ChevronRight className="w-3 h-3 text-gray-400" />
                  <span className="font-medium">{route.end_point}</span>
                </div>
                
                {nextDepartures.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-green-600" />
                    <span className="text-green-600 font-medium">
                      Наступний: {nextDepartures[0].departure_time}
                    </span>
                  </div>
                )}
              </div>

              <AnimatePresence>
                {selectedRoute?.id === route.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-6 pt-6 border-t border-gray-200"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Розклад */}
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                          <Calendar className="w-4 h-4 mr-2 text-green-600" />
                          Розклад на сьогодні
                        </h4>
                        <div className="bg-gray-50 rounded-lg p-4">
                          {nextDepartures.length > 0 ? (
                            <div className="grid grid-cols-3 gap-2">
                              {getRouteSchedule(route.id).slice(0, 12).map((schedule, idx) => {
                                const isNext = idx < 3;
                                return (
                                  <div
                                    key={schedule.id}
                                    className={`text-center py-2 px-3 rounded text-sm font-medium ${
                                      isNext 
                                        ? 'bg-green-600 text-white' 
                                        : 'bg-white text-gray-700 border border-gray-200'
                                    }`}
                                  >
                                    {schedule.departure_time.slice(0, 5)}
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="text-gray-500 text-center">Рух завершено на сьогодні</p>
                          )}
                        </div>
                      </div>

                      {/* Зупинки маршруту */}
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                          <MapPin className="w-4 h-4 mr-2 text-green-600" />
                          Основні зупинки
                        </h4>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {stops
                            .filter(stop => stop.stop_type === route.transport_type || stop.stop_type === 'mixed')
                            .slice(0, 8)
                            .map((stop, idx) => (
                              <div
                                key={stop.id}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                              >
                                <div className="flex items-center space-x-3">
                                  <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                    {idx + 1}
                                  </div>
                                  <div>
                                    <p className="font-medium text-gray-900 text-sm">{stop.name}</p>
                                    <p className="text-xs text-gray-500">{stop.address}</p>
                                    <div className="flex items-center space-x-2 mt-1">
                                      {stop.has_shelter && <span className="text-xs">🏠</span>}
                                      {stop.has_bench && <span className="text-xs">🪑</span>}
                                      {stop.accessibility && <span className="text-xs">♿</span>}
                                    </div>
                                  </div>
                                </div>
                                <button
                                  onClick={() => {
                                    const url = `https://www.google.com/maps/dir/?api=1&destination=${stop.latitude},${stop.longitude}`;
                                    window.open(url, '_blank');
                                  }}
                                  className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors duration-200"
                                  title="Маршрут до зупинки"
                                >
                                  <Navigation className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex justify-center">
                      <button
                        onClick={() => {
                          const url = `https://www.google.com/maps/search/зупинка+громадського+транспорту+біла+церква`;
                          window.open(url, '_blank');
                        }}
                        className="flex items-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors duration-200"
                      >
                        <MapPin className="w-5 h-5" />
                        <span>Показати всі зупинки на карті</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}

        {filteredRoutes.length === 0 && (
          <div className="text-center py-12">
            <Bus className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Маршрути не знайдено</p>
            <p className="text-gray-400 text-sm">Спробуйте змінити критерії пошуку</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RouteSearch;