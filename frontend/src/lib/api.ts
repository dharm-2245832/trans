import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
});

export const transcribeApi = {
  uploadFile: (file: File, onUploadProgress?: (progressEvent: unknown) => void) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/transcribe', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });
  },

  getTranscriptions: () => {
    return api.get('/transcriptions');
  },

  getTranscriptById: (id: string) => {
    return api.get(`/transcriptions/${id}`);
  },

  deleteTranscript: (id: string) => {
    return api.delete(`/transcriptions/${id}`);
  },
};
