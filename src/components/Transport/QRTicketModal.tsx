import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, QrCode, Clock, MapPin } from 'lucide-react';
import { generateQRCode, TicketData } from '../../utils/qrGenerator';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { StorageService } from '../../services/storageService';

interface QRTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticketType: 'bus' | 'metro' | 'tram';
  price: number;
}

const QRTicketModal: React.FC<QRTicketModalProps> = ({
  isOpen,
  onClose,
  ticketType,
  price,
}) => {
  const { user } = useAuth();
  const [qrCode, setQRCode] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [ticket, setTicket] = useState<TicketData | null>(null);

  const generateTicket = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const expiresAt = new Date(Date.now() + 3600000).toISOString(); // 1 hour
      
      const { data, error } = await supabase
        .from('transport_tickets')
        .insert({
          user_id: user.id,
          type: ticketType,
          price,
          expires_at: expiresAt,
          qr_code: 'pending',
        })
        .select()
        .single();

      if (error) throw error;

      const ticketData: TicketData = {
        id: data.id,
        type: ticketType,
        price,
        expiresAt,
        userId: user.id,
      };

      const qrCodeUrl = await generateQRCode(ticketData);
      
      // Save QR code to storage
      const storageUrl = await StorageService.saveQRCode(qrCodeUrl, data.id);
      
      // Update ticket with QR code URL
      const { error: updateError } = await supabase
        .from('transport_tickets')
        .update({ qr_code: storageUrl || qrCodeUrl })
        .eq('id', data.id);

      if (updateError) throw updateError;

      // Create payment transaction
      await supabase.from('payment_transactions').insert({
        user_id: user.id,
        type: 'transport',
        reference_id: data.id,
        amount: price,
        status: 'completed',
        description: `QR-квиток ${ticketType}`,
      });

      setTicket(ticketData);
      setQRCode(storageUrl || qrCodeUrl);
    } catch (error: any) {
      alert('Помилка створення квитка: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && !ticket) {
      generateTicket();
    }
  }, [isOpen]);

  const downloadQR = () => {
    if (!qrCode) return;
    
    const link = document.createElement('a');
    link.href = qrCode;
    link.download = `ticket-${ticketType}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getTicketTypeLabel = (type: string) => {
    switch (type) {
      case 'bus': return 'Автобус';
      case 'metro': return 'Метро';
      case 'tram': return 'Трамвай';
      default: return type;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-2xl shadow-xl max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-xl font-semibold text-gray-900">QR-Квиток</h3>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6">
              {loading ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Генерація QR-квитка...</p>
                </div>
              ) : ticket && qrCode ? (
                <div className="text-center space-y-6">
                  <div className="bg-gray-50 rounded-xl p-6">
                    <img
                      src={qrCode}
                      alt="QR Code"
                      className="w-48 h-48 mx-auto mb-4"
                    />
                    <div className="space-y-2">
                      <p className="text-lg font-semibold text-gray-900">
                        {getTicketTypeLabel(ticketType)}
                      </p>
                      <p className="text-2xl font-bold text-green-600">{price} грн</p>
                    </div>
                  </div>

                  <div className="bg-blue-50 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center text-gray-600">
                        <Clock className="w-4 h-4 mr-2" />
                        Дійсний до:
                      </span>
                      <span className="font-medium">
                        {new Date(ticket.expiresAt).toLocaleString('uk-UA')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center text-gray-600">
                        <QrCode className="w-4 h-4 mr-2" />
                        ID квитка:
                      </span>
                      <span className="font-mono text-xs">{ticket.id.slice(0, 8)}...</span>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <button
                      onClick={downloadQR}
                      className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center space-x-2"
                    >
                      <Download className="w-5 h-5" />
                      <span>Завантажити</span>
                    </button>
                    <button
                      onClick={onClose}
                      className="flex-1 bg-gray-200 text-gray-800 py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                    >
                      Закрити
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-red-600">Помилка створення квитка</p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default QRTicketModal;