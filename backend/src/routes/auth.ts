import express from 'express';
import { supabase } from '../server';

const router = express.Router();

// Register user
router.post('/register', async (req, res) => {
  try {
    const { email, password, fullName } = req.body;

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: {
        full_name: fullName,
      },
      email_confirm: true,
    });

    if (error) throw error;

    // Create user profile
    const { error: profileError } = await supabase
      .from('user_profiles')
      .insert({
        id: data.user.id,
        full_name: fullName,
        role: 'user',
      });

    if (profileError) {
      console.warn('Profile creation failed:', profileError);
    }

    res.json({
      success: true,
      user: data.user,
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(400).json({
      error: {
        message: error.message || 'Registration failed',
      },
    });
  }
});

// Refresh session
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error) throw error;

    res.json({
      success: true,
      session: data.session,
    });
  } catch (error: any) {
    console.error('Token refresh error:', error);
    res.status(401).json({
      error: {
        message: 'Failed to refresh token',
      },
    });
  }
});

// Get user profile
router.get('/profile/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const { data: profile, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;

    res.json({
      success: true,
      profile,
    });
  } catch (error: any) {
    console.error('Profile fetch error:', error);
    res.status(404).json({
      error: {
        message: 'Profile not found',
      },
    });
  }
});

export default router;