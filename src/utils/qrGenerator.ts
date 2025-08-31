import QRCode from 'qrcode';

export interface TicketData {
  id: string;
  type: 'bus' | 'metro' | 'tram';
  price: number;
  expiresAt: string;
  userId: string;
}

export interface ParkingData {
  id: string;
  zone: string;
  licensePlate: string;
  expiresAt: string;
  userId: string;
}

export const generateQRCode = async (data: TicketData | ParkingData): Promise<string> => {
  try {
    const qrData = JSON.stringify(data);
    const qrCodeUrl = await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      width: 256,
    });
    return qrCodeUrl;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate QR code');
  }
};

export const validateQRCode = (qrData: string): boolean => {
  try {
    const data = JSON.parse(qrData);
    return data.id && data.userId && data.expiresAt;
  } catch {
    return false;
  }
};