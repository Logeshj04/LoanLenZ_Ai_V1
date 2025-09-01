/* eslint-disable react-hooks/rules-of-hooks */
import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { 
  Upload, 
  FileText, 
  Home as HomeIcon, 
  DollarSign, 
  Receipt, 
  CheckCircle2, 
  X,
  Loader2
} from 'lucide-react';
import type { DocumentType, UploadedFile, UploadProgress } from '../types';

interface UploadFormProps {
  onSubmit: (files: UploadedFile[]) => void;
  isLoading: boolean;
}

const UploadForm: React.FC<UploadFormProps> = ({ onSubmit, isLoading }) => {
  const [uploadedFiles, setUploadedFiles] = useState<{ [key: string]: UploadedFile }>({});
  const [uploadProgress, setUploadProgress] = useState<UploadProgress>({});
  const [draggedOver, setDraggedOver] = useState<string | null>(null);

  const documentTypes: DocumentType[] = [
    {
      id: 'mortgage',
      title: 'Mortgage Statement',
      description: 'Recent mortgage statement or loan documents',
      icon: 'HomeIcon',
      required: true,
    },
    {
      id: 'ownership',
      title: 'Ownership Proof',
      description: 'Property deed or title documents',
      icon: 'FileText',
      required: true,
    },
    {
      id: 'paystub',
      title: 'Pay Stub',
      description: 'Recent pay stubs or income verification',
      icon: 'DollarSign',
      required: true,
    },
    {
      id: 'propertytax',
      title: 'Property Tax Document',
      description: 'Property tax assessment or bill',
      icon: 'Receipt',
      required: true,
    },
  ];

  const getIcon = (iconName: string) => {
    const icons = {
      HomeIcon: HomeIcon,
      FileText: FileText,
      DollarSign: DollarSign,
      Receipt: Receipt,
    };
    return icons[iconName as keyof typeof icons] || FileText;
  };

  const createDropZone = (docType: DocumentType) => {
    const onDrop = useCallback((acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (file) {
        const uploadedFile: UploadedFile = {
          id: Date.now().toString(),
          name: file.name,
          type: file.type,
          size: file.size,
          file: file,
        };

        // Simulate upload progress
        setUploadProgress(prev => ({ ...prev, [docType.id]: 0 }));
        
        const interval = setInterval(() => {
          setUploadProgress(prev => {
            const newProgress = (prev[docType.id] || 0) + 10;
            if (newProgress >= 100) {
              clearInterval(interval);
              setUploadedFiles(prevFiles => ({
                ...prevFiles,
                [docType.id]: uploadedFile,
              }));
              return { ...prev, [docType.id]: 100 };
            }
            return { ...prev, [docType.id]: newProgress };
          });
        }, 100);
      }
      setDraggedOver(null);
    }, [docType.id]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
      onDrop,
      accept: {
        'application/pdf': ['.pdf'],
        'image/*': ['.png', '.jpg', '.jpeg'],
        'application/msword': ['.doc'],
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      },
      maxFiles: 1,
      onDragEnter: () => setDraggedOver(docType.id),
      onDragLeave: () => setDraggedOver(null),
    });

    const IconComponent = getIcon(docType.icon);
    const isUploaded = uploadedFiles[docType.id];
    const progress = uploadProgress[docType.id] || 0;
    const isUploading = progress > 0 && progress < 100;
    const isDraggedOver = draggedOver === docType.id;

    return (
      <motion.div
        key={docType.id}
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.1 * parseInt(docType.id), duration: 0.6 }}
        className="relative"
      >
        <div
          {...getRootProps()}
          className={`relative cursor-pointer transition-all duration-300 rounded-2xl border-2 border-dashed p-8 text-center ${
            isUploaded
              ? 'border-green-300 bg-green-50/50'
              : isDragActive || isDraggedOver
              ? 'border-blue-400 bg-blue-50/50 shadow-lg shadow-blue-200/50'
              : 'border-slate-300 bg-white/50 hover:border-blue-400 hover:bg-blue-50/30 hover:shadow-lg hover:shadow-blue-200/30'
          }`}
        >
          <input {...getInputProps()} />
          
          {/* Upload Progress */}
          {isUploading && (
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: progress / 100 }}
              className="absolute top-0 left-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-t-2xl"
            />
          )}

          <motion.div
            animate={{
              scale: isDragActive || isDraggedOver ? 1.05 : 1,
              rotate: isUploading ? [0, 5, -5, 0] : 0,
            }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {isUploaded ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', bounce: 0.5 }}
                className="text-green-600"
              >
                <CheckCircle2 size={48} className="mx-auto mb-2" />
              </motion.div>
            ) : isUploading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="text-blue-600"
              >
                <Loader2 size={48} className="mx-auto mb-2" />
              </motion.div>
            ) : (
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="text-slate-400"
              >
                <IconComponent size={48} className="mx-auto mb-2" />
              </motion.div>
            )}

            <div>
              <h3 className={`text-lg font-semibold mb-2 ${
                isUploaded ? 'text-green-700' : 'text-slate-900'
              }`}>
                {docType.title}
                {docType.required && <span className="text-red-500 ml-1">*</span>}
              </h3>
              <p className="text-sm text-slate-600 mb-4">
                {docType.description}
              </p>
              
              {isUploaded ? (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-green-700">
                    ✓ {uploadedFiles[docType.id].name}
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setUploadedFiles(prev => {
                        const newFiles = { ...prev };
                        delete newFiles[docType.id];
                        return newFiles;
                      });
                    }}
                    className="inline-flex items-center space-x-1 text-xs text-red-600 hover:text-red-700 transition-colors"
                  >
                    <X size={12} />
                    <span>Remove</span>
                  </motion.button>
                </div>
              ) : isUploading ? (
                <div className="space-y-2">
                  <p className="text-sm text-blue-600 font-medium">
                    Uploading... {progress}%
                  </p>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full"
                    />
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  {isDragActive ? 'Drop file here...' : 'Click or drag file to upload'}
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>
    );
  };

  const handleSubmit = () => {
    const files = Object.values(uploadedFiles);
    onSubmit(files);
  };

  const requiredFiles = documentTypes.filter(doc => doc.required);
  const uploadedRequiredFiles = requiredFiles.filter(doc => uploadedFiles[doc.id]);
  const canSubmit = uploadedRequiredFiles.length === requiredFiles.length && !isLoading;

  return (
    <section id="upload" className="py-24 bg-gradient-to-b from-slate-50/50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">
            Upload Your{' '}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Documents
            </span>
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Securely upload your financial documents for instant AI analysis
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {documentTypes.map((docType) => createDropZone(docType))}
        </div>

        {/* Submit Button */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="text-center"
        >
          <motion.button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className={`group relative inline-flex items-center space-x-3 px-12 py-6 rounded-2xl font-bold text-lg shadow-2xl transition-all duration-300 ${
              canSubmit
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-blue-500/40 hover:from-blue-700 hover:to-indigo-700'
                : 'bg-slate-300 text-slate-500 cursor-not-allowed'
            }`}
            whileHover={canSubmit ? { 
              scale: 1.05,
              boxShadow: '0 25px 50px rgba(59, 130, 246, 0.4)'
            } : {}}
            whileTap={canSubmit ? { scale: 0.98 } : {}}
          >
            {isLoading ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <Loader2 size={20} />
                </motion.div>
                <span>Analyzing documents with LoanLenz AI...</span>
              </>
            ) : (
              <>
                <Upload size={20} />
                <span>Check Eligibility</span>
              </>
            )}
          </motion.button>

          {/* Progress Indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 flex items-center justify-center space-x-4 text-sm text-slate-600"
          >
            <span>Required files: {uploadedRequiredFiles.length}/{requiredFiles.length}</span>
            <div className="flex space-x-1">
              {requiredFiles.map((doc, index) => (
                <motion.div
                  key={doc.id}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className={`w-2 h-2 rounded-full ${
                    uploadedFiles[doc.id] ? 'bg-green-500' : 'bg-slate-300'
                  }`}
                />
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default UploadForm;