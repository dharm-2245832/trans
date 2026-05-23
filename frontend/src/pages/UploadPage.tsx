import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, FileVideo, FileAudio, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { transcribeApi } from '@/lib/api';
import { Loader } from '@/components/common/Loader';

const ALLOWED_TYPES = ['video/mp4', 'video/quicktime', 'audio/wav', 'audio/mpeg', 'video/mpeg'];
const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB limit for demo

const UploadPage = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const validateFile = (selectedFile: File) => {
    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      toast.error('Invalid file type. Please upload MP4, MOV, WAV, or MP3.');
      return false;
    }
    if (selectedFile.size > MAX_FILE_SIZE) {
      toast.error('File size exceeds 500MB limit.');
      return false;
    }
    return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const selectedFile = e.dataTransfer.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    }
  };

  const clearFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      setIsUploading(true);
      setUploadProgress(0);

      const response = await transcribeApi.uploadFile(file, (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
        setUploadProgress(percentCompleted);
        if (percentCompleted === 100) {
          setIsUploading(false);
          setIsTranscribing(true);
        }
      });

      toast.success('Transcription completed!');
      navigate(`/transcript/${response.data._id}`);

    } catch (error: unknown) {
      console.error('Upload error:', error);
      const err = error as { response?: { data?: { detail?: string } } };
      toast.error(err.response?.data?.detail || 'Failed to process file');
      setIsUploading(false);
      setIsTranscribing(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const isVideo = file?.type.startsWith('video/');

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold mb-3 text-white">Upload Media</h1>
        <p className="text-gray-400">Upload your audio or video file for AI transcription.</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-8 shadow-2xl border border-white/5 bg-white/[0.02]"
      >
        {isTranscribing ? (
          <div className="py-12">
             <Loader message="AI is transcribing your file... This may take a few minutes." />
          </div>
        ) : (
          <>
            {!file ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`
                  border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300
                  flex flex-col items-center justify-center min-h-[300px]
                  ${isDragging
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-700 hover:border-gray-500 hover:bg-white/[0.02]'
                  }
                `}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept=".mp4,.mov,.wav,.mp3,.mpeg"
                  className="hidden"
                />

                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6 text-primary border border-white/10">
                  <UploadCloud size={32} />
                </div>

                <h3 className="text-xl font-semibold mb-2">Drag & Drop your file here</h3>
                <p className="text-gray-400 mb-6 max-w-sm">
                  Support for MP4, MOV, WAV, MP3. Maximum file size 500MB.
                </p>

                <button className="px-6 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors font-medium text-sm">
                  Browse Files
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-start justify-between p-4 rounded-xl border border-white/10 bg-white/5">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                      {isVideo ? <FileVideo size={24} /> : <FileAudio size={24} />}
                    </div>
                    <div>
                      <h4 className="font-medium text-white truncate max-w-[200px] sm:max-w-md">
                        {file.name}
                      </h4>
                      <p className="text-sm text-gray-400">{formatFileSize(file.size)}</p>
                    </div>
                  </div>

                  {!isUploading && (
                    <button
                      onClick={clearFile}
                      className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                    >
                      <X size={20} />
                    </button>
                  )}
                </div>

                {isUploading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Uploading...</span>
                      <span className="font-medium text-primary">{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${uploadProgress}%` }}
                        className="h-full bg-gradient-to-r from-purple-600 to-blue-500 rounded-full"
                      />
                    </div>
                  </div>
                )}

                <button
                  onClick={handleUpload}
                  disabled={isUploading}
                  className={`
                    w-full py-3 rounded-lg font-medium transition-all duration-300
                    ${isUploading
                      ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                      : 'bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)]'
                    }
                  `}
                >
                  {isUploading ? 'Processing...' : 'Start Transcription'}
                </button>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
};

export default UploadPage;
