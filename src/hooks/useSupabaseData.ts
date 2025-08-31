import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

// Generic hook for fetching data with auth
export const useSupabaseData = <T>(
  table: string,
  select: string = '*',
  filters?: Record<string, any>,
  dependencies: any[] = []
) => {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setData([]);
      setLoading(false);
      return;
    }

    fetchData();
  }, [user, ...dependencies]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase.from(table).select(select);

      // Apply filters
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            query = query.eq(key, value);
          }
        });
      }

      const { data: result, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      setData(result || []);
    } catch (err: any) {
      setError(err.message);
      console.error(`Error fetching ${table}:`, err);
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => {
    fetchData();
  };

  return { data, loading, error, refetch };
};

// Specific hooks for different data types
export const useUserTickets = () => {
  const { user } = useAuth();
  return useSupabaseData<any>(
    'transport_tickets',
    '*',
    { user_id: user?.id, status: 'active' },
    [user?.id]
  );
};

export const useUserParkingPayments = () => {
  const { user } = useAuth();
  return useSupabaseData<any>(
    'parking_payments',
    '*',
    { user_id: user?.id, status: 'active' },
    [user?.id]
  );
};

export const useUserUtilityBills = () => {
  const { user } = useAuth();
  return useSupabaseData<any>(
    'utility_bills',
    '*',
    { user_id: user?.id },
    [user?.id]
  );
};

export const useActivePetitions = () => {
  return useSupabaseData<any>(
    'petitions',
    '*, user_profiles!petitions_author_id_fkey(full_name)',
    { status: 'active' }
  );
};

export const useMapLocations = (type?: string) => {
  return useSupabaseData<any>(
    'map_locations',
    '*',
    type ? { type, status: 'active' } : { status: 'active' },
    [type]
  );
};

// Real-time data hooks
export const useRealtimeData = <T>(
  table: string,
  select: string = '*',
  filters?: Record<string, any>
) => {
  const { data, loading, error, refetch } = useSupabaseData<T>(table, select, filters);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`realtime-${table}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table,
      }, () => {
        refetch();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, table]);

  return { data, loading, error, refetch };
};

// User profile management
export const useUserProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user!.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  return { profile, loading, refetch: fetchProfile };
};

// Vehicle management
export const useUserVehicles = () => {
  const { user } = useAuth();
  return useSupabaseData<any>(
    'user_vehicles',
    '*',
    { user_id: user?.id },
    [user?.id]
  );
};

// Payment methods management
export const useUserPaymentMethods = () => {
  const { user } = useAuth();
  return useSupabaseData<any>(
    'user_payment_methods',
    '*',
    { user_id: user?.id },
    [user?.id]
  );
};

// Documents management
export const useUserDocuments = () => {
  const { user } = useAuth();
  return useSupabaseData<any>(
    'user_documents',
    '*',
    { user_id: user?.id },
    [user?.id]
  );
};

// Social statuses
export const useSocialStatuses = () => {
  return useSupabaseData<any>(
    'social_statuses',
    '*',
    { is_active: true }
  );
};

export const useUserSocialStatuses = () => {
  const { user } = useAuth();
  return useSupabaseData<any>(
    'user_social_statuses',
    '*, social_statuses(*)',
    { user_id: user?.id },
    [user?.id]
  );
};

// Discount cards
export const useUserDiscountCards = () => {
  const { user } = useAuth();
  return useSupabaseData<any>(
    'user_discount_cards',
    '*',
    { user_id: user?.id, is_active: true },
    [user?.id]
  );
};

// Car brands from Supabase
export const useCarBrands = () => {
  return useSupabaseData<any>(
    'car_brands',
    '*',
    {},
    []
  );
};

// System settings
export const useSystemSettings = () => {
  return useSupabaseData<any>(
    'system_settings',
    '*',
    {},
    []
  );
};

// App assets
export const useAppAssets = (category?: string, type?: string) => {
  const filters: Record<string, any> = { is_active: true };
  if (category) filters.category = category;
  if (type) filters.type = type;
  
  return useSupabaseData<any>(
    'app_assets',
    '*',
    filters,
    [category, type]
  );
};

// User notification settings
export const useUserNotificationSettings = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setSettings(null);
      setLoading(false);
      return;
    }

    fetchSettings();
  }, [user]);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('user_notification_settings')
        .select('*')
        .eq('user_id', user!.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      // If no settings exist, create default ones
      if (!data) {
        const { data: newSettings, error: createError } = await supabase
          .from('user_notification_settings')
          .insert({
            user_id: user!.id,
            parking_expiry: true,
            ticket_expiry: true,
            city_updates: true,
            system_maintenance: true,
            emergency_alerts: true,
            petition_updates: false,
            payment_confirmations: true,
          })
          .select()
          .single();

        if (createError) throw createError;
        setSettings(newSettings);
      } else {
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching notification settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (key: string, value: any) => {
    if (!user) return { error: new Error('User not authenticated') };

    try {
      const { data, error } = await supabase
        .from('user_notification_settings')
        .update({ [key]: value })
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;

      setSettings(data);
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error };
    }
  };

  return { settings, loading, updateSetting, refetch: fetchSettings };
};