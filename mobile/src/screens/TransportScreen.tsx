import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';

const TransportScreen = () => {
  const [selectedType, setSelectedType] = useState<'bus' | 'metro' | 'tram'>('bus');
  const [showQR, setShowQR] = useState(false);
  const [qrValue, setQrValue] = useState('');

  const ticketTypes = [
    { type: 'bus', name: 'Автобус', price: 15, icon: 'bus' },
    { type: 'metro', name: 'Метро', price: 10, icon: 'train' },
    { type: 'tram', name: 'Трамвай', price: 12, icon: 'car' },
  ];

  const generateTicket = async () => {
    const ticketData = {
      id: Date.now().toString(),
      type: selectedType,
      price: ticketTypes.find(t => t.type === selectedType)?.price || 0,
      timestamp: new Date().toISOString(),
      expires: new Date(Date.now() + 3600000).toISOString(),
    };
    
    setQrValue(JSON.stringify(ticketData));
    setShowQR(true);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Транспорт</Text>
        <Text style={styles.subtitle}>Оберіть тип транспорту для покупки квитка</Text>
      </View>

      <View style={styles.ticketTypes}>
        {ticketTypes.map((ticket) => (
          <TouchableOpacity
            key={ticket.type}
            style={[
              styles.ticketCard,
              selectedType === ticket.type && styles.selectedTicketCard,
            ]}
            onPress={() => setSelectedType(ticket.type as any)}
            activeOpacity={0.8}
          >
            <View style={[
              styles.ticketIcon,
              { backgroundColor: selectedType === ticket.type ? '#10B981' : '#E5E7EB' }
            ]}>
              <Ionicons 
                name={ticket.icon as any} 
                size={24} 
                color={selectedType === ticket.type ? 'white' : '#6B7280'} 
              />
            </View>
            <Text style={[
              styles.ticketName,
              selectedType === ticket.type && styles.selectedTicketName
            ]}>
              {ticket.name}
            </Text>
            <Text style={[
              styles.ticketPrice,
              selectedType === ticket.type && styles.selectedTicketPrice
            ]}>
              {ticket.price} грн
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={styles.buyButton}
        onPress={generateTicket}
        activeOpacity={0.8}
      >
        <Ionicons name="qr-code" size={24} color="white" />
        <Text style={styles.buyButtonText}>
          Купити QR-квиток - {ticketTypes.find(t => t.type === selectedType)?.price} грн
        </Text>
      </TouchableOpacity>

      <View style={styles.activeTickets}>
        <Text style={styles.sectionTitle}>Активні квитки</Text>
        <View style={styles.ticketItem}>
          <View style={styles.ticketInfo}>
            <Text style={styles.ticketItemTitle}>Автобус №23</Text>
            <Text style={styles.ticketItemSubtitle}>Дійсний до 15:30</Text>
          </View>
          <Ionicons name="qr-code" size={32} color="#10B981" />
        </View>
      </View>

      <Modal
        visible={showQR}
        transparent
        animationType="slide"
        onRequestClose={() => setShowQR(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>QR-Квиток</Text>
              <TouchableOpacity
                onPress={() => setShowQR(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.qrContainer}>
              {qrValue ? (
                <QRCode
                  value={qrValue}
                  size={200}
                  backgroundColor="white"
                  color="black"
                />
              ) : null}
              
              <Text style={styles.qrLabel}>
                {ticketTypes.find(t => t.type === selectedType)?.name}
              </Text>
              <Text style={styles.qrPrice}>
                {ticketTypes.find(t => t.type === selectedType)?.price} грн
              </Text>
            </View>

            <TouchableOpacity
              style={styles.closeModalButton}
              onPress={() => setShowQR(false)}
            >
              <Text style={styles.closeModalButtonText}>Закрити</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  ticketTypes: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  ticketCard: {
    flex: 1,
    padding: 16,
    marginHorizontal: 4,
    backgroundColor: 'white',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  selectedTicketCard: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },
  ticketIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  ticketName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  selectedTicketName: {
    color: '#1F2937',
  },
  ticketPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  selectedTicketPrice: {
    color: '#10B981',
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  buyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  activeTickets: {
    margin: 16,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  ticketItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
  },
  ticketInfo: {
    flex: 1,
  },
  ticketItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  ticketItemSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    margin: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  closeButton: {
    padding: 4,
  },
  qrContainer: {
    alignItems: 'center',
    padding: 32,
  },
  qrLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 4,
  },
  qrPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10B981',
  },
  closeModalButton: {
    backgroundColor: '#6B7280',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeModalButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default TransportScreen;