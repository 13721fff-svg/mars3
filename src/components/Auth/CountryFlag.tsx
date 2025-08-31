import React from 'react';

interface CountryFlagProps {
  countryCode: string;
  className?: string;
  showCode?: boolean;
}

const CountryFlag: React.FC<CountryFlagProps> = ({ 
  countryCode, 
  className = "w-6 h-4", 
  showCode = false 
}) => {
  const getFlagColors = (code: string) => {
    switch (code) {
      case 'UA': return { top: '#005BBB', bottom: '#FFD500' }; // Синьо-жовтий
      case 'PL': return { top: '#FFFFFF', bottom: '#DC143C' }; // Біло-червоний
      case 'DE': return { top: '#000000', middle: '#DD0000', bottom: '#FFCE00' }; // Чорно-червоно-жовтий
      case 'FR': return { left: '#002395', middle: '#FFFFFF', right: '#ED2939' }; // Синьо-біло-червоний
      case 'IT': return { left: '#009246', middle: '#FFFFFF', right: '#CE2B37' }; // Зелено-біло-червоний
      case 'ES': return { top: '#AA151B', middle: '#F1BF00', bottom: '#AA151B' }; // Червоно-жовто-червоний
      case 'NL': return { top: '#AE1C28', middle: '#FFFFFF', bottom: '#21468B' }; // Червоно-біло-синій
      case 'BE': return { left: '#000000', middle: '#FFE936', right: '#FF0000' }; // Чорно-жовто-червоний
      case 'AT': return { top: '#ED2939', middle: '#FFFFFF', bottom: '#ED2939' }; // Червоно-біло-червоний
      case 'CH': return { bg: '#FF0000', cross: '#FFFFFF' }; // Червоний з білим хрестом
      case 'CZ': return { top: '#FFFFFF', bottom: '#D7141A' }; // Біло-червоний
      case 'SK': return { top: '#FFFFFF', middle: '#0B4EA2', bottom: '#EE1C25' }; // Біло-синьо-червоний
      case 'HU': return { top: '#CD212A', middle: '#FFFFFF', bottom: '#436F4D' }; // Червоно-біло-зелений
      case 'RO': return { left: '#002B7F', middle: '#FCD116', right: '#CE1126' }; // Синьо-жовто-червоний
      case 'BG': return { top: '#FFFFFF', middle: '#00966E', bottom: '#D62612' }; // Біло-зелено-червоний
      case 'HR': return { top: '#FF0000', middle: '#FFFFFF', bottom: '#171796' }; // Червоно-біло-синій
      case 'SI': return { top: '#FFFFFF', middle: '#0000FF', bottom: '#FF0000' }; // Біло-синьо-червоний
      case 'LT': return { top: '#FDB462', middle: '#006A44', bottom: '#C1272D' }; // Жовто-зелено-червоний
      case 'LV': return { top: '#9E3039', middle: '#FFFFFF', bottom: '#9E3039' }; // Червоно-біло-червоний
      case 'EE': return { top: '#0072CE', middle: '#000000', bottom: '#FFFFFF' }; // Синьо-чорно-білий
      case 'FI': return { bg: '#FFFFFF', cross: '#003580' }; // Білий з синім хрестом
      case 'SE': return { bg: '#006AA7', cross: '#FECC00' }; // Синій з жовтим хрестом
      case 'NO': return { bg: '#EF2B2D', cross: '#FFFFFF', outline: '#002868' }; // Червоний з білим хрестом
      case 'DK': return { bg: '#C60C30', cross: '#FFFFFF' }; // Червоний з білим хрестом
      case 'IE': return { left: '#169B62', middle: '#FFFFFF', right: '#FF883E' }; // Зелено-біло-оранжевий
      case 'PT': return { left: '#046A38', right: '#DA020E' }; // Зелено-червоний
      case 'GR': return { stripes: ['#0D5EAF', '#FFFFFF'] }; // Синьо-білі смуги
      default: return { top: '#CCCCCC', bottom: '#999999' };
    }
  };

  const colors = getFlagColors(countryCode);

  const renderFlag = () => {
    switch (countryCode) {
      case 'UA':
      case 'PL':
      case 'AT':
      case 'LV':
        return (
          <div className={`${className} relative overflow-hidden rounded-sm`}>
            <div className="h-1/2 w-full" style={{ backgroundColor: colors.top }} />
            <div className="h-1/2 w-full" style={{ backgroundColor: colors.bottom }} />
            {showCode && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-white bg-black/50 px-1 rounded backdrop-blur-sm">
                  {countryCode}
                </span>
              </div>
            )}
          </div>
        );

      case 'DE':
      case 'ES':
      case 'SK':
      case 'HU':
      case 'BG':
      case 'HR':
      case 'SI':
      case 'LT':
      case 'EE':
        return (
          <div className={`${className} relative overflow-hidden rounded-sm`}>
            <div className="h-1/3 w-full" style={{ backgroundColor: colors.top }} />
            <div className="h-1/3 w-full" style={{ backgroundColor: colors.middle }} />
            <div className="h-1/3 w-full" style={{ backgroundColor: colors.bottom }} />
            {showCode && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-white bg-black/50 px-1 rounded backdrop-blur-sm">
                  {countryCode}
                </span>
              </div>
            )}
          </div>
        );

      case 'FR':
      case 'IT':
      case 'BE':
      case 'RO':
      case 'IE':
        return (
          <div className={`${className} relative overflow-hidden rounded-sm flex`}>
            <div className="w-1/3 h-full" style={{ backgroundColor: colors.left }} />
            <div className="w-1/3 h-full" style={{ backgroundColor: colors.middle }} />
            <div className="w-1/3 h-full" style={{ backgroundColor: colors.right }} />
            {showCode && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-white bg-black/50 px-1 rounded backdrop-blur-sm">
                  {countryCode}
                </span>
              </div>
            )}
          </div>
        );

      case 'PT':
        return (
          <div className={`${className} relative overflow-hidden rounded-sm flex`}>
            <div className="w-2/5 h-full" style={{ backgroundColor: colors.left }} />
            <div className="w-3/5 h-full" style={{ backgroundColor: colors.right }} />
            {showCode && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-white bg-black/50 px-1 rounded backdrop-blur-sm">
                  {countryCode}
                </span>
              </div>
            )}
          </div>
        );

      case 'CH':
      case 'FI':
      case 'SE':
      case 'DK':
        return (
          <div className={`${className} relative overflow-hidden rounded-sm`} style={{ backgroundColor: colors.bg }}>
            {/* Хрест */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-full h-1/5" style={{ backgroundColor: colors.cross }} />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-full w-1/5" style={{ backgroundColor: colors.cross }} />
            </div>
            {countryCode === 'NO' && (
              <>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-full h-1/6" style={{ backgroundColor: colors.outline }} />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-full w-1/6" style={{ backgroundColor: colors.outline }} />
                </div>
              </>
            )}
            {showCode && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-white bg-black/50 px-1 rounded backdrop-blur-sm">
                  {countryCode}
                </span>
              </div>
            )}
          </div>
        );

      case 'NO':
        return (
          <div className={`${className} relative overflow-hidden rounded-sm`} style={{ backgroundColor: colors.bg }}>
            {/* Білий хрест */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-full h-1/4" style={{ backgroundColor: colors.cross }} />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-full w-1/4" style={{ backgroundColor: colors.cross }} />
            </div>
            {/* Синій контур хреста */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-full h-1/6" style={{ backgroundColor: colors.outline }} />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-full w-1/6" style={{ backgroundColor: colors.outline }} />
            </div>
            {showCode && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-white bg-black/50 px-1 rounded backdrop-blur-sm">
                  {countryCode}
                </span>
              </div>
            )}
          </div>
        );

      case 'GR':
        return (
          <div className={`${className} relative overflow-hidden rounded-sm`}>
            {/* 9 смуг */}
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className="w-full h-1/9"
                style={{ 
                  backgroundColor: i % 2 === 0 ? '#0D5EAF' : '#FFFFFF',
                  height: '11.11%'
                }}
              />
            ))}
            {/* Синій квадрат з хрестом у верхньому лівому куті */}
            <div className="absolute top-0 left-0 w-2/5 h-5/9" style={{ backgroundColor: '#0D5EAF' }}>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full h-1/5 bg-white" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-full w-1/5 bg-white" />
              </div>
            </div>
            {showCode && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-white bg-black/50 px-1 rounded backdrop-blur-sm">
                  {countryCode}
                </span>
              </div>
            )}
          </div>
        );

      case 'CZ':
        return (
          <div className={`${className} relative overflow-hidden rounded-sm`}>
            <div className="h-1/2 w-full" style={{ backgroundColor: colors.top }} />
            <div className="h-1/2 w-full" style={{ backgroundColor: colors.bottom }} />
            {/* Синій трикутник зліва */}
            <div className="absolute left-0 top-0 w-0 h-0" 
                 style={{ 
                   borderTop: `${className.includes('h-4') ? '16px' : '12px'} solid #11457E`,
                   borderRight: `${className.includes('w-6') ? '24px' : '18px'} solid transparent`,
                   borderBottom: `${className.includes('h-4') ? '16px' : '12px'} solid #11457E`
                 }} />
            {showCode && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-white bg-black/50 px-1 rounded backdrop-blur-sm">
                  {countryCode}
                </span>
              </div>
            )}
          </div>
        );

      default:
        return (
          <div className={`${className} relative overflow-hidden rounded-sm bg-gray-300 flex items-center justify-center`}>
            <span className="text-xs font-bold text-gray-600">{countryCode}</span>
          </div>
        );
    }
  };

  return renderFlag();
};

export default CountryFlag;