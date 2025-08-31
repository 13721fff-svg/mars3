import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl || 'https://your-project.supabase.co';
const supabaseKey = Constants.expoConfig?.extra?.supabaseAnonKey || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseKey);