import React, { useState, useEffect } from 'react';
import { Phone } from 'lucide-react';
import CountrySelector, { Country, countries } from './CountrySelector';

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

const PhoneInput: React.FC<PhoneInputProps> = ({
  value,
  onChange,
  placeholder = "Номер телефону",
  required = false,
  className = '',
}) => {
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]); // Україна за замовчуванням
  const [phoneNumber, setPhoneNumber] = useState('');

  useEffect(() => {
    // Парсимо існуючий номер при завантаженні
    if (value) {
      const country = countries.find(c => value.startsWith(c.dialCode));
      if (country) {
        setSelectedCountry(country);
        setPhoneNumber(value.replace(country.dialCode, ''));
      } else {
        setPhoneNumber(value);
      }
    }
  }, []);

  const handleCountryChange = (country: Country) => {
    setSelectedCountry(country);
    const fullNumber = country.dialCode + phoneNumber;
    onChange(fullNumber);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value.replace(/\D/g, ''); // Тільки цифри
    
    // Обмежуємо довжину номера згідно з країною (мінімум 1, максимум phoneLength)
    const limitedValue = inputValue.slice(0, selectedCountry.phoneLength);
    
    setPhoneNumber(limitedValue);
    
    const fullNumber = selectedCountry.dialCode + limitedValue;
    onChange(fullNumber);
  };

  const formatPhoneDisplay = (phone: string) => {
    // Форматування для відображення залежно від країни
    if (selectedCountry.code === 'UA') {
      // Український формат: XXX XXX XX XX
      return phone.replace(/(\d{3})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4');
    } else if (selectedCountry.code === 'PL') {
      // Польський формат: XXX XXX XXX
      return phone.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
    } else if (['DE', 'FR', 'IT'].includes(selectedCountry.code)) {
      // Німецький/Французький/Італійський формат: XXXX XXXXXXX
      return phone.replace(/(\d{4})(\d{7})/, '$1 $2');
    }
    // За замовчуванням
    return phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3');
  };

  const getPlaceholder = () => {
    switch (selectedCountry.code) {
      case 'UA': return 'XX XXX XX XX';
      case 'PL': return 'XXX XXX XXX';
      case 'DE': 
      case 'FR': 
      case 'IT': return 'XXXX XXXXXXX';
      case 'BG':
      case 'HR':
      case 'SI':
      case 'LT':
      case 'LV':
      case 'NO':
      case 'DK': return 'XX XXX XXX';
      case 'EE': return 'XXX XXXX';
      default: return 'XXX XXX XXXX';
    }
  };

  const isValidLength = () => {
    return phoneNumber.length >= 1 && phoneNumber.length <= selectedCountry.phoneLength;
  };

  const isCompleteNumber = () => {
    return phoneNumber.length === selectedCountry.phoneLength;
  };

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        <Phone className="w-4 h-4 inline mr-1" />
        Номер телефону
      </label>
      <div className="flex">
        <CountrySelector
          selectedCountry={selectedCountry}
          onCountryChange={handleCountryChange}
        />
        <div className="relative flex-1">
          <input
            type="tel"
            value={formatPhoneDisplay(phoneNumber)}
            onChange={handlePhoneChange}
            className="w-full px-4 py-3 border border-l-0 border-gray-300 rounded-r-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            placeholder={getPlaceholder()}
            required={required}
          />
        </div>
      </div>
      <div className="mt-1 flex items-center justify-between">
        <p className="text-xs text-gray-500">
          📱 Верифікація: {selectedCountry.dialCode}{phoneNumber}
        </p>
        {phoneNumber && isCompleteNumber() && (
          <span className="text-xs text-green-600 font-medium">
            ✓ Готово до верифікації
          </span>
        )}
        {phoneNumber && phoneNumber.length > 0 && !isCompleteNumber() && (
          <span className="text-xs text-orange-600 font-medium">
            Потрібно ще {selectedCountry.phoneLength - phoneNumber.length} цифр
          </span>
        )}
      </div>
    </div>
  );
};

export default PhoneInput;