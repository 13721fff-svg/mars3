import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

interface AdminContextType {
  isAdmin: boolean;
  isSuperAdmin: boolean;
  adminData: any;
  loading: boolean;
  checkAdminAccess: () => Promise<boolean>;
  logAdminAction: (action: string, details?: any) => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      checkAdminAccess();
    } else {
      setIsAdmin(false);
      setIsSuperAdmin(false);
      setAdminData(null);
      setLoading(false);
    }
  }, [user]);

  const checkAdminAccess = async (): Promise<boolean> => {
    if (!user) return false;

    try {
      setLoading(true);

      // Перевіряємо профіль користувача
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profileError) throw profileError;

      const hasAdminRole = profile?.role === 'admin' || profile?.role === 'super_admin';
      const hasSuperAdminRole = profile?.role === 'super_admin';

      setIsAdmin(hasAdminRole);
      setIsSuperAdmin(hasSuperAdminRole);

      if (hasAdminRole) {
        // Отримуємо дані адміністратора
        const { data: adminUser, error: adminError } = await supabase
          .from('admin_users')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (adminError && adminError.code !== 'PGRST116') {
          // Створюємо запис адміністратора, якщо його немає
          const { data: newAdmin, error: createError } = await supabase
            .from('admin_users')
            .insert({
              user_id: user.id,
              role: profile.role,
              permissions: profile.role === 'super_admin' ? ['all'] : ['read', 'write'],
            })
            .select()
            .single();

          if (createError) throw createError;
          setAdminData(newAdmin);
        } else {
          setAdminData(adminUser);
        }

        // Оновлюємо час останнього входу
        await supabase
          .from('admin_users')
          .update({ last_login: new Date().toISOString() })
          .eq('user_id', user.id);
      }

      return hasAdminRole;
    } catch (error) {
      console.error('Error checking admin access:', error);
      setIsAdmin(false);
      setIsSuperAdmin(false);
      setAdminData(null);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logAdminAction = async (action: string, details?: any) => {
    if (!isAdmin || !adminData) return;

    try {
      await supabase.from('audit_logs').insert({
        admin_id: adminData.id,
        action,
        new_values: details ? JSON.stringify(details) : null,
      });
    } catch (error) {
      console.error('Error logging admin action:', error);
    }
  };

  return (
    <AdminContext.Provider
      value={{
        isAdmin,
        isSuperAdmin,
        adminData,
        loading,
        checkAdminAccess,
        logAdminAction,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};