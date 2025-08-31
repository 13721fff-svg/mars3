import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import CountryFlag from './CountryFlag';

export interface Country {
  code: string;
  name: string;
  dialCode: string;
  phoneLength: number;
}

const countries: Country[] = [
  { code: 'UA', name: 'Україна', dialCode: '+380', phoneLength: 9 },
  { code: 'PL', name: 'Польща', dialCode: '+48', phoneLength: 9 },
  { code: 'DE', name: 'Німеччина', dialCode: '+49', phoneLength: 11 },
  { code: 'FR', name: 'Франція', dialCode: '+33', phoneLength: 9 },
  { code: 'IT', name: 'Італія', dialCode: '+39', phoneLength: 10 },
  { code: 'ES', name: 'Іспанія', dialCode: '+34', phoneLength: 9 },
  { code: 'NL', name: 'Нідерланди', dialCode: '+31', phoneLength: 9 },
  { code: 'BE', name: 'Бельгія', dialCode: '+32', phoneLength: 9 },
  { code: 'AT', name: 'Австрія', dialCode: '+43', phoneLength: 10 },
  { code: 'CH', name: 'Швейцарія', dialCode: '+41', phoneLength: 9 },
  { code: 'CZ', name: 'Чехія', dialCode: '+420', phoneLength: 9 },
  { code: 'SK', name: 'Словаччина', dialCode: '+421', phoneLength: 9 },
  { code: 'HU', name: 'Угорщина', dialCode: '+36', phoneLength: 9 },
  { code: 'RO', name: 'Румунія', dialCode: '+40', phoneLength: 9 },
  { code: 'BG', name: 'Болгарія', dialCode: '+359', phoneLength: 8 },
  { code: 'HR', name: 'Хорватія', dialCode: '+385', phoneLength: 8 },
  { code: 'SI', name: 'Словенія', dialCode: '+386', phoneLength: 8 },
  { code: 'LT', name: 'Литва', dialCode: '+370', phoneLength: 8 },
  { code: 'LV', name: 'Латвія', dialCode: '+371', phoneLength: 8 },
  { code: 'EE', name: 'Естонія', dialCode: '+372', phoneLength: 7 },
  { code: 'FI', name: 'Фінляндія', dialCode: '+358', phoneLength: 9 },
  { code: 'SE', name: 'Швеція', dialCode: '+46', phoneLength: 9 },
  { code: 'NO', name: 'Норвегія', dialCode: '+47', phoneLength: 8 },
  { code: 'DK', name: 'Данія', dialCode: '+45', phoneLength: 8 },
  { code: 'IE', name: 'Ірландія', dialCode: '+353', phoneLength: 9 },
  { code: 'PT', name: 'Португалія', dialCode: '+351', phoneLength: 9 },
  { code: 'GR', name: 'Греція', dialCode: '+30', phoneLength: 10 },
];

interface CountrySelectorProps {
  selectedCountry: Country;
  onCountryChange: (country: Country) => void;
  className?: string;
}

const CountrySelector: React.FC<CountrySelectorProps> = ({
  selectedCountry,
  onCountryChange,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCountries = countries.filter(country =>
    country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    country.dialCode.includes(searchTerm)
  );

  const handleSelect = (country: Country) => {
    onCountryChange(country);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-3 border border-gray-300 rounded-l-lg bg-gray-50 hover:bg-gray-100 transition-colors duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <CountryFlag countryCode={selectedCountry.code} showCode={true} />
        <span className="font-medium text-gray-700">{selectedCountry.dialCode}</span>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full left-0 mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-xl z-20 max-h-80 overflow-hidden"
            >
              <div className="p-3 border-b border-gray-200">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Пошук країни..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  autoFocus
                />
              </div>
              
              <div className="max-h-60 overflow-y-auto">
                {filteredCountries.map((country) => (
                  <button
                    key={country.code}
                    onClick={() => handleSelect(country)}
                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-blue-50 transition-colors duration-200 text-left"
                  >
                    <div className="flex items-center space-x-3">
                      <CountryFlag countryCode={country.code} showCode={true} className="w-8 h-6" />
                      <div>
                        <div className="font-medium text-gray-900">{country.name}</div>
                        <div className="text-sm text-gray-500">{country.dialCode}</div>
                      </div>
                    </div>
                    {selectedCountry.code === country.code && (
                      <Check className="w-4 h-4 text-blue-600" />
                    )}
                  </button>
                ))}
              </div>
              
              {filteredCountries.length === 0 && (
                <div className="p-4 text-center text-gray-500 text-sm">
                  Країну не знайдено
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CountrySelector;
export { countries };