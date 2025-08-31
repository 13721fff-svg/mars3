import { supabase, uploadFile, getPublicUrl, deleteFile } from '../lib/supabase';

export class StorageService {
  // Initialize all storage buckets
  static async initializeBuckets(): Promise<void> {
    const buckets = [
      { name: 'avatars', public: true, fileSizeLimit: 5242880 },
      { name: 'documents', public: false, fileSizeLimit: 10485760 },
      { name: 'qr-codes', public: true, fileSizeLimit: 1048576 },
      { name: 'petition-images', public: true, fileSizeLimit: 5242880 },
      { name: 'car-logos', public: true, fileSizeLimit: 2097152 },
      { name: 'discount-cards', public: false, fileSizeLimit: 5242880 },
      { name: 'vehicle-photos', public: false, fileSizeLimit: 5242880 },
      { name: 'city-assets', public: true, fileSizeLimit: 2097152 },
      { name: 'app-assets', public: true, fileSizeLimit: 2097152 },
    ];

    for (const bucket of buckets) {
      try {
        const { error } = await supabase.storage.createBucket(bucket.name, {
          public: bucket.public,
          fileSizeLimit: bucket.fileSizeLimit,
        });

        if (error && !error.message.includes('already exists')) {
          console.error(`Error creating bucket ${bucket.name}:`, error);
        }
      } catch (error) {
        console.error(`Error with bucket ${bucket.name}:`, error);
      }
    }
  }

  // Avatar management
  static async uploadAvatar(file: File, userId: string): Promise<string | null> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/avatar.${fileExt}`;
      
      const { data, error } = await uploadFile('avatars', fileName, file, { upsert: true });
      
      if (error) throw error;
      
      return getPublicUrl('avatars', fileName);
    } catch (error) {
      console.error('Error uploading avatar:', error);
      return null;
    }
  }

  // QR Code storage
  static async saveQRCode(qrDataUrl: string, ticketId: string): Promise<string | null> {
    try {
      // Convert data URL to blob
      const response = await fetch(qrDataUrl);
      const blob = await response.blob();
      const file = new File([blob], `qr-${ticketId}.png`, { type: 'image/png' });
      
      const fileName = `tickets/${ticketId}.png`;
      const { data, error } = await uploadFile('qr-codes', fileName, file, { upsert: true });
      
      if (error) throw error;
      
      return getPublicUrl('qr-codes', fileName);
    } catch (error) {
      console.error('Error saving QR code:', error);
      return null;
    }
  }

  // Petition image management
  static async uploadPetitionImage(file: File, petitionId: string): Promise<string | null> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `petitions/${petitionId}/image.${fileExt}`;
      
      const { data, error } = await uploadFile('petition-images', fileName, file);
      
      if (error) throw error;
      
      return getPublicUrl('petition-images', fileName);
    } catch (error) {
      console.error('Error uploading petition image:', error);
      return null;
    }
  }

  // Document management
  static async uploadDocument(file: File, userId: string, category: string): Promise<string | null> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${category}/${Date.now()}.${fileExt}`;
      
      const { data, error } = await uploadFile('documents', fileName, file);
      
      if (error) throw error;
      
      // Documents are private, so we return the path instead of public URL
      return fileName;
    } catch (error) {
      console.error('Error uploading document:', error);
      return null;
    }
  }

  // Get signed URL for private documents
  static async getSignedDocumentUrl(path: string, expiresIn: number = 3600): Promise<string | null> {
    try {
      const { data, error } = await supabase.storage
        .from('documents')
        .createSignedUrl(path, expiresIn);
      
      if (error) throw error;
      
      return data.signedUrl;
    } catch (error) {
      console.error('Error getting signed URL:', error);
      return null;
    }
  }

  static async uploadCarLogo(file: File, brandName: string): Promise<string | null> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `brands/${brandName.toLowerCase().replace(/\s+/g, '-')}.${fileExt}`;
      
      const { data, error } = await uploadFile('car-logos', fileName, file, { upsert: true });
      
      if (error) throw error;
      
      return getPublicUrl('car-logos', fileName);
    } catch (error) {
      console.error('Error uploading car logo:', error);
      return null;
    }
  }

  // Discount card digital copy management
  static async uploadDiscountCard(file: File, userId: string, cardType: string): Promise<string | null> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${cardType}/${Date.now()}.${fileExt}`;
      
      const { data, error } = await uploadFile('discount-cards', fileName, file);
      
      if (error) throw error;
      
      // Return path for private access
      return fileName;
    } catch (error) {
      console.error('Error uploading discount card:', error);
      return null;
    }
  }

  // Vehicle photo management
  static async uploadVehiclePhoto(file: File, userId: string, vehicleId: string): Promise<string | null> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/vehicles/${vehicleId}.${fileExt}`;
      
      const { data, error } = await uploadFile('vehicle-photos', fileName, file, { upsert: true });
      
      if (error) throw error;
      
      // Return path for private access
      return fileName;
    } catch (error) {
      console.error('Error uploading vehicle photo:', error);
      return null;
    }
  }

  // Clean up old files
  static async cleanupExpiredQRCodes(): Promise<void> {
    try {
      // Get expired tickets
      const { data: expiredTickets } = await supabase
        .from('transport_tickets')
        .select('id')
        .eq('status', 'expired');

      if (expiredTickets && expiredTickets.length > 0) {
        const paths = expiredTickets.map(ticket => `tickets/${ticket.id}.png`);
        await deleteFile('qr-codes', paths);
      }
    } catch (error) {
      console.error('Error cleaning up QR codes:', error);
    }
  }
}