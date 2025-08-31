import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, CreditCard, Users, Calendar, Clock, Ticket, 
  Star, AlertTriangle, CheckCircle, Plus, Minus 
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useUserPaymentMethods, useUserVehicles, useUserSocialStatuses } from '../../hooks/useSupabaseData';
import { createTransportTicket, supabase } from '../../lib/supabase';
import { notificationService } from '../../services/notificationService';
import { generateQRCode } from '../../utils/qrGenerator';

interface TicketPurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticketType: 'bus' | 'trolleybus' | 'marshrutka';
  price: number;
  onSuccess: () => void;
}

const TicketPurchaseModal: React.FC<TicketPurchaseModalProps> = ({
  isOpen,
  onClose,
  ticketType,
  price,
  onSuccess,
}) => {
  const { user } = useAuth();
  const { data: paymentMethods } = useUserPaymentMethods();
  const { data: socialStatuses } = useUserSocialStatuses();
  const [purchaseType, setPurchaseType] = useState<'single' | 'bulk' | 'discount'>('single');
  const [quantity, setQuantity] = useState(1);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [selectedDiscountCard, setSelectedDiscountCard] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const maxSingleTickets = 4;
  const maxBulkTickets = 20;
  const ticketValidityDays = 7;

  // Знижкові картки на основі соціальних статусів
  const discountCards = socialStatuses
    .filter(status => status.verified && status.social_statuses)
    .map(status => ({
      id: status.id,
      name: status.social_statuses.name,
      discount: getDiscountPercentage(status.social_statuses.name),
      expiresAt: getCardExpiryDate(status.created_at),
      icon: getStatusIcon(status.social_statuses.icon),
    }));

  function getDiscountPercentage(statusName: string): number {
    const discounts: Record<string, number> = {
      'Пенсійне посвідчення': 50,
      'Студентський квиток': 50,
      'Посвідчення особи з інвалідністю': 100,
      'Посвідчення УБД': 100,
      'Посвідчення ветерана': 100,
      'Посвідчення багатодітної сім\'ї': 30,
    };
    return discounts[statusName] || 0;
  }

  function getCardExpiryDate(createdAt: string): string {
    const created = new Date(createdAt);
    const expiry = new Date(created.getFullYear() + 1, created.getMonth(), created.getDate());
    return expiry.toISOString().split('T')[0];
  }

  function getStatusIcon(iconName: string): string {
    const icons: Record<string, string> = {
      'Users': '👥',
      'Shield': '🛡️',
      'Heart': '❤️',
      'Award': '🏆',
      'Baby': '👶',
      'GraduationCap': '🎓',
    };
    return icons[iconName] || '📋';
  }

  useEffect(() => {
    if (paymentMethods.length > 0) {
      const primaryMethod = paymentMethods.find(m => m.is_primary);
      setSelectedPaymentMethod(primaryMethod?.id || paymentMethods[0].id);
    }
  }, [paymentMethods]);

  const calculateTotal = () => {
    let basePrice = price * quantity;
    
    if (purchaseType === 'discount' && selectedDiscountCard) {
      const card = discountCards.find(c => c.id === selectedDiscountCard);
      if (card) {
        const discount = card.discount / 100;
        basePrice = basePrice * (1 - discount);
      }
    }
    
    return Math.round(basePrice * 100) / 100;
  };

  const getTicketTypeName = () => {
    switch (ticketType) {
      case 'bus': return 'Автобус';
      case 'trolleybus': return 'Тролейбус';
      case 'marshrutka': return 'Маршрутне таксі';
      default: return ticketType;
    }
  };

  const handlePurchase = async () => {
    if (!user) return;

    if (purchaseType !== 'discount' && !selectedPaymentMethod) {
      notificationService.sendToast('Оберіть спосіб оплати', 'error');
      return;
    }

    if (purchaseType === 'discount' && !selectedDiscountCard) {
      notificationService.sendToast('Оберіть пільгову картку', 'error');
      return;
    }

    setLoading(true);
    try {
      const expiresAt = new Date(Date.now() + ticketValidityDays * 24 * 60 * 60 * 1000).toISOString();
      const totalAmount = calculateTotal();

      // Створюємо квитки
      const tickets = [];
      for (let i = 0; i < quantity; i++) {
        const ticketData = {
          user_id: user.id,
          type: ticketType,
          price: purchaseType === 'discount' ? totalAmount / quantity : price,
          expires_at: expiresAt,
          qr_code: 'pending',
          purchase_type: purchaseType,
          discount_card_id: purchaseType === 'discount' ? selectedDiscountCard : null,
        };

        const { data: ticket, error } = await supabase
          .from('transport_tickets')
          .insert(ticketData)
          .select()
          .single();

        if (error) throw error;

        // Генеруємо QR код
        const qrData = {
          id: ticket.id,
          type: ticketType,
          price: ticket.price,
          expiresAt,
          userId: user.id,
          validUntil: expiresAt,
        };

        const qrCodeUrl = await generateQRCode(qrData);
        
        // Оновлюємо квиток з QR кодом
        await supabase
          .from('transport_tickets')
          .update({ qr_code: qrCodeUrl })
          .eq('id', ticket.id);

        tickets.push({ ...ticket, qr_code: qrCodeUrl });
      }

      // Створюємо транзакцію оплати
      if (purchaseType !== 'discount') {
        await supabase.from('payment_transactions').insert({
          user_id: user.id,
          type: 'transport',
          amount: totalAmount,
          status: 'completed',
          payment_method: selectedPaymentMethod,
          description: `${quantity} квитків на ${getTicketTypeName()}`,
        });
      }

      // Відправляємо сповіщення
      await supabase.from('notifications').insert({
        user_id: user.id,
        title: 'Квитки створено',
        message: `${quantity} квитків на ${getTicketTypeName()} готові до використання`,
        type: 'success',
        module: 'transport',
      });

      notificationService.sendToast(`${quantity} квитків успішно придбано!`, 'success');
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error purchasing tickets:', error);
      notificationService.sendToast('Помилка придбання квитків', 'error');
    } finally {
      setLoading(false);
    }
  };

  const isCardExpired = (expiresAt: string) => {
    return new Date() > new Date(expiresAt);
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
            className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-xl font-semibold text-gray-900">
                Придбання квитків - {getTicketTypeName()}
              </h3>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Тип придбання */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Тип придбання
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <button
                    onClick={() => {
                      setPurchaseType('single');
                      setQuantity(1);
                    }}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                      purchaseType === 'single'
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-green-300'
                    }`}
                  >
                    <Ticket className="w-6 h-6 mx-auto mb-2 text-green-600" />
                    <div className="text-sm font-medium">Разові квитки</div>
                    <div className="text-xs text-gray-500">До 4 штук</div>
                  </button>
                  
                  <button
                    onClick={() => {
                      setPurchaseType('bulk');
                      setQuantity(5);
                    }}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                      purchaseType === 'bulk'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <Users className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                    <div className="text-sm font-medium">Колективні</div>
                    <div className="text-xs text-gray-500">До 20 штук</div>
                  </button>
                  
                  {discountCards.length > 0 && (
                    <button
                      onClick={() => {
                        setPurchaseType('discount');
                        setQuantity(1);
                      }}
                      className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                        purchaseType === 'discount'
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-purple-300'
                      }`}
                    >
                      <Star className="w-6 h-6 mx-auto mb-2 text-purple-600" />
                      <div className="text-sm font-medium">Пільгові</div>
                      <div className="text-xs text-gray-500">За пільговою карткою</div>
                    </button>
                  )}
                </div>
              </div>

              {/* Кількість квитків */}
              {purchaseType !== 'discount' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Кількість квитків
                  </label>
                  <div className="flex items-center justify-center space-x-4">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-2xl font-bold text-gray-900 min-w-[3rem] text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(Math.min(
                        purchaseType === 'single' ? maxSingleTickets : maxBulkTickets, 
                        quantity + 1
                      ))}
                      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 text-center mt-2">
                    Максимум: {purchaseType === 'single' ? maxSingleTickets : maxBulkTickets} квитків
                  </p>
                </div>
              )}

              {/* Пільгові картки */}
              {purchaseType === 'discount' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Оберіть пільгову картку
                  </label>
                  <div className="space-y-3">
                    {discountCards.map((card) => (
                      <button
                        key={card.id}
                        onClick={() => setSelectedDiscountCard(card.id)}
                        className={`w-full p-4 rounded-lg border-2 transition-all duration-200 ${
                          selectedDiscountCard === card.id
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-200 hover:border-purple-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <span className="text-lg">{card.icon}</span>
                            <div className="text-left">
                              <div className="font-medium text-gray-900">{card.name}</div>
                              <div className="text-sm text-purple-600">
                                Знижка {card.discount}%
                              </div>
                              <div className="text-xs text-gray-500">
                                Дійсна до: {new Date(card.expiresAt).toLocaleDateString('uk-UA')}
                              </div>
                            </div>
                          </div>
                          {isCardExpired(card.expiresAt) && (
                            <AlertTriangle className="w-5 h-5 text-red-500" />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Спосіб оплати */}
              {purchaseType !== 'discount' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Спосіб оплати
                  </label>
                  {paymentMethods.length === 0 ? (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <p className="text-amber-700 text-sm">
                          Додайте платіжний засіб у профілі для здійснення покупок
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {paymentMethods.map((method) => (
                        <button
                          key={method.id}
                          onClick={() => setSelectedPaymentMethod(method.id)}
                          className={`w-full p-4 rounded-lg border-2 transition-all duration-200 ${
                            selectedPaymentMethod === method.id
                              ? 'border-green-500 bg-green-50'
                              : 'border-gray-200 hover:border-green-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <CreditCard className="w-5 h-5 text-gray-600" />
                              <div className="text-left">
                                <div className="font-medium text-gray-900">
                                  {method.card_type.toUpperCase()} •••• {method.card_number.slice(-4)}
                                </div>
                                <div className="text-sm text-gray-600">
                                  {method.card_holder_name} • {method.bank_name}
                                </div>
                              </div>
                            </div>
                            {method.is_primary && (
                              <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Деталі замовлення */}
              <div className="bg-gray-50 rounded-xl p-6">
                <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-green-600" />
                  Деталі замовлення
                </h4>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Тип транспорту:</span>
                    <span className="font-medium">{getTicketTypeName()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Кількість:</span>
                    <span className="font-medium">{quantity} квитків</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ціна за квиток:</span>
                    <span className="font-medium">{price} грн</span>
                  </div>
                  {purchaseType === 'discount' && selectedDiscountCard && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Знижка:</span>
                      <span className="font-medium text-purple-600">
                        -{discountCards.find(c => c.id === selectedDiscountCard)?.discount}%
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Термін дії:</span>
                    <span className="font-medium">{ticketValidityDays} днів</span>
                  </div>
                  <hr className="my-3" />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Загальна сума:</span>
                    <span className="text-green-600">{calculateTotal()} грн</span>
                  </div>
                </div>
              </div>

              {/* Кнопка придбання */}
              <motion.button
                onClick={handlePurchase}
                disabled={loading || (purchaseType !== 'discount' && paymentMethods.length === 0)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold py-4 px-6 rounded-xl hover:from-green-700 hover:to-green-800 transition-all duration-200 flex items-center justify-center space-x-3 disabled:opacity-70"
              >
                <Ticket className="w-6 h-6" />
                <span>
                  {loading ? 'Обробка...' : `Придбати за ${calculateTotal()} грн`}
                </span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TicketPurchaseModal;