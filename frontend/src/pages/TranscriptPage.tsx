import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { transcribeApi } from '@/lib/api';
import { Loader } from '@/components/common/Loader';
import { Copy, Download, ArrowLeft, Clock, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const TranscriptPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [transcript, setTranscript] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTranscript = async () => {
      if (!id) return;
      try {
        setIsLoading(true);
        const response = await transcribeApi.getTranscriptById(id);
        setTranscript(response.data);
      } catch (error) {
        console.error('Error fetching transcript:', error);
        toast.error('Transcript not found');
        navigate('/dashboard');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTranscript();
  }, [id, navigate]);

  const handleCopy = () => {
    if (transcript?.transcript_text) {
      navigator.clipboard.writeText(transcript.transcript_text);
      toast.success('Copied to clipboard');
    }
  };

  const handleDownload = (type: 'txt' | 'srt') => {
    if (!id) return;
    const url = `${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/download/${type}/${id}`;
    window.open(url, '_blank');
  };

  const formatDuration = (seconds: number) => {
    if (!seconds) return 'Unknown';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}m ${s}s`;
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader message="Loading transcript details..." />
      </div>
    );
  }

  if (!transcript) return null;

  return (
    <div className="max-w-5xl mx-auto py-8">
      <button
        onClick={() => navigate('/dashboard')}
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft size={20} />
        <span>Back to Dashboard</span>
      </button>

      <div className="glass rounded-2xl border border-white/10 overflow-hidden flex flex-col h-[calc(100vh-180px)]">
        {/* Header */}
        <div className="p-6 border-b border-white/10 bg-white/[0.02]">
          <h1 className="text-2xl font-bold text-white mb-4 truncate">
            {transcript.original_filename}
          </h1>

          <div className="flex flex-wrap items-center gap-6 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>{format(new Date(transcript.upload_date), 'MMMM d, yyyy h:mm a')}</span>
            </div>

            {transcript.duration && (
              <div className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-gray-600" />
                <span>Duration: {formatDuration(transcript.duration)}</span>
              </div>
            )}

            {transcript.language && (
              <div className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-gray-600" />
                <Globe size={16} />
                <span className="uppercase">{transcript.language}</span>
              </div>
            )}
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-white/5 bg-black/20">
          <div className="text-sm font-medium text-gray-300">
            Transcription Text
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-white/10 text-gray-300 transition-colors text-sm"
              title="Copy to clipboard"
            >
              <Copy size={16} />
              <span className="hidden sm:inline">Copy</span>
            </button>

            <div className="w-px h-4 bg-white/20 mx-2" />

            <button
              onClick={() => handleDownload('txt')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/5 hover:bg-white/10 text-white transition-colors text-sm border border-white/10"
            >
              <Download size={16} />
              <span>TXT</span>
            </button>
            <button
              onClick={() => handleDownload('srt')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/5 hover:bg-white/10 text-white transition-colors text-sm border border-white/10"
            >
              <Download size={16} />
              <span>SRT</span>
            </button>
          </div>
        </div>

        {/* Transcript Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-black/40">
          <div className="prose prose-invert max-w-none">
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-lg">
              {transcript.transcript_text}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TranscriptPage;
