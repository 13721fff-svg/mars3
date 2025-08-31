export interface CarBrand {
  name: string;
  logo: string;
  models: string[];
  country: string;
}

// Fallback data - will be replaced by Supabase data
export const fallbackCarBrands: CarBrand[] = [
  // Німецькі марки
  {
    name: 'Audi',
    logo: 'https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Німеччина',
    models: ['A1', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'Q2', 'Q3', 'Q5', 'Q7', 'Q8', 'TT', 'R8', 'e-tron GT', 'RS3', 'RS4', 'RS5', 'RS6', 'RS7', 'Q4 e-tron']
  },
  {
    name: 'BMW',
    logo: 'https://images.pexels.com/photos/919073/pexels-photo-919073.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Німеччина',
    models: ['1 Series', '2 Series', '3 Series', '4 Series', '5 Series', '6 Series', '7 Series', '8 Series', 'X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'Z4', 'i3', 'i4', 'iX', 'i7', 'XM', 'M2', 'M3', 'M4', 'M5', 'M8']
  },
  {
    name: 'Mercedes-Benz',
    logo: 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Німеччина',
    models: ['A-Class', 'B-Class', 'C-Class', 'E-Class', 'S-Class', 'CLA', 'CLS', 'GLA', 'GLB', 'GLC', 'GLE', 'GLS', 'G-Class', 'AMG GT', 'EQA', 'EQB', 'EQC', 'EQS', 'EQE', 'EQV', 'AMG C63', 'AMG E63', 'AMG S63']
  },
  {
    name: 'Volkswagen',
    logo: 'https://images.pexels.com/photos/164634/pexels-photo-164634.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Німеччина',
    models: ['Polo', 'Golf', 'Jetta', 'Passat', 'Arteon', 'T-Cross', 'T-Roc', 'Tiguan', 'Touareg', 'ID.3', 'ID.4', 'ID.5', 'ID.7', 'ID.Buzz', 'Golf GTI', 'Golf R', 'Touran', 'Sharan']
  },
  {
    name: 'Porsche',
    logo: 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Німеччина',
    models: ['911', 'Boxster', 'Cayman', 'Panamera', 'Macan', 'Cayenne', 'Taycan', '911 Turbo', '911 GT3', 'Carrera', 'Targa']
  },
  {
    name: 'Opel',
    logo: 'https://images.pexels.com/photos/170811/pexels-photo-170811.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Німеччина',
    models: ['Corsa', 'Astra', 'Insignia', 'Crossland', 'Grandland', 'Mokka', 'Combo', 'Vivaro', 'Zafira', 'Adam']
  },

  // Японські марки
  {
    name: 'Toyota',
    logo: 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Японія',
    models: ['Yaris', 'Corolla', 'Camry', 'Avalon', 'Prius', 'C-HR', 'RAV4', 'Highlander', 'Land Cruiser', 'Hilux', 'Supra', 'bZ4X', 'Aygo', 'Verso', 'Auris', 'Avensis', 'Sienna', 'Sequoia', 'Tundra', '4Runner']
  },
  {
    name: 'Honda',
    logo: 'https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Японія',
    models: ['Civic', 'Accord', 'Insight', 'CR-V', 'HR-V', 'Pilot', 'Passport', 'Ridgeline', 'NSX', 'Fit', 'Jazz', 'City', 'BR-V', 'Odyssey', 'Element']
  },
  {
    name: 'Nissan',
    logo: 'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Японія',
    models: ['Micra', 'Sentra', 'Altima', 'Maxima', 'Juke', 'Qashqai', 'X-Trail', 'Murano', 'Pathfinder', 'Armada', 'GT-R', 'Leaf', 'Ariya', 'Note', 'Tiida', 'Teana', 'Patrol', '370Z', 'Frontier']
  },
  {
    name: 'Mazda',
    logo: 'https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Японія',
    models: ['Mazda2', 'Mazda3', 'Mazda6', 'CX-3', 'CX-30', 'CX-5', 'CX-9', 'MX-5', 'MX-30', 'CX-60', 'CX-90', 'RX-8', 'Tribute']
  },
  {
    name: 'Subaru',
    logo: 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Японія',
    models: ['Impreza', 'Legacy', 'Outback', 'Forester', 'Ascent', 'WRX', 'BRZ', 'Solterra', 'XV', 'Tribeca', 'Baja']
  },
  {
    name: 'Mitsubishi',
    logo: 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Японія',
    models: ['Mirage', 'Lancer', 'Eclipse Cross', 'Outlander', 'Pajero', 'L200', 'ASX', 'Galant', 'Montero', 'Endeavor']
  },
  {
    name: 'Suzuki',
    logo: 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Японія',
    models: ['Swift', 'Baleno', 'Vitara', 'S-Cross', 'Jimny', 'Ignis', 'Alto', 'Celerio', 'Ertiga', 'XL7', 'Grand Vitara']
  },
  {
    name: 'Lexus',
    logo: 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Японія',
    models: ['IS', 'ES', 'GS', 'LS', 'RC', 'LC', 'UX', 'NX', 'RX', 'GX', 'LX', 'LFA', 'CT', 'SC', 'LFA']
  },
  {
    name: 'Infiniti',
    logo: 'https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Японія',
    models: ['Q30', 'Q50', 'Q60', 'Q70', 'QX30', 'QX50', 'QX60', 'QX70', 'QX80', 'G35', 'G37', 'M35', 'M45']
  },
  {
    name: 'Acura',
    logo: 'https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Японія',
    models: ['ILX', 'TLX', 'RLX', 'RDX', 'MDX', 'NSX', 'TSX', 'TL', 'RL', 'ZDX']
  },

  // Корейські марки
  {
    name: 'Hyundai',
    logo: 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Корея',
    models: ['i10', 'i20', 'i30', 'Elantra', 'Sonata', 'Azera', 'Kona', 'Tucson', 'Santa Fe', 'Palisade', 'Ioniq', 'Ioniq 5', 'Ioniq 6', 'Veloster', 'Genesis', 'Accent', 'Venue', 'Nexo']
  },
  {
    name: 'Kia',
    logo: 'https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Корея',
    models: ['Picanto', 'Rio', 'Cerato', 'Optima', 'Stinger', 'Stonic', 'Seltos', 'Sportage', 'Sorento', 'Telluride', 'Soul', 'EV6', 'EV9', 'Forte', 'Cadenza', 'Niro', 'Carnival']
  },
  {
    name: 'Genesis',
    logo: 'https://images.pexels.com/photos/544542/pexels-photo-544542.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Корея',
    models: ['G70', 'G80', 'G90', 'GV60', 'GV70', 'GV80', 'Electrified G80', 'Electrified GV70']
  },

  // Американські марки
  {
    name: 'Ford',
    logo: 'https://images.pexels.com/photos/544542/pexels-photo-544542.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'США',
    models: ['Fiesta', 'Focus', 'Fusion', 'Mustang', 'EcoSport', 'Escape', 'Edge', 'Explorer', 'Expedition', 'F-150', 'Ranger', 'Bronco', 'Mach-E', 'Transit', 'Maverick', 'Super Duty', 'Mustang Mach-E']
  },
  {
    name: 'Chevrolet',
    logo: 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'США',
    models: ['Spark', 'Sonic', 'Cruze', 'Malibu', 'Impala', 'Camaro', 'Corvette', 'Trax', 'Equinox', 'Traverse', 'Tahoe', 'Suburban', 'Silverado', 'Bolt', 'Blazer', 'Colorado', 'Express']
  },
  {
    name: 'Tesla',
    logo: 'https://images.pexels.com/photos/35967/mini-cooper-auto-model-vehicle.jpg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'США',
    models: ['Model S', 'Model 3', 'Model X', 'Model Y', 'Cybertruck', 'Roadster', 'Semi']
  },
  {
    name: 'Cadillac',
    logo: 'https://images.pexels.com/photos/544542/pexels-photo-544542.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'США',
    models: ['ATS', 'CTS', 'CT4', 'CT5', 'CT6', 'XT4', 'XT5', 'XT6', 'Escalade', 'Lyriq', 'Celestiq', 'SRX', 'XTS']
  },
  {
    name: 'Jeep',
    logo: 'https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'США',
    models: ['Renegade', 'Compass', 'Cherokee', 'Grand Cherokee', 'Wrangler', 'Gladiator', 'Grand Wagoneer', 'Wagoneer', 'Avenger', 'Commander']
  },
  {
    name: 'Dodge',
    logo: 'https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'США',
    models: ['Charger', 'Challenger', 'Durango', 'Journey', 'Ram 1500', 'Ram 2500', 'Ram 3500', 'Viper', 'Dart']
  },
  {
    name: 'Lincoln',
    logo: 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'США',
    models: ['MKZ', 'Continental', 'MKC', 'Corsair', 'Nautilus', 'Aviator', 'Navigator', 'MKX', 'MKS', 'Town Car']
  },

  // Французькі марки
  {
    name: 'Renault',
    logo: 'https://images.pexels.com/photos/164634/pexels-photo-164634.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Франція',
    models: ['Twingo', 'Clio', 'Megane', 'Talisman', 'Captur', 'Kadjar', 'Koleos', 'Scenic', 'Espace', 'Master', 'Zoe', 'Arkana', 'Austral', 'Kangoo', 'Trafic']
  },
  {
    name: 'Peugeot',
    logo: 'https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Франція',
    models: ['108', '208', '308', '508', '2008', '3008', '5008', 'Partner', 'Expert', 'Boxer', 'e-208', 'e-2008', '408', 'Rifter', 'Traveller']
  },
  {
    name: 'Citroën',
    logo: 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Франція',
    models: ['C1', 'C3', 'C4', 'C5', 'C3 Aircross', 'C5 Aircross', 'Berlingo', 'SpaceTourer', 'Jumper', 'ë-C4', 'C4 Cactus', 'C4 Picasso', 'Grand C4 Picasso']
  },
  {
    name: 'DS',
    logo: 'https://images.pexels.com/photos/35967/mini-cooper-auto-model-vehicle.jpg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Франція',
    models: ['DS 3', 'DS 4', 'DS 7', 'DS 9', 'DS 3 Crossback', 'DS 4 Crossback']
  },

  // Італійські марки
  {
    name: 'Fiat',
    logo: 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Італія',
    models: ['Panda', '500', 'Tipo', 'Punto', '500X', '500L', 'Doblo', 'Ducato', '500e', 'Bravo', 'Linea', 'Freemont', 'Qubo']
  },
  {
    name: 'Alfa Romeo',
    logo: 'https://images.pexels.com/photos/544542/pexels-photo-544542.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Італія',
    models: ['Giulietta', 'Giulia', 'Stelvio', 'Tonale', '4C', 'MiTo', '159', '166', 'Spider', 'Brera', 'GT']
  },
  {
    name: 'Ferrari',
    logo: 'https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Італія',
    models: ['488', 'F8', 'SF90', 'Roma', 'Portofino', 'GTC4Lusso', 'LaFerrari', '812', 'F12', '458', 'California', 'FF', 'Enzo']
  },
  {
    name: 'Lamborghini',
    logo: 'https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Італія',
    models: ['Huracán', 'Aventador', 'Urus', 'Revuelto', 'Gallardo', 'Murciélago', 'Diablo', 'Countach']
  },
  {
    name: 'Maserati',
    logo: 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Італія',
    models: ['Ghibli', 'Quattroporte', 'Levante', 'MC20', 'GranTurismo', 'GranCabrio', 'Grecale']
  },

  // Британські марки
  {
    name: 'Aston Martin',
    logo: 'https://images.pexels.com/photos/164634/pexels-photo-164634.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Великобританія',
    models: ['Vantage', 'DB11', 'DBS', 'DBX', 'Valkyrie', 'DB9', 'Vanquish', 'Rapide', 'Virage']
  },
  {
    name: 'Bentley',
    logo: 'https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Великобританія',
    models: ['Continental', 'Flying Spur', 'Bentayga', 'Mulsanne', 'Azure', 'Brooklands', 'Arnage']
  },
  {
    name: 'Rolls-Royce',
    logo: 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Великобританія',
    models: ['Ghost', 'Phantom', 'Wraith', 'Dawn', 'Cullinan', 'Spectre', 'Silver Shadow', 'Silver Spirit']
  },
  {
    name: 'Jaguar',
    logo: 'https://images.pexels.com/photos/35967/mini-cooper-auto-model-vehicle.jpg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Великобританія',
    models: ['XE', 'XF', 'XJ', 'F-Type', 'E-Pace', 'F-Pace', 'I-Pace', 'S-Type', 'X-Type', 'XK', 'XKR']
  },
  {
    name: 'Land Rover',
    logo: 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Великобританія',
    models: ['Defender', 'Discovery', 'Discovery Sport', 'Range Rover Evoque', 'Range Rover Velar', 'Range Rover Sport', 'Range Rover', 'Freelander', 'LR2', 'LR3', 'LR4']
  },
  {
    name: 'Mini',
    logo: 'https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Великобританія',
    models: ['Cooper', 'Clubman', 'Countryman', 'Convertible', 'Electric', 'Paceman', 'Roadster', 'Coupe']
  },
  {
    name: 'McLaren',
    logo: 'https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Великобританія',
    models: ['570S', '720S', '765LT', 'Artura', 'GT', '650S', '675LT', 'P1', 'Senna', '600LT']
  },

  // Шведські марки
  {
    name: 'Volvo',
    logo: 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Швеція',
    models: ['S60', 'S90', 'V60', 'V90', 'XC40', 'XC60', 'XC90', 'C40', 'EX30', 'EX90', 'V40', 'V70', 'S80', 'XC70']
  },
  {
    name: 'Saab',
    logo: 'https://images.pexels.com/photos/164634/pexels-photo-164634.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Швеція',
    models: ['9-3', '9-5', '9-4X', '900', '9000', '99', '96']
  },
  {
    name: 'Koenigsegg',
    logo: 'https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Швеція',
    models: ['Agera', 'Regera', 'Jesko', 'Gemera', 'CCX', 'CCXR', 'One:1']
  },
  {
    name: 'Polestar',
    logo: 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Швеція',
    models: ['1', '2', '3', '4', '5', '6']
  },

  // Чеські марки
  {
    name: 'Škoda',
    logo: 'https://images.pexels.com/photos/35967/mini-cooper-auto-model-vehicle.jpg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Чехія',
    models: ['Citigo', 'Fabia', 'Scala', 'Octavia', 'Superb', 'Kamiq', 'Karoq', 'Kodiaq', 'Enyaq', 'Rapid', 'Yeti', 'Roomster']
  },

  // Румунські марки
  {
    name: 'Dacia',
    logo: 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Румунія',
    models: ['Sandero', 'Logan', 'Duster', 'Lodgy', 'Dokker', 'Spring', 'Jogger', 'Bigster']
  },

  // Іспанські марки
  {
    name: 'SEAT',
    logo: 'https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Іспанія',
    models: ['Ibiza', 'Leon', 'Ateca', 'Arona', 'Tarraco', 'Alhambra', 'Toledo', 'Altea', 'Exeo']
  },
  {
    name: 'Cupra',
    logo: 'https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Іспанія',
    models: ['Ateca', 'Leon', 'Formentor', 'Born', 'Tavascan', 'UrbanRebel']
  },

  // Китайські марки
  {
    name: 'Geely',
    logo: 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Китай',
    models: ['Emgrand', 'Coolray', 'Atlas', 'Tugella', 'Geometry A', 'Boyue', 'Xingyue', 'Icon']
  },
  {
    name: 'BYD',
    logo: 'https://images.pexels.com/photos/164634/pexels-photo-164634.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Китай',
    models: ['F3', 'G3', 'S6', 'Tang', 'Song', 'Qin', 'Han', 'Dolphin', 'Seal', 'Atto 3', 'Yuan Plus']
  },
  {
    name: 'Chery',
    logo: 'https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Китай',
    models: ['QQ', 'Tiggo', 'Arrizo', 'Exeed', 'Tiggo 2', 'Tiggo 3', 'Tiggo 4', 'Tiggo 7', 'Tiggo 8']
  },
  {
    name: 'Great Wall',
    logo: 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Китай',
    models: ['Haval H6', 'Haval F7', 'Wingle', 'Poer', 'Haval H2', 'Haval H4', 'Haval H9', 'Ora Good Cat']
  },
  {
    name: 'MG',
    logo: 'https://images.pexels.com/photos/35967/mini-cooper-auto-model-vehicle.jpg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Китай',
    models: ['3', '5', '6', 'HS', 'ZS', 'EHS', 'Marvel R', 'MG4', 'MG5', 'Cyberster']
  },
  {
    name: 'NIO',
    logo: 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Китай',
    models: ['ES6', 'ES8', 'EC6', 'ET7', 'ET5', 'EL7', 'EL6']
  },
  {
    name: 'Xpeng',
    logo: 'https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Китай',
    models: ['G3', 'P7', 'P5', 'G9', 'G6']
  },

  // Індійські марки
  {
    name: 'Tata',
    logo: 'https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Індія',
    models: ['Nano', 'Tiago', 'Tigor', 'Altroz', 'Nexon', 'Harrier', 'Safari', 'Indica', 'Indigo', 'Sumo', 'Aria']
  },
  {
    name: 'Mahindra',
    logo: 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Індія',
    models: ['KUV100', 'XUV300', 'Bolero', 'Scorpio', 'XUV500', 'XUV700', 'Thar', 'Xylo', 'Verito']
  },

  // Українські марки
  {
    name: 'ZAZ',
    logo: 'https://images.pexels.com/photos/164634/pexels-photo-164634.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Україна',
    models: ['Lanos', 'Sens', 'Vida', 'Forza', 'Chance', 'Slavuta', 'Tavria', 'Zaporozhets']
  },
  {
    name: 'Bogdan',
    logo: 'https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Україна',
    models: ['2110', 'A091', 'A092', 'A144', 'A145', 'A148', 'A301']
  },

  // Російські марки
  {
    name: 'Lada',
    logo: 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Росія',
    models: ['Granta', 'Vesta', 'XRAY', 'Largus', 'Niva', '4x4', 'Kalina', 'Priora', 'Samara', '2107', '2109', '2110', '2114', '2115']
  },
  {
    name: 'UAZ',
    logo: 'https://images.pexels.com/photos/35967/mini-cooper-auto-model-vehicle.jpg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'Росія',
    models: ['Patriot', 'Hunter', 'Pickup', 'Profi', '469', '452', 'Simbir']
  },

  // Інші марки
  {
    name: 'Rivian',
    logo: 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'США',
    models: ['R1T', 'R1S', 'EDV', 'R2T', 'R2S']
  },
  {
    name: 'Lucid',
    logo: 'https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
    country: 'США',
    models: ['Air Dream', 'Air Touring', 'Air Pure', 'Air Grand Touring', 'Gravity']
  }
];

// This will be replaced by Supabase data
export const carBrands = fallbackCarBrands;

export const licensePlateFormats = {
  ukraine: {
    name: 'Український стандарт',
    pattern: /^[A-Z]{2}\d{4}[A-Z]{2}$/,
    example: 'AA1234BB',
    description: 'Дві латинські букви, чотири цифри, дві латинські букви',
    maxLength: 8
  },
  international: {
    name: 'Міжнародний формат',
    pattern: /^[A-Z0-9\-\s]{3,15}$/,
    example: 'ABC-123',
    description: 'Латинські букви, цифри, дефіси та пробіли',
    maxLength: 15
  },
  personalized: {
    name: 'Персональний номер',
    pattern: /^[A-Z0-9\-\s]{1,15}$/,
    example: 'IVAN-01',
    description: 'Персональний номер (латинські букви, цифри)',
    maxLength: 15
  }
};

export const carColors = [
  { name: 'Білий', hex: '#FFFFFF', emoji: '⚪' },
  { name: 'Чорний', hex: '#000000', emoji: '⚫' },
  { name: 'Сірий', hex: '#808080', emoji: '🔘' },
  { name: 'Сріблястий', hex: '#C0C0C0', emoji: '✨' },
  { name: 'Червоний', hex: '#FF0000', emoji: '🔴' },
  { name: 'Синій', hex: '#0000FF', emoji: '🔵' },
  { name: 'Зелений', hex: '#008000', emoji: '🟢' },
  { name: 'Жовтий', hex: '#FFFF00', emoji: '🟡' },
  { name: 'Помаранчевий', hex: '#FFA500', emoji: '🟠' },
  { name: 'Фіолетовий', hex: '#800080', emoji: '🟣' },
  { name: 'Коричневий', hex: '#A52A2A', emoji: '🟤' },
  { name: 'Рожевий', hex: '#FFC0CB', emoji: '🩷' },
  { name: 'Золотий', hex: '#FFD700', emoji: '🟨' },
  { name: 'Бежевий', hex: '#F5F5DC', emoji: '🟫' },
  { name: 'Бордовий', hex: '#800000', emoji: '🔴' },
  { name: 'Темно-синій', hex: '#000080', emoji: '🔵' },
  { name: 'Темно-зелений', hex: '#006400', emoji: '🟢' },
  { name: 'Перламутровий', hex: '#E6E6FA', emoji: '✨' },
  { name: 'Матовий чорний', hex: '#2F2F2F', emoji: '⚫' },
  { name: 'Хамелеон', hex: '#4B0082', emoji: '🌈' },
];

export const getCarBrandLogo = (brandName: string): string => {
  const brand = carBrands.find(b => b.name === brandName);
  return brand?.logo || 'https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg?auto=compress&cs=tinysrgb&w=100&h=100';
};

export const getCarModels = (brandName: string): string[] => {
  const brand = carBrands.find(b => b.name === brandName);
  return brand?.models || [];
};

export const validateLicensePlate = (plate: string, format: keyof typeof licensePlateFormats): boolean => {
  const formatInfo = licensePlateFormats[format];
  return formatInfo.pattern.test(plate.toUpperCase());
};

export const formatLicensePlate = (plate: string, format: keyof typeof licensePlateFormats): string => {
  const cleaned = plate.toUpperCase().replace(/[^A-Z0-9\-\s]/g, '');
  
  if (format === 'ukraine') {
    // Формат: AA1234BB
    const letters1 = cleaned.slice(0, 2).replace(/[^A-Z]/g, '');
    const numbers = cleaned.slice(2, 6).replace(/[^0-9]/g, '');
    const letters2 = cleaned.slice(6, 8).replace(/[^A-Z]/g, '');
    return letters1 + numbers + letters2;
  }
  
  return cleaned.slice(0, licensePlateFormats[format].maxLength);
};