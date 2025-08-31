import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Phone Auth helpers
export const signUpWithPhone = async (phone: string, fullName?: string) => {
  // Створюємо email на основі номера телефону
  const cleanPhone = phone.replace(/\D/g, '');
  const email = `p${cleanPhone}@phone.mars-platform.ua`;
  const password = `MARS2025_${cleanPhone}`;
  
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName || phone,
        phone: phone,
      },
      emailRedirectTo: undefined,
    },
  });
  
  // Створюємо або оновлюємо профіль користувача
  if (data.user) {
    try {
      const { error: profileError } = await supabase
        .from('user_profiles')
        .upsert({
          id: data.user.id,
          full_name: fullName || '',
          phone: phone,
          language: 'ua',
          role: 'user',
        }, {
          onConflict: 'id'
        });
      
      if (profileError) {
        console.warn('Profile creation failed:', profileError);
      }
    } catch (profileError) {
      console.warn('Profile upsert failed:', profileError);
    }
  }
  
  return { data, error };
};

export const signInWithPhone = async (phone: string) => {
  const cleanPhone = phone.replace(/\D/g, '');
  const email = `p${cleanPhone}@phone.mars-platform.ua`;
  const password = `MARS2025_${cleanPhone}`;
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  
  // Якщо користувач не існує, автоматично реєструємо його
  if (error && error.message.includes('Invalid login credentials')) {
    console.log('User not found, auto-registering...');
    return await signUpWithPhone(phone);
  }
  
  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser();
  return { user, error };
};

// Storage helpers
export const uploadFile = async (
  bucket: string,
  path: string,
  file: File,
  options?: { cacheControl?: string; upsert?: boolean }
) => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: options?.cacheControl || '3600',
      upsert: options?.upsert || false,
    });
  return { data, error };
};

export const downloadFile = async (bucket: string, path: string) => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .download(path);
  return { data, error };
};

export const getPublicUrl = (bucket: string, path: string) => {
  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);
  return data.publicUrl;
};

export const deleteFile = async (bucket: string, paths: string[]) => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .remove(paths);
  return { data, error };
};

// Database helpers with auth
export const createTransportTicket = async (ticketData: {
  type: 'bus' | 'metro' | 'tram';
  price: number;
  qr_code: string;
  expires_at: string;
}) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('transport_tickets')
    .insert({
      ...ticketData,
      user_id: user.id,
    })
    .select()
    .single();

  return { data, error };
};

export const createParkingPayment = async (parkingData: {
  zone: string;
  license_plate: string;
  duration_hours: number;
  amount: number;
  expires_at: string;
  location_lat?: number;
  location_lng?: number;
  vehicle_id?: string;
}) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('parking_payments')
    .insert({
      ...parkingData,
      user_id: user.id,
    })
    .select()
    .single();

  return { data, error };
};

export const createPetition = async (petitionData: {
  title: string;
  description: string;
  category: string;
  deadline: string;
  target_votes: number;
  image_url?: string;
}) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('petitions')
    .insert({
      ...petitionData,
      author_id: user.id,
    })
    .select()
    .single();

  return { data, error };
};

export const voteOnPetition = async (petitionId: string) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('petition_votes')
    .insert({
      petition_id: petitionId,
      user_id: user.id,
    })
    .select()
    .single();

  return { data, error };
};

export const getUserData = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, profile: null };

  const { data: profile, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return { user, profile, error };
};

export const updateUserProfile = async (updates: {
  full_name?: string;
  first_name?: string;
  last_name?: string;
  nickname?: string;
  phone?: string;
  date_of_birth?: string;
  language?: string;
  avatar_url?: string;
}) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('user_profiles')
    .update(updates)
    .eq('id', user.id)
    .select()
    .single();

  return { data, error };
};

// Vehicle management
export const createVehicle = async (vehicleData: {
  brand: string;
  model?: string;
  license_plate: string;
  color?: string;
  year?: number;
  is_primary?: boolean;
}) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  // If this is set as primary, unset all other primary vehicles
  if (vehicleData.is_primary) {
    await supabase
      .from('user_vehicles')
      .update({ is_primary: false })
      .eq('user_id', user.id);
  }

  const { data, error } = await supabase
    .from('user_vehicles')
    .insert({
      ...vehicleData,
      user_id: user.id,
    })
    .select()
    .single();

  return { data, error };
};

export const updateVehicle = async (vehicleId: string, updates: {
  brand?: string;
  model?: string;
  license_plate?: string;
  color?: string;
  year?: number;
  is_primary?: boolean;
}) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  // If this is set as primary, unset all other primary vehicles
  if (updates.is_primary) {
    await supabase
      .from('user_vehicles')
      .update({ is_primary: false })
      .eq('user_id', user.id);
  }

  const { data, error } = await supabase
    .from('user_vehicles')
    .update(updates)
    .eq('id', vehicleId)
    .eq('user_id', user.id)
    .select()
    .single();

  return { data, error };
};

