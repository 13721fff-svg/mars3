interface NotificationPayload {
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  userId?: string;
  module?: string;
  actionUrl?: string;
}

class NotificationService {
  private static instance: NotificationService;

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      return false;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  async sendLocalNotification(payload: NotificationPayload): Promise<void> {
    const hasPermission = await this.requestPermission();
    
    if (!hasPermission) {
      console.warn('Notification permission not granted');
      return;
    }

    const notification = new Notification(payload.title, {
      body: payload.message,
      icon: '/vite.svg',
      badge: '/vite.svg',
      tag: payload.module || 'mars-platform',
    });

    notification.onclick = () => {
      if (payload.actionUrl) {
        window.open(payload.actionUrl, '_blank');
      }
      notification.close();
    };

    // Auto close after 5 seconds
    setTimeout(() => {
      notification.close();
    }, 5000);
  }

  async sendToast(message: string, type: 'success' | 'error' | 'info' = 'info'): Promise<void> {
    // Simple toast implementation
    const toast = document.createElement('div');
    toast.className = `fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg text-white font-medium transform transition-all duration-300 ${
      type === 'success' ? 'bg-green-600' :
      type === 'error' ? 'bg-red-600' :
      'bg-blue-600'
    }`;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    // Animate in
    setTimeout(() => {
      toast.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 300);
    }, 3000);
  }

  // For future integration with Expo push notifications
  async registerPushToken(token: string, userId: string): Promise<void> {
    try {
      const { error } = await (await import('../lib/supabase')).supabase
        .from('user_profiles')
        .update({ push_token: token })
        .eq('id', userId);

      if (error) throw error;
    } catch (error) {
      console.error('Error registering push token:', error);
    }
  }
}

export const notificationService = NotificationService.getInstance();