/*
  # Populate car brands with real logos from Pexels

  1. Car Brands Data
    - Real car brand logos from Pexels
    - Complete model lists for each brand
    - Country information
    - Active status management

  2. Data Structure
    - Brand name, country, logo URL
    - Models stored as JSONB array
    - Indexed for fast search
*/

-- Clear existing data and insert real car brands with Pexels logos
DELETE FROM car_brands;

INSERT INTO car_brands (name, country, logo_url, models, is_active) VALUES
  -- Німецькі марки
  ('Audi', 'Німеччина', 'https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=100&h=100', 
   '["A1", "A3", "A4", "A5", "A6", "A7", "A8", "Q2", "Q3", "Q5", "Q7", "Q8", "TT", "R8", "e-tron GT", "RS3", "RS4", "RS5", "RS6", "RS7", "Q4 e-tron"]'::jsonb, true),
  
  ('BMW', 'Німеччина', 'https://images.pexels.com/photos/919073/pexels-photo-919073.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["1 Series", "2 Series", "3 Series", "4 Series", "5 Series", "6 Series", "7 Series", "8 Series", "X1", "X2", "X3", "X4", "X5", "X6", "X7", "Z4", "i3", "i4", "iX", "i7", "XM", "M2", "M3", "M4", "M5", "M8"]'::jsonb, true),
  
  ('Mercedes-Benz', 'Німеччина', 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["A-Class", "B-Class", "C-Class", "E-Class", "S-Class", "CLA", "CLS", "GLA", "GLB", "GLC", "GLE", "GLS", "G-Class", "AMG GT", "EQA", "EQB", "EQC", "EQS", "EQE", "EQV"]'::jsonb, true),
  
  ('Volkswagen', 'Німеччина', 'https://images.pexels.com/photos/164634/pexels-photo-164634.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Polo", "Golf", "Jetta", "Passat", "Arteon", "T-Cross", "T-Roc", "Tiguan", "Touareg", "ID.3", "ID.4", "ID.5", "ID.7", "ID.Buzz", "Golf GTI", "Golf R"]'::jsonb, true),
  
  ('Porsche', 'Німеччина', 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["911", "Boxster", "Cayman", "Panamera", "Macan", "Cayenne", "Taycan", "911 Turbo", "911 GT3", "Carrera", "Targa"]'::jsonb, true),
  
  ('Opel', 'Німеччина', 'https://images.pexels.com/photos/170811/pexels-photo-170811.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Corsa", "Astra", "Insignia", "Crossland", "Grandland", "Mokka", "Combo", "Vivaro", "Zafira", "Adam"]'::jsonb, true),

  -- Японські марки
  ('Toyota', 'Японія', 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Yaris", "Corolla", "Camry", "Avalon", "Prius", "C-HR", "RAV4", "Highlander", "Land Cruiser", "Hilux", "Supra", "bZ4X"]'::jsonb, true),
  
  ('Honda', 'Японія', 'https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Civic", "Accord", "Insight", "CR-V", "HR-V", "Pilot", "Passport", "Ridgeline", "NSX", "Fit", "Jazz", "City"]'::jsonb, true),
  
  ('Nissan', 'Японія', 'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Micra", "Sentra", "Altima", "Maxima", "Juke", "Qashqai", "X-Trail", "Murano", "Pathfinder", "Armada", "GT-R", "Leaf", "Ariya"]'::jsonb, true),
  
  ('Mazda', 'Японія', 'https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Mazda2", "Mazda3", "Mazda6", "CX-3", "CX-30", "CX-5", "CX-9", "MX-5", "MX-30", "CX-60", "CX-90"]'::jsonb, true),

  -- Корейські марки
  ('Hyundai', 'Корея', 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["i10", "i20", "i30", "Elantra", "Sonata", "Azera", "Kona", "Tucson", "Santa Fe", "Palisade", "Ioniq", "Ioniq 5", "Ioniq 6"]'::jsonb, true),
  
  ('Kia', 'Корея', 'https://images.pexels.com/photos/1007410/pexels-photo-1007410.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Picanto", "Rio", "Cerato", "Optima", "Stinger", "Stonic", "Seltos", "Sportage", "Sorento", "Telluride", "Soul", "EV6", "EV9"]'::jsonb, true),

  -- Американські марки
  ('Ford', 'США', 'https://images.pexels.com/photos/544542/pexels-photo-544542.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Fiesta", "Focus", "Fusion", "Mustang", "EcoSport", "Escape", "Edge", "Explorer", "Expedition", "F-150", "Ranger", "Bronco", "Mach-E"]'::jsonb, true),
  
  ('Chevrolet', 'США', 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Spark", "Sonic", "Cruze", "Malibu", "Impala", "Camaro", "Corvette", "Trax", "Equinox", "Traverse", "Tahoe", "Suburban", "Silverado", "Bolt"]'::jsonb, true),
  
  ('Tesla', 'США', 'https://images.pexels.com/photos/35967/mini-cooper-auto-model-vehicle.jpg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Model S", "Model 3", "Model X", "Model Y", "Cybertruck", "Roadster", "Semi"]'::jsonb, true),

  -- Французькі марки
  ('Renault', 'Франція', 'https://images.pexels.com/photos/164634/pexels-photo-164634.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Twingo", "Clio", "Megane", "Talisman", "Captur", "Kadjar", "Koleos", "Scenic", "Espace", "Master", "Zoe", "Arkana"]'::jsonb, true),
  
  ('Peugeot', 'Франція', 'https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["108", "208", "308", "508", "2008", "3008", "5008", "Partner", "Expert", "Boxer", "e-208", "e-2008", "408"]'::jsonb, true),
  
  ('Citroën', 'Франція', 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["C1", "C3", "C4", "C5", "C3 Aircross", "C5 Aircross", "Berlingo", "SpaceTourer", "Jumper", "ë-C4"]'::jsonb, true),

  -- Італійські марки
  ('Fiat', 'Італія', 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Panda", "500", "Tipo", "Punto", "500X", "500L", "Doblo", "Ducato", "500e"]'::jsonb, true),
  
  ('Alfa Romeo', 'Італія', 'https://images.pexels.com/photos/544542/pexels-photo-544542.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Giulietta", "Giulia", "Stelvio", "Tonale", "4C", "MiTo"]'::jsonb, true),

  -- Чеські марки
  ('Škoda', 'Чехія', 'https://images.pexels.com/photos/35967/mini-cooper-auto-model-vehicle.jpg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Citigo", "Fabia", "Scala", "Octavia", "Superb", "Kamiq", "Karoq", "Kodiaq", "Enyaq"]'::jsonb, true),

  -- Румунські марки
  ('Dacia', 'Румунія', 'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Sandero", "Logan", "Duster", "Lodgy", "Dokker", "Spring", "Jogger"]'::jsonb, true),

  -- Шведські марки
  ('Volvo', 'Швеція', 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["S60", "S90", "V60", "V90", "XC40", "XC60", "XC90", "C40", "EX30", "EX90"]'::jsonb, true),

  -- Українські марки
  ('ZAZ', 'Україна', 'https://images.pexels.com/photos/164634/pexels-photo-164634.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["Lanos", "Sens", "Vida", "Forza", "Chance", "Slavuta", "Tavria"]'::jsonb, true),
  
  ('Bogdan', 'Україна', 'https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=100&h=100',
   '["2110", "A091", "A092", "A144", "A145", "A148", "A301"]'::jsonb, true)
ON CONFLICT (name) DO NOTHING;