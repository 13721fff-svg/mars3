const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

interface NotificationRequest {
  userIds?: string[];
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  module?: string;
  actionUrl?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { userIds, title, message, type, module, actionUrl }: NotificationRequest = await req.json();

    const { createClient } = await import('npm:@supabase/supabase-js@2');
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Insert notifications
    const notifications = userIds 
      ? userIds.map(userId => ({
          user_id: userId,
          title,
          message,
          type,
          module,
          action_url: actionUrl,
        }))
      : [{
          user_id: null, // Broadcast to all users
          title,
          message,
          type,
          module,
          action_url: actionUrl,
        }];

    const { error } = await supabase
      .from('notifications')
      .insert(notifications);

    if (error) throw error;

    // TODO: Send actual push notifications via Expo
    // This would integrate with Expo's push notification service
    
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Notifications sent successfully',
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      }
    );
  } catch (error) {
    console.error('Error sending notifications:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      }
    );
  }
});