export const deleteVehicle = async (vehicleId: string) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { error } = await supabase
    .from('user_vehicles')
    .delete()
    .eq('id', vehicleId)
    .eq('user_id', user.id);

  return { error };
};

// Payment methods management
export const createPaymentMethod = async (methodData: {
  card_number: string;
  card_holder_name: string;
  expiry_month: number;
  expiry_year: number;
  bank_name?: string;
  card_type: 'visa' | 'mastercard' | 'maestro' | 'american_express';
  is_primary?: boolean;
}) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  // If this is set as primary, unset all other primary methods
  if (methodData.is_primary) {
    await supabase
      .from('user_payment_methods')
      .update({ is_primary: false })
      .eq('user_id', user.id);
  }

  const { data, error } = await supabase
    .from('user_payment_methods')
    .insert({
      ...methodData,
      user_id: user.id,
    })
    .select()
    .single();

  return { data, error };
};

export const updatePaymentMethod = async (methodId: string, updates: {
  card_number?: string;
  card_holder_name?: string;
  expiry_month?: number;
  expiry_year?: number;
  bank_name?: string;
  card_type?: 'visa' | 'mastercard' | 'maestro' | 'american_express';
  is_primary?: boolean;
}) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  // If this is set as primary, unset all other primary methods
  if (updates.is_primary) {
    await supabase
      .from('user_payment_methods')
      .update({ is_primary: false })
      .eq('user_id', user.id);
  }

  const { data, error } = await supabase
    .from('user_payment_methods')
    .update(updates)
    .eq('id', methodId)
    .eq('user_id', user.id)
    .select()
    .single();

  return { data, error };
};

export const deletePaymentMethod = async (methodId: string) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { error } = await supabase
    .from('user_payment_methods')
    .delete()
    .eq('id', methodId)
    .eq('user_id', user.id);

  return { error };
};

// Document management
export const createDocument = async (documentData: {
  document_type: string;
  document_number?: string;
  issue_date?: string;
  expiry_date?: string;
  issuing_authority?: string;
  file_url?: string;
}) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('user_documents')
    .insert({
      ...documentData,
      user_id: user.id,
    })
    .select()
    .single();

  return { data, error };
};

export const updateDocument = async (documentId: string, updates: {
  document_type?: string;
  document_number?: string;
  issue_date?: string;
  expiry_date?: string;
  issuing_authority?: string;
  file_url?: string;
}) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('user_documents')
    .update(updates)
    .eq('id', documentId)
    .eq('user_id', user.id)
    .select()
    .single();

  return { data, error };
};

export const deleteDocument = async (documentId: string) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { error } = await supabase
    .from('user_documents')
    .delete()
    .eq('id', documentId)
    .eq('user_id', user.id);

  return { error };
};

// Social status management
export const addUserSocialStatus = async (statusId: string) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('user_social_statuses')
    .insert({
      user_id: user.id,
      status_id: statusId,
    })
    .select()
    .single();

  return { data, error };
};

export const removeUserSocialStatus = async (userStatusId: string) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { error } = await supabase
    .from('user_social_statuses')
    .delete()
    .eq('id', userStatusId)
    .eq('user_id', user.id);

  return { error };
};

// Admin functions for social statuses
export const createSocialStatus = async (statusData: {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  benefits?: string;
}) => {
  const { data, error } = await supabase
    .from('social_statuses')
    .insert(statusData)
    .select()
    .single();

  return { data, error };
};

export const updateSocialStatus = async (statusId: string, updates: {
  name?: string;
  description?: string;
  icon?: string;
  color?: string;
  benefits?: string;
  is_active?: boolean;
}) => {
  const { data, error } = await supabase
    .from('social_statuses')
    .update(updates)
    .eq('id', statusId)
    .select()
    .single();

  return { data, error };
};

export const deleteSocialStatus = async (statusId: string) => {
  const { error } = await supabase
    .from('social_statuses')
    .delete()
    .eq('id', statusId);

  return { error };
};

export const initializeStorageBuckets = async () => {
  const buckets = [
    { name: 'avatars', public: true },
    { name: 'documents', public: false },
    { name: 'qr-codes', public: true },
    { name: 'petition-images', public: true },
    { name: 'car-logos', public: true },
    { name: 'discount-cards', public: false },
    { name: 'vehicle-photos', public: false },
  ];

  for (const bucket of buckets) {
    const { error } = await supabase.storage.createBucket(bucket.name, {
      public: bucket.public,
      allowedMimeTypes: bucket.name === 'avatars' || bucket.name === 'petition-images' 
        ? ['image/png', 'image/jpeg', 'image/webp']
        : undefined,
      fileSizeLimit: bucket.name === 'documents' ? 10485760 : 5242880, // 10MB for docs, 5MB for images
    });

    if (error && !error.message.includes('already exists')) {
      console.error(`Error creating bucket ${bucket.name}:`, error);
    }
  }
};

