import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Plus, Edit, Trash2, Upload, Download, CheckCircle, Clock, 
  MoreVertical, Camera, Scan, Eye, X, Save 
} from 'lucide-react';
import { createDocument, updateDocument, deleteDocument, supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useUserDocuments } from '../../hooks/useSupabaseData';
import { notificationService } from '../../services/notificationService';
import FileUpload from '../Storage/FileUpload';

const DocumentManager: React.FC = () => {
  const { user } = useAuth();
  const { data: documents, loading, refetch } = useUserDocuments();
  const [editingDocument, setEditingDocument] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showDocumentTypes, setShowDocumentTypes] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [formData, setFormData] = useState({
    document_type: '',
    document_number: '',
    issue_date: '',
    expiry_date: '',
    issuing_authority: '',
    file_url: '',
  });

  const documentTypes = [
    { value: 'pension_certificate', label: 'Пенсійне посвідчення', icon: '👴', description: 'Для пенсіонерів' },
    { value: 'veteran_certificate', label: 'Посвідчення ветерана', icon: '🎖️', description: 'Ветерани війни' },
    { value: 'disability_certificate', label: 'Посвідчення особи з інвалідністю', icon: '♿', description: 'Особи з інвалідністю' },
    { value: 'ubd_certificate', label: 'Посвідчення УБД', icon: '🛡️', description: 'Учасники бойових дій' },
    { value: 'student_id', label: 'Студентський квиток', icon: '🎓', description: 'Студенти ВНЗ' },
    { value: 'large_family_certificate', label: 'Посвідчення багатодітної сім\'ї', icon: '👨‍👩‍👧‍👦', description: '3+ дітей' },
    { value: 'id_card', label: 'Паспорт/ID картка', icon: '🆔', description: 'Основний документ' },
    { value: 'driver_license', label: 'Водійське посвідчення', icon: '🚗', description: 'Право керування ТЗ' },
    { value: 'birth_certificate', label: 'Свідоцтво про народження', icon: '👶', description: 'Документ про народження' },
    { value: 'marriage_certificate', label: 'Свідоцтво про шлюб', icon: '💍', description: 'Документ про шлюб' },
    { value: 'education_diploma', label: 'Диплом про освіту', icon: '📜', description: 'Вища/середня освіта' },
    { value: 'other', label: 'Інший документ', icon: '📄', description: 'Інші документи' },
  ];

  useEffect(() => {
    if (user) {
      fetchDocuments();
    }
  }, [user]);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const fetchDocuments = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_documents')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error('Error fetching documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      setShowCamera(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      
      if (error instanceof Error) {
        if (error.name === 'NotAllowedError' || error.message.includes('Permission dismissed')) {
          notificationService.sendToast(
            'Доступ до камери заборонено. Дозвольте використання камери в налаштуваннях браузера для сканування документів.',
            'error'
          );
        } else if (error.name === 'NotFoundError') {
          notificationService.sendToast('Камера не знайдена на цьому пристрої', 'error');
        } else if (error.name === 'NotSupportedError') {
          notificationService.sendToast('Камера не підтримується цим браузером', 'error');
        } else {
          notificationService.sendToast('Не вдалося отримати доступ до камери', 'error');
        }
      } else {
        notificationService.sendToast('Не вдалося отримати доступ до камери', 'error');
      }
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `document-${Date.now()}.jpg`, { type: 'image/jpeg' });
        uploadCapturedDocument(file);
      }
    }, 'image/jpeg', 0.8);
  };

  const uploadCapturedDocument = async (file: File) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user!.id}/documents/${Date.now()}.${fileExt}`;
      
      const { data, error } = await supabase.storage
        .from('documents')
        .upload(fileName, file);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(fileName);

      setFormData({ ...formData, file_url: publicUrl });
      stopCamera();
      notificationService.sendToast('Документ сфотографовано', 'success');
    } catch (error: any) {
      console.error('Error uploading captured document:', error);
      notificationService.sendToast('Помилка завантаження фото', 'error');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const saveDocument = async () => {
    if (!user || !formData.document_type) {
      notificationService.sendToast('Оберіть тип документа', 'error');
      return;
    }

    try {
      if (editingDocument) {
        const { error } = await updateDocument(editingDocument, formData);
        if (error) throw error;
        notificationService.sendToast('Документ оновлено', 'success');
      } else {
        const { error } = await createDocument(formData);
        if (error) throw error;
        notificationService.sendToast('Документ додано', 'success');
      }

      resetForm();
      fetchDocuments();
    } catch (error: any) {
      console.error('Error saving document:', error);
      notificationService.sendToast('Помилка збереження', 'error');
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    if (!confirm('Ви впевнені, що хочете видалити цей документ?')) return;

    try {
      const { error } = await deleteDocument(documentId);
      if (error) throw error;

      notificationService.sendToast('Документ видалено', 'success');
      fetchDocuments();
    } catch (error: any) {
      console.error('Error deleting document:', error);
      notificationService.sendToast('Помилка видалення', 'error');
    }
  };

  const startEdit = (document: UserDocument) => {
    setEditingDocument(document.id);
    setFormData({
      document_type: document.document_type,
      document_number: document.document_number || '',
      issue_date: document.issue_date || '',
      expiry_date: document.expiry_date || '',
      issuing_authority: document.issuing_authority || '',
      file_url: document.file_url || '',
    });
    setShowAddForm(true);
  };

  const resetForm = () => {
    setFormData({
      document_type: '',
      document_number: '',
      issue_date: '',
      expiry_date: '',
      issuing_authority: '',
      file_url: '',
    });
    setEditingDocument(null);
    setShowAddForm(false);
    setShowDocumentTypes(false);
    stopCamera();
  };

  const getDocumentTypeInfo = (type: string) => {
    return documentTypes.find(dt => dt.value === type) || { label: type, icon: '📄', description: '' };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <FileText className="w-5 h-5 mr-2 text-purple-600" />
          Документи
        </h3>
        <div className="relative">
          <button
            onClick={() => setShowDocumentTypes(!showDocumentTypes)}
            className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors duration-200"
          >
            <Plus className="w-4 h-4" />
            <span>Додати документ</span>
            <MoreVertical className="w-4 h-4" />
          </button>

          <AnimatePresence>
            {showDocumentTypes && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowDocumentTypes(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full right-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-xl z-20 max-h-80 overflow-y-auto"
                >
                  <div className="p-2">
                    {documentTypes.map((docType) => (
                      <button
                        key={docType.value}
                        onClick={() => {
                          setFormData({ ...formData, document_type: docType.value });
                          setShowAddForm(true);
                          setShowDocumentTypes(false);
                        }}
                        className="w-full flex items-center space-x-3 px-3 py-3 hover:bg-purple-50 rounded-lg transition-colors duration-200 text-left"
                      >
                        <span className="text-lg">{docType.icon}</span>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{docType.label}</div>
                          <div className="text-xs text-gray-500">{docType.description}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gray-50 rounded-xl border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-gray-900 flex items-center">
                <span className="text-lg mr-2">
                  {getDocumentTypeInfo(formData.document_type).icon}
                </span>
                {editingDocument ? 'Редагувати документ' : `Додати ${getDocumentTypeInfo(formData.document_type).label}`}
              </h4>
              <button
                onClick={resetForm}
                className="p-2 hover:bg-gray-200 rounded-lg transition-colors duration-200"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Номер документа
                </label>
                <input
                  type="text"
                  value={formData.document_number}
                  onChange={(e) => setFormData({ ...formData, document_number: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Номер або серія документа"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Орган видачі
                </label>
                <input
                  type="text"
                  value={formData.issuing_authority}
                  onChange={(e) => setFormData({ ...formData, issuing_authority: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Хто видав документ"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Дата видачі
                </label>
                <input
                  type="date"
                  value={formData.issue_date}
                  onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Дата закінчення
                </label>
                <input
                  type="date"
                  value={formData.expiry_date}
                  onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Файл документа
                </label>
                
                {formData.file_url ? (
                  <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="text-sm text-green-700">Файл завантажено</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => window.open(formData.file_url, '_blank')}
                        className="p-1 text-green-600 hover:bg-green-100 rounded transition-colors duration-200"
                        title="Переглянути"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setFormData({ ...formData, file_url: '' })}
                        className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors duration-200"
                        title="Видалити файл"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <FileUpload
                      bucket="documents"
                      userId={user?.id}
                      onUpload={(url) => setFormData({ ...formData, file_url: url })}
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      maxSize={10}
                    />
                    
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 h-px bg-gray-300"></div>
                      <span className="text-xs text-gray-500">або</span>
                      <div className="flex-1 h-px bg-gray-300"></div>
                    </div>
                    
                    <button
                      onClick={startCamera}
                      className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                    >
                      <Camera className="w-5 h-5" />
                      <span>Сфотографувати документ</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors duration-200"
              >
                Скасувати
              </button>
              <button
                onClick={saveDocument}
                className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors duration-200"
              >
                <Save className="w-4 h-4" />
                <span>{editingDocument ? 'Оновити' : 'Зберегти'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Camera Modal */}
      <AnimatePresence>
        {showCamera && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl shadow-xl max-w-md w-full"
            >
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-lg font-semibold text-gray-900">Сканування документа</h3>
                <button
                  onClick={stopCamera}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              
              <div className="p-4">
                <div className="relative bg-black rounded-lg overflow-hidden">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-64 object-cover"
                  />
                  <div className="absolute inset-0 border-2 border-dashed border-white/50 m-4 rounded-lg"></div>
                </div>
                
                <div className="mt-4 flex justify-center space-x-3">
                  <button
                    onClick={capturePhoto}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                  >
                    <Scan className="w-5 h-5" />
                    <span>Сфотографувати</span>
                  </button>
                  <button
                    onClick={stopCamera}
                    className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                  >
                    Скасувати
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <canvas ref={canvasRef} className="hidden" />

      <div className="space-y-4">
        {documents.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Немає доданих документів</p>
            <button
              onClick={() => setShowDocumentTypes(true)}
              className="mt-3 text-purple-600 hover:text-purple-700 font-medium"
            >
              Додати перший документ
            </button>
          </div>
        ) : (
          documents.map((document, index) => {
            const docInfo = getDocumentTypeInfo(document.document_type);
            return (
              <motion.div
                key={document.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 rounded-xl border border-gray-200 bg-white hover:border-purple-300 transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <span className="text-lg">{docInfo.icon}</span>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold text-gray-900">{docInfo.label}</h4>
                        {document.is_verified ? (
                          <CheckCircle className="w-4 h-4 text-green-500" title="Верифіковано" />
                        ) : (
                          <Clock className="w-4 h-4 text-orange-500" title="Очікує верифікації" />
                        )}
                      </div>
                      <div className="space-y-1">
                        {document.document_number && (
                          <p className="text-sm text-gray-600">№ {document.document_number}</p>
                        )}
                        {document.issue_date && (
                          <p className="text-xs text-gray-500">
                            Видано: {new Date(document.issue_date).toLocaleDateString('uk-UA')}
                            {document.expiry_date && (
                              <span> • До: {new Date(document.expiry_date).toLocaleDateString('uk-UA')}</span>
                            )}
                          </p>
                        )}
                        {document.issuing_authority && (
                          <p className="text-xs text-gray-500">{document.issuing_authority}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {document.file_url && (
                      <button
                        onClick={() => window.open(document.file_url, '_blank')}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                        title="Переглянути файл"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => startEdit(document)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                      title="Редагувати"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteDocument(document.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                      title="Видалити"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default DocumentManager;