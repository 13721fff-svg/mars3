import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, Check, AlertCircle, FileText, Image } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface FileUploadProps {
  onUpload: (url: string) => void;
  accept?: string;
  maxSize?: number; // in MB
  bucket: 'avatars' | 'documents' | 'petition-images';
  userId?: string;
  className?: string;
  children?: React.ReactNode;
}

const FileUpload: React.FC<FileUploadProps> = ({
  onUpload,
  accept = 'image/*',
  maxSize = 5,
  bucket,
  userId,
  className = '',
  children,
}) => {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadFile = async (file: File): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      let fileName: string;
      
      switch (bucket) {
        case 'avatars':
          fileName = `${userId || 'anonymous'}/avatar.${fileExt}`;
          break;
        case 'documents':
          fileName = `${userId || 'anonymous'}/documents/${Date.now()}.${fileExt}`;
          break;
        case 'petition-images':
          fileName = `petitions/${userId || Date.now()}/image.${fileExt}`;
          break;
        default:
          throw new Error('Invalid bucket');
      }

      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: bucket === 'avatars',
        });

      if (error) throw error;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error('Upload error:', error);
      return null;
    }
  };

  const handleFileSelect = async (file: File) => {
    if (file.size > maxSize * 1024 * 1024) {
      setUploadStatus('error');
      alert(`Файл занадто великий. Максимальний розмір: ${maxSize}MB`);
      return;
    }

    setUploading(true);
    setUploadStatus('idle');

    try {
      const url = await uploadFile(file);
      
      if (url) {
        onUpload(url);
        setUploadStatus('success');
        setTimeout(() => setUploadStatus('idle'), 2000);
      } else {
        throw new Error('Upload failed');
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      setUploadStatus('error');
      alert('Помилка завантаження файлу: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const getStatusIcon = () => {
    switch (uploadStatus) {
      case 'success':
        return <Check className="w-5 h-5 text-green-600" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Upload className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = () => {
    switch (uploadStatus) {
      case 'success':
        return 'border-green-300 bg-green-50';
      case 'error':
        return 'border-red-300 bg-red-50';
      default:
        return dragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-gray-50';
    }
  };

  const getAcceptedFormats = () => {
    if (accept.includes('image')) return 'JPG, PNG, WEBP';
    if (accept.includes('.pdf')) return 'PDF, JPG, PNG, DOC, DOCX';
    return 'Всі файли';
  };

  return (
    <div className={className}>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileInputChange}
        className="hidden"
      />
      
      {children ? (
        <div onClick={() => fileInputRef.current?.click()}>
          {children}
        </div>
      ) : (
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`
            relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer
            transition-all duration-200 ${getStatusColor()}
          `}
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? (
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-2" />
              <p className="text-sm text-gray-600">Завантаження...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              {getStatusIcon()}
              <p className="mt-2 text-sm font-medium text-gray-900">
                {uploadStatus === 'success' ? 'Файл завантажено!' : 'Натисніть або перетягніть файл'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {getAcceptedFormats()} • Макс. {maxSize}MB
              </p>
              {bucket === 'documents' && (
                <div className="flex items-center space-x-4 mt-3 text-xs text-gray-400">
                  <div className="flex items-center space-x-1">
                    <FileText className="w-3 h-3" />
                    <span>PDF</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Image className="w-3 h-3" />
                    <span>Зображення</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default FileUpload;