// Car data management in Supabase
export const createCarBrand = async (brandData: {
  name: string;
  country: string;
  logo_url: string;
  models: string[];
}) => {
  const { data, error } = await supabase
    .from('car_brands')
    .insert(brandData)
    .select()
    .single();

  return { data, error };
};

export const getCarBrands = async () => {
  const { data, error } = await supabase
    .from('car_brands')
    .select('*')
    .order('name');

  return { data: data || [], error };
};

export const getCarModels = async (brandId: string) => {
  const { data, error } = await supabase
    .from('car_brands')
    .select('models')
    .eq('id', brandId)
    .single();

  return { data: data?.models || [], error };
};

// Discount cards management
export const createDiscountCard = async (cardData: {
  card_number: string;
  card_type: string;
  expires_at: string;
  digital_card_url?: string;
  social_status_id: string;
}) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('user_discount_cards')
    .insert({
      ...cardData,
      user_id: user.id,
    })
    .select()
    .single();

  return { data, error };
};

export const updateDiscountCard = async (cardId: string, updates: {
  card_number?: string;
  expires_at?: string;
  digital_card_url?: string;
}) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('user_discount_cards')
    .update(updates)
    .eq('id', cardId)
    .eq('user_id', user.id)
    .select()
    .single();

  return { data, error };
};

export const deleteDiscountCard = async (cardId: string) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { error } = await supabase
    .from('user_discount_cards')
    .delete()
    .eq('id', cardId)
    .eq('user_id', user.id);

  return { error };
};

// Map locations management
export const createMapLocation = async (locationData: {
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  address: string;
  description?: string;
  phone?: string;
  working_hours?: string;
  website?: string;
  capacity?: number;
}) => {
  const { data, error } = await supabase
    .from('map_locations')
    .insert(locationData)
    .select()
    .single();

  return { data, error };
};

export const updateMapLocation = async (locationId: string, updates: any) => {
  const { data, error } = await supabase
    .from('map_locations')
    .update(updates)
    .eq('id', locationId)
    .select()
    .single();

  return { data, error };
};

// Settings management
export const getSystemSettings = async () => {
  const { data, error } = await supabase
    .from('system_settings')
    .select('*');

  return { data: data || [], error };
};

export const updateSystemSetting = async (key: string, value: any) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('system_settings')
    .upsert({
      key,
      value: typeof value === 'string' ? value : JSON.stringify(value),
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  return { data, error };
};

// App assets management
export const getAppAsset = async (name: string) => {
  const { data, error } = await supabase
    .from('app_assets')
    .select('*')
    .eq('name', name)
    .eq('is_active', true)
    .single();

  return { data, error };
};

export const getAppAssets = async (category?: string, type?: string) => {
  let query = supabase
    .from('app_assets')
    .select('*')
    .eq('is_active', true);

  if (category) query = query.eq('category', category);
  if (type) query = query.eq('type', type);

  const { data, error } = await query.order('name');
  return { data: data || [], error };
};

export const createAppAsset = async (assetData: {
  name: string;
  type: string;
  category: string;
  file_url: string;
  file_path: string;
  mime_type: string;
  file_size?: number;
  alt_text: string;
  description?: string;
}) => {
  const { data, error } = await supabase
    .from('app_assets')
    .insert(assetData)
    .select()
    .single();

  return { data, error };
};

export const updateAppAsset = async (assetId: string, updates: any) => {
  const { data, error } = await supabase
    .from('app_assets')
    .update(updates)
    .eq('id', assetId)
    .select()
    .single();

  return { data, error };
};

// User notification settings
export const getUserNotificationSettings = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('user_notification_settings')
    .select('*')
    .eq('user_id', user.id)
    .single();

  return { data, error };
};

export const updateUserNotificationSettings = async (settings: any) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('user_notification_settings')
    .upsert({
      user_id: user.id,
      ...settings,
    }, {
      onConflict: 'user_id'
    })
    .select()
    .single();

  return { data, error };
};

// Real-time subscriptions
export const subscribeToUserNotifications = (userId: string, callback: (notification: any) => void) => {
  return supabase
    .channel('user-notifications')
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'notifications',
      filter: `user_id=eq.${userId}`,
    }, callback)
    .subscribe();
};

export const subscribeToTicketUpdates = (userId: string, callback: (ticket: any) => void) => {
  return supabase
    .channel('user-tickets')
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'transport_tickets',
      filter: `user_id=eq.${userId}`,
    }, callback)
    .subscribe();
};