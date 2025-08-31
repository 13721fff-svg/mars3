import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Car, Plus, Edit, Trash2, Star, Save, X, AlertTriangle, Search, 
  Check, ChevronDown, Flag, Globe, User, Calendar, Palette
} from 'lucide-react';
import { createVehicle, updateVehicle, deleteVehicle } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useUserVehicles } from '../../hooks/useSupabaseData';
import { notificationService } from '../../services/notificationService';
import { 
  carBrands, 
  validateLicensePlate, 
  formatLicensePlate,
  licensePlateFormats,
  carColors 
} from '../../data/carData';
import { useCarBrands } from '../../hooks/useSupabaseData';

const VehicleManager: React.FC = () => {
  const { user } = useAuth();
  const { data: vehicles, loading, refetch } = useUserVehicles();
  const { data: carBrandsData } = useCarBrands();
  const [editingVehicle, setEditingVehicle] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showBrandPicker, setShowBrandPicker] = useState(false);
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [brandSearchTerm, setBrandSearchTerm] = useState('');
  const [modelSearchTerm, setModelSearchTerm] = useState('');
  const [plateFormat, setPlateFormat] = useState<keyof typeof licensePlateFormats>('ukraine');
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    license_plate: '',
    personalized_plate: '',
    color: '',
    year: new Date().getFullYear(),
    is_primary: false,
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const MAX_VEHICLES = 3;

  // Use Supabase data if available, fallback to static data
  const availableCarBrands = carBrandsData.length > 0 ? carBrandsData : [];

  const validateForm = () => {
    const errors: Record<string, string> = {};

    // Обов'язкові поля
    if (!formData.brand) errors.brand = 'Марка автомобіля обов\'язкова';
    if (!formData.model) errors.model = 'Модель автомобіля обов\'язкова';
    if (!formData.license_plate) errors.license_plate = 'Державний номер обов\'язковий';

    // Валідація номерного знаку
    if (formData.license_plate && !validateLicensePlate(formData.license_plate, plateFormat)) {
      const format = licensePlateFormats[plateFormat];
      errors.license_plate = `Невірний формат. Приклад: ${format.example}`;
    }

    // Валідація персонального номера (якщо вказано)
    if (formData.personalized_plate && plateFormat === 'personalized') {
      if (!validateLicensePlate(formData.personalized_plate, 'personalized')) {
        errors.personalized_plate = 'Невірний формат персонального номера';
      }
    }

    // Валідація року
    const currentYear = new Date().getFullYear();
    if (formData.year < 1900 || formData.year > currentYear + 1) {
      errors.year = `Рік має бути між 1900 та ${currentYear + 1}`;
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const saveVehicle = async () => {
    if (!user) return;

    if (!validateForm()) {
      const missingFields = Object.keys(validationErrors).join(', ');
      notificationService.sendToast(`Не всі обов'язкові поля заповнені: ${missingFields}`, 'error');
      return;
    }

    try {
      const vehicleData = {
        ...formData,
        license_plate: formatLicensePlate(formData.license_plate, plateFormat),
        personalized_plate: formData.personalized_plate || null,
      };

      if (editingVehicle) {
        const { error } = await updateVehicle(editingVehicle, vehicleData);
        if (error) throw error;
        notificationService.sendToast('Автомобіль оновлено', 'success');
      } else {
        const { error } = await createVehicle(vehicleData);
        if (error) throw error;
        notificationService.sendToast('Автомобіль додано', 'success');
      }

      resetForm();
      refetch();
    } catch (error: any) {
      console.error('Error saving vehicle:', error);
      if (error.message.includes('duplicate')) {
        notificationService.sendToast('Автомобіль з таким номером вже існує', 'error');
      } else {
        notificationService.sendToast('Помилка збереження', 'error');
      }
    }
  };

  const handleDeleteVehicle = async (vehicleId: string) => {
    if (!confirm('Ви впевнені, що хочете видалити цей автомобіль?')) return;

    try {
      const { error } = await deleteVehicle(vehicleId);
      if (error) throw error;

      notificationService.sendToast('Автомобіль видалено', 'success');
      refetch();
    } catch (error: any) {
      console.error('Error deleting vehicle:', error);
      notificationService.sendToast('Помилка видалення', 'error');
    }
  };

  const setPrimaryVehicle = async (vehicleId: string) => {
    try {
      const { error } = await updateVehicle(vehicleId, { is_primary: true });
      if (error) throw error;

      notificationService.sendToast('Основний автомобіль встановлено', 'success');
      refetch();
    } catch (error: any) {
      console.error('Error setting primary vehicle:', error);
      notificationService.sendToast('Помилка встановлення основного авто', 'error');
    }
  };

  const startEdit = (vehicle: any) => {
    setEditingVehicle(vehicle.id);
    setFormData({
      brand: vehicle.brand,
      model: vehicle.model || '',
      license_plate: vehicle.license_plate,
      personalized_plate: vehicle.personalized_plate || '',
      color: vehicle.color || '',
      year: vehicle.year || new Date().getFullYear(),
      is_primary: vehicle.is_primary,
    });
    setShowAddForm(true);
    setValidationErrors({});
  };

  const resetForm = () => {
    setFormData({
      brand: '',
      model: '',
      license_plate: '',
      personalized_plate: '',
      color: '',
      year: new Date().getFullYear(),
      is_primary: false,
    });
    setEditingVehicle(null);
    setShowAddForm(false);
    setShowBrandPicker(false);
    setShowModelPicker(false);
    setBrandSearchTerm('');
    setModelSearchTerm('');
    setPlateFormat('ukraine');
    setValidationErrors({});
  };

  const selectBrand = (brand: CarBrand) => {
    setFormData({ ...formData, brand: brand.name, model: '' });
    setShowBrandPicker(false);
    setBrandSearchTerm('');
    setValidationErrors({ ...validationErrors, brand: '' });
  };

  const selectModel = (model: string) => {
    setFormData({ ...formData, model });
    setShowModelPicker(false);
    setModelSearchTerm('');
    setValidationErrors({ ...validationErrors, model: '' });
  };

  const handleLicensePlateChange = (value: string) => {
    const formatted = formatLicensePlate(value, plateFormat);
    setFormData({ ...formData, license_plate: formatted });
    
    if (formatted && validateLicensePlate(formatted, plateFormat)) {
      setValidationErrors({ ...validationErrors, license_plate: '' });
    }
  };

  const canAddVehicle = vehicles.length < MAX_VEHICLES;
  const selectedBrand = availableCarBrands.find(b => b.name === formData.brand);
  const availableModels = selectedBrand?.models || [];
  const filteredBrands = availableCarBrands.filter(brand =>
    brand.name.toLowerCase().includes(brandSearchTerm.toLowerCase()) ||
    brand.country.toLowerCase().includes(brandSearchTerm.toLowerCase())
  );
  const filteredModels = availableModels.filter(model =>
    model.toLowerCase().includes(modelSearchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Car className="w-5 h-5 mr-2 text-blue-600" />
          Мої автомобілі ({vehicles.length}/{MAX_VEHICLES})
        </h3>
        {canAddVehicle && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            <Plus className="w-4 h-4" />
            <span>Додати авто</span>
          </button>
        )}
      </div>

      {!canAddVehicle && !showAddForm && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <p className="text-amber-700 text-sm">
              Досягнуто максимальну кількість автомобілів ({MAX_VEHICLES}). Видаліть один з існуючих для додавання нового.
            </p>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gray-50 rounded-xl border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h4 className="font-semibold text-gray-900">
                {editingVehicle ? 'Редагувати автомобіль' : 'Додати новий автомобіль'}
              </h4>
              <button
                onClick={resetForm}
                className="p-2 hover:bg-gray-200 rounded-lg transition-colors duration-200"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Марка автомобіля */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Марка автомобіля *
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowBrandPicker(!showBrandPicker)}
                    className={`w-full flex items-center justify-between px-4 py-3 border-2 rounded-lg transition-all duration-200 ${
                      validationErrors.brand ? 'border-red-300 bg-red-50' : 
                      formData.brand ? 'border-green-300 bg-green-50' : 'border-gray-300 bg-white'
                    } hover:border-blue-400 focus:ring-2 focus:ring-blue-500/20`}
                  >
                    <div className="flex items-center space-x-3">
                      {formData.brand ? (
                        <>
                          <img
                            src={selectedBrand?.logo_url || selectedBrand?.logo || 'https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg?auto=compress&cs=tinysrgb&w=100&h=100'}
                            alt={formData.brand}
                            className="w-8 h-8 rounded object-cover"
                          />
                          <div className="text-left">
                            <div className="font-medium text-gray-900">{formData.brand}</div>
                            <div className="text-xs text-gray-500">{selectedBrand?.country || 'Невідомо'}</div>
                          </div>
                        </>
                      ) : (
                        <span className="text-gray-500">Оберіть марку автомобіля</span>
                      )}
                    </div>
                    <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${showBrandPicker ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {validationErrors.brand && (
                    <p className="text-red-600 text-xs mt-1">{validationErrors.brand}</p>
                  )}

                  <AnimatePresence>
                    {showBrandPicker && (
                      <>
                        <div
                          src={selectedBrand?.logo}
                          onClick={() => setShowBrandPicker(false)}
                        />
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-xl z-20 max-h-80 overflow-hidden"
                        >
                          <div className="p-3 border-b border-gray-200">
                            <div className="relative">
                              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                              <input
                                type="text"
                                value={brandSearchTerm}
                                onChange={(e) => setBrandSearchTerm(e.target.value)}
                                placeholder="Пошук марки..."
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                autoFocus
                              />
                            </div>
                          </div>
                          
                          <div className="max-h-60 overflow-y-auto">
                            {filteredBrands.map((brand) => (
                              <button
                                key={brand.name}
                                onClick={() => selectBrand(brand)}
                                className="w-full flex items-center justify-between px-4 py-3 hover:bg-blue-50 transition-colors duration-200 text-left"
                              >
                                <div className="flex items-center space-x-3">
                                  <img 
                                    src={brand.logo_url || brand.logo} 
                                    alt={brand.name}
                                    className="w-8 h-8 rounded object-cover"
                                  />
                                  <div>
                                    <div className="font-medium text-gray-900">{brand.name}</div>
                                    <div className="text-sm text-gray-500">{brand.country} • {(brand.models || []).length} моделей</div>
                                  </div>
                                </div>
                                {formData.brand === brand.name && (
                                  <Check className="w-4 h-4 text-blue-600" />
                                )}
                              </button>
                            ))}
                          </div>
                          
                          {filteredBrands.length === 0 && (
                            <div className="p-4 text-center text-gray-500 text-sm">
                              Марку не знайдено
                            </div>
                          )}
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Модель автомобіля */}
              {formData.brand && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Модель автомобіля *
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowModelPicker(!showModelPicker)}
                      className={`w-full flex items-center justify-between px-4 py-3 border-2 rounded-lg transition-all duration-200 ${
                        validationErrors.model ? 'border-red-300 bg-red-50' : 
                        formData.model ? 'border-green-300 bg-green-50' : 'border-gray-300 bg-white'
                      } hover:border-blue-400 focus:ring-2 focus:ring-blue-500/20`}
                    >
                      <span className={formData.model ? 'text-gray-900 font-medium' : 'text-gray-500'}>
                        {formData.model || 'Оберіть модель автомобіля'}
                      </span>
                      <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${showModelPicker ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {validationErrors.model && (
                      <p className="text-red-600 text-xs mt-1">{validationErrors.model}</p>
                    )}

                    <AnimatePresence>
                      {showModelPicker && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setShowModelPicker(false)}
                          />
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-xl z-20 max-h-80 overflow-hidden"
                          >
                            <div className="p-3 border-b border-gray-200">
                              <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                  type="text"
                                  value={modelSearchTerm}
                                  onChange={(e) => setModelSearchTerm(e.target.value)}
                                  src={brand.logo}
                                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                  autoFocus
                                />
                              </div>
                            </div>
                            
                            <div className="max-h-60 overflow-y-auto">
                              {filteredModels.map((model) => (
                                <button
                                  key={model}
                                  onClick={() => selectModel(model)}
                                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-blue-50 transition-colors duration-200 text-left"
                                >
                                  <span className="font-medium text-gray-900">{model}</span>
                                  {formData.model === model && (
                                    <Check className="w-4 h-4 text-blue-600" />
                                  )}
                                </button>
                              ))}
                            </div>
                            
                            {filteredModels.length === 0 && (
                              <div className="p-4 text-center text-gray-500 text-sm">
                                Модель не знайдено
                              </div>
                            )}
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Доступно {(selectedBrand?.models || []).length} моделей для {formData.brand}
                  </p>
                </motion.div>
              )}

              {/* Формат номерного знаку */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Формат номерного знаку
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {Object.entries(licensePlateFormats).map(([key, format]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setPlateFormat(key as keyof typeof licensePlateFormats);
                        setFormData({ ...formData, license_plate: '', personalized_plate: '' });
                        setValidationErrors({ ...validationErrors, license_plate: '', personalized_plate: '' });
                      }}
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg border-2 transition-all duration-200 ${
                        plateFormat === key
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      <div className="text-lg">
                        {key === 'ukraine' ? '🇺🇦' : key === 'international' ? '🌍' : '⭐'}
                      </div>
                      <div className="text-left">
                        <div className="font-medium text-sm">{format.name}</div>
                        <div className="text-xs opacity-75">{format.example}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Державний номер */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Державний номер *
                </label>
                <input
                  type="text"
                  value={formData.license_plate}
                  onChange={(e) => handleLicensePlateChange(e.target.value)}
                  className={`w-full px-4 py-3 border-2 rounded-lg transition-all duration-200 font-mono text-center text-lg ${
                    validationErrors.license_plate ? 'border-red-300 bg-red-50' :
                    formData.license_plate && validateLicensePlate(formData.license_plate, plateFormat)
                      ? 'border-green-300 bg-green-50 focus:border-green-500'
                      : 'border-gray-300 focus:border-blue-500'
                  } focus:ring-2 focus:ring-blue-500/20`}
                  placeholder={licensePlateFormats[plateFormat].example}
                  maxLength={licensePlateFormats[plateFormat].maxLength}
                  required
                />
                {validationErrors.license_plate ? (
                  <p className="text-red-600 text-xs mt-1">{validationErrors.license_plate}</p>
                ) : (
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">{licensePlateFormats[plateFormat].description}</span>
                      {formData.license_plate && validateLicensePlate(formData.license_plate, plateFormat) && (
                        <span className="text-green-600 font-medium">✓ Валідний формат</span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Персональний номер (опціонально) */}
              {plateFormat === 'personalized' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Реальний державний номер (опціонально)
                  </label>
                  <input
                    type="text"
                    value={formData.personalized_plate}
                    onChange={(e) => {
                      const formatted = formatLicensePlate(e.target.value, 'ukraine');
                      setFormData({ ...formData, personalized_plate: formatted });
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-center"
                    placeholder="AA1234BB"
                    maxLength={8}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Якщо у вас є персональний номер, вкажіть тут реальний державний номер
                  </p>
                </motion.div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Колір */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Palette className="w-4 h-4 inline mr-1" />
                    Колір автомобіля
                  </label>
                  <select
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Оберіть колір</option>
                    {carColors.map(color => (
                      <option key={color.name} value={color.name}>
                        {color.emoji} {color.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Рік випуску */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Рік випуску
                  </label>
                  <input
                    type="number"
                    min="1900"
                    max={new Date().getFullYear() + 1}
                    value={formData.year}
                    onChange={(e) => {
                      const year = parseInt(e.target.value) || new Date().getFullYear();
                      setFormData({ ...formData, year });
                      if (validationErrors.year) {
                        setValidationErrors({ ...validationErrors, year: '' });
                      }
                    }}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      validationErrors.year ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                  {validationErrors.year && (
                    <p className="text-red-600 text-xs mt-1">{validationErrors.year}</p>
                  )}
                </div>
              </div>

              {/* Основний автомобіль */}
              <div className="flex items-center">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_primary}
                    onChange={(e) => setFormData({ ...formData, is_primary: e.target.checked })}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <div className="flex items-center space-x-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm text-gray-700">Зробити основним автомобілем</span>
                  </div>
                </label>
              </div>

              {/* Попередній перегляд */}
              {formData.brand && formData.model && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-lg border border-gray-200 p-4"
                >
                  <h5 className="font-medium text-gray-900 mb-3">Попередній перегляд:</h5>
                  <div className="flex items-center space-x-4">
                    <img 
                      src={selectedBrand?.logo_url || selectedBrand?.logo}
                      alt={formData.brand}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div>
                      <div className="font-semibold text-gray-900">
                        {formData.brand} {formData.model}
                      </div>
                      <div className="text-sm text-gray-600 space-x-2">
                        {formData.license_plate && (
                          <span className="font-mono bg-gray-100 px-2 py-1 rounded">
                            {formData.license_plate}
                          </span>
                        )}
                        {formData.personalized_plate && (
                          <span className="font-mono bg-blue-100 px-2 py-1 rounded text-blue-700">
                            Реальний: {formData.personalized_plate}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {formData.color && `${formData.color} • `}
                        {formData.year} рік
                        {formData.is_primary && (
                          <span className="ml-2 text-yellow-600">⭐ Основний</span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors duration-200"
                >
                  Скасувати
                </button>
                <button
                  onClick={saveVehicle}
                  className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingVehicle ? 'Оновити' : 'Додати'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {vehicles.length === 0 ? (
          <div className="text-center py-8">
            <Car className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Немає доданих автомобілів</p>
            {canAddVehicle && (
              <button
                onClick={() => setShowAddForm(true)}
                className="mt-3 text-blue-600 hover:text-blue-700 font-medium"
              >
                Додати перший автомобіль
              </button>
            )}
          </div>
        ) : (
          vehicles.map((vehicle, index) => (
            <motion.div
              key={vehicle.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                vehicle.is_primary 
                  ? 'border-blue-300 bg-blue-50' 
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <img
                    src={availableCarBrands.find(b => b.name === vehicle.brand)?.logo_url || 'https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg?auto=compress&cs=tinysrgb&w=100&h=100'}
                    alt={vehicle.brand}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-semibold text-gray-900">
                        {vehicle.brand} {vehicle.model}
                      </h4>
                      {vehicle.is_primary && (
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                      )}
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">
                        {vehicle.license_plate}
                      </span>
                      {vehicle.personalized_plate && (
                        <span className="font-mono bg-blue-100 px-2 py-1 rounded text-xs text-blue-700">
                          Реальний: {vehicle.personalized_plate}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {vehicle.color && (
                        <span className="flex items-center space-x-1 mr-2 inline-flex">
                          <span>{carColors.find(c => c.name === vehicle.color)?.emoji || '🎨'}</span>
                          <span>{vehicle.color}</span>
                        </span>
                      )}
                      {vehicle.year && <span>{vehicle.year} рік</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {!vehicle.is_primary && (
                    <button
                      onClick={() => setPrimaryVehicle(vehicle.id)}
                      className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors duration-200"
                      title="Зробити основним"
                    >
                      <Star className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => startEdit(vehicle)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                    title="Редагувати"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteVehicle(vehicle.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    title="Видалити"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default VehicleManager;