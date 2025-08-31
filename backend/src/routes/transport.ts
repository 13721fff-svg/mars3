import express from 'express';
import QRCode from 'qrcode';
import { supabase } from '../server';
import { authenticateToken } from '../middleware/auth';
import { validateTicketPurchase, validateParkingPayment } from '../validators/transport';

const router = express.Router();

// Generate QR ticket
router.post('/tickets', authenticateToken, validateTicketPurchase, async (req, res) => {
  try {
    const { type, price } = req.body;
    const userId = req.user.id;
    
    const expiresAt = new Date(Date.now() + 3600000).toISOString(); // 1 hour
    
    // Create ticket in database
    const { data: ticket, error } = await supabase
      .from('transport_tickets')
      .insert({
        user_id: userId,
        type,
        price,
        expires_at: expiresAt,
        qr_code: 'pending',
      })
      .select()
      .single();

    if (error) throw error;

    // Generate QR code
    const qrData = {
      id: ticket.id,
      type,
      price,
      expiresAt,
      userId,
    };

    const qrCodeUrl = await QRCode.toDataURL(JSON.stringify(qrData), {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      width: 256,
    });

    // Update ticket with QR code
    const { error: updateError } = await supabase
      .from('transport_tickets')
      .update({ qr_code: qrCodeUrl })
      .eq('id', ticket.id);

    if (updateError) throw updateError;

    // Send notification
    await supabase.from('notifications').insert({
      user_id: userId,
      title: 'QR-квиток створено',
      message: `Ваш квиток на ${type} готовий до використання`,
      type: 'success',
      module: 'transport',
    });

    res.json({
      success: true,
      ticket: {
        ...ticket,
        qr_code: qrCodeUrl,
      },
    });
  } catch (error: any) {
    console.error('Error creating ticket:', error);
    res.status(500).json({
      error: {
        message: 'Failed to create ticket',
        details: error.message,
      },
    });
  }
});

// Get user tickets
router.get('/tickets', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const { data: tickets, error } = await supabase
      .from('transport_tickets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      tickets: tickets || [],
    });
  } catch (error: any) {
    console.error('Error fetching tickets:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch tickets',
        details: error.message,
      },
    });
  }
});

// Create parking payment
router.post('/parking', authenticateToken, validateParkingPayment, async (req, res) => {
  try {
    const { zone, licensePlate, durationHours, amount } = req.body;
    const userId = req.user.id;
    
    const expiresAt = new Date(Date.now() + durationHours * 3600000).toISOString();
    
    const { data: payment, error } = await supabase
      .from('parking_payments')
      .insert({
        user_id: userId,
        zone,
        license_plate: licensePlate,
        duration_hours: durationHours,
        amount,
        expires_at: expiresAt,
      })
      .select()
      .single();

    if (error) throw error;

    // Send notification
    await supabase.from('notifications').insert({
      user_id: userId,
      title: 'Паркування оплачено',
      message: `Оплата за ${licensePlate} в зоні ${zone} активна до ${new Date(expiresAt).toLocaleString('uk-UA')}`,
      type: 'success',
      module: 'transport',
    });

    res.json({
      success: true,
      payment,
    });
  } catch (error: any) {
    console.error('Error creating parking payment:', error);
    res.status(500).json({
      error: {
        message: 'Failed to create parking payment',
        details: error.message,
      },
    });
  }
});

// Validate QR code
router.post('/validate-qr', authenticateToken, async (req, res) => {
  try {
    const { qrData } = req.body;
    
    const ticketData = JSON.parse(qrData);
    
    const { data: ticket, error } = await supabase
      .from('transport_tickets')
      .select('*')
      .eq('id', ticketData.id)
      .eq('status', 'active')
      .single();

    if (error || !ticket) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired ticket',
      });
    }

    const isExpired = new Date() > new Date(ticket.expires_at);
    if (isExpired) {
      // Mark as expired
      await supabase
        .from('transport_tickets')
        .update({ status: 'expired' })
        .eq('id', ticket.id);
      
      return res.status(400).json({
        success: false,
        error: 'Ticket has expired',
      });
    }

    res.json({
      success: true,
      ticket,
      valid: true,
    });
  } catch (error: any) {
    console.error('Error validating QR code:', error);
    res.status(400).json({
      success: false,
      error: 'Invalid QR code format',
    });
  }
});

export default router;