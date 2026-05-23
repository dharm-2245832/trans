import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { transcribeApi } from '@/lib/api';
import { Loader } from '@/components/common/Loader';
import { format } from 'date-fns';
import { Search, FileText, Trash2, ChevronRight, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

interface Transcript {
  _id: string;
  original_filename: string;
  upload_date: string;
  duration: number;
  language: string;
}

const DashboardPage = () => {
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadTranscripts = async () => {
      try {
        setIsLoading(true);
        const response = await transcribeApi.getTranscriptions();
        setTranscripts(response.data.transcripts);
      } catch (error) {
        console.error('Error fetching transcripts:', error);
        toast.error('Failed to load transcription history');
      } finally {
        setIsLoading(false);
      }
    };
    loadTranscripts();
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!window.confirm('Are you sure you want to delete this transcript?')) return;

    try {
      await transcribeApi.deleteTranscript(id);
      setTranscripts(transcripts.filter(t => t._id !== id));
      toast.success('Transcript deleted successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete transcript');
    }
  };

  const formatDuration = (seconds: number) => {
    if (!seconds) return 'Unknown';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const filteredTranscripts = transcripts.filter(t =>
    t.original_filename.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-white">Dashboard</h1>
          <p className="text-gray-400">Manage your transcription history</p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full md:w-80 pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-gray-500"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="mt-20">
          <Loader message="Loading history..." />
        </div>
      ) : transcripts.length === 0 ? (
        <div className="glass rounded-xl p-12 text-center border-white/5">
          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-500">
            <FileText size={32} />
          </div>
          <h3 className="text-xl font-medium text-white mb-2">No transcriptions yet</h3>
          <p className="text-gray-400 mb-6">Upload an audio or video file to get started.</p>
          <Link
            to="/upload"
            className="inline-block bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
          >
            Upload File
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredTranscripts.map((transcript, index) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              key={transcript._id}
            >
              <Link
                to={`/transcript/${transcript._id}`}
                className="group block glass rounded-xl p-5 border border-white/5 hover:border-primary/30 hover:bg-white/[0.04] transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 group-hover:bg-primary/20 transition-colors">
                      <FileText size={24} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-medium text-white truncate text-lg mb-1">
                        {transcript.original_filename}
                      </h4>
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        <span className="flex items-center gap-1.5">
                          <Clock size={14} />
                          {format(new Date(transcript.upload_date), 'MMM d, yyyy')}
                        </span>
                        {transcript.duration && (
                          <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-xs">
                            {formatDuration(transcript.duration)}
                          </span>
                        )}
                        {transcript.language && (
                          <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-xs uppercase">
                            {transcript.language}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
                    <button
                      onClick={(e) => handleDelete(transcript._id, e)}
                      className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                      <ChevronRight size={18} />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}

          {filteredTranscripts.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              No results found for "{searchQuery}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
