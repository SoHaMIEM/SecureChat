import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, Shield, Flag, Eye } from 'lucide-react';
import { useApi } from '../store/authStore';
import toast from 'react-hot-toast';

export default function ThreatModal({ message, onClose }) {
  const api = useApi();
  const { threatScore, threatLabel, modelMetadata } = message;

  const handleReport = async () => {
    try {
      await api.post(`/messages/${message._id}/report`, {
        reason: 'Suspicious content flagged by ML model',
      });
      toast.success('Message reported successfully');
      onClose();
    } catch (error) {
      toast.error('Failed to report message');
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-card max-w-lg w-full p-6"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-red-600 dark:text-red-400">
                  Threat Detected
                </h3>
                <p className="text-sm text-dark-600 dark:text-dark-400">
                  ML-powered security analysis
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-dark-100 dark:hover:bg-dark-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Threat Level */}
            <div className="glass-card p-4 bg-red-50/50 dark:bg-red-900/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Threat Level</span>
                <span className="text-sm font-bold text-red-600 dark:text-red-400">
                  {(threatScore * 100).toFixed(0)}%
                </span>
              </div>
              <div className="w-full h-2 bg-dark-200 dark:bg-dark-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${threatScore * 100}%` }}
                  className="h-full bg-gradient-to-r from-orange-500 to-red-600"
                />
              </div>
              <p className="text-sm mt-2 capitalize">
                Classification: <strong>{threatLabel}</strong>
              </p>
            </div>

            {/* Reasons */}
            {modelMetadata?.reasons && modelMetadata.reasons.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Why this was flagged:
                </h4>
                <ul className="space-y-2">
                  {modelMetadata.reasons.map((reason, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-dark-600 dark:text-dark-400"
                    >
                      <span className="text-red-500 mt-0.5">•</span>
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Model Info */}
            {modelMetadata?.model && (
              <div className="text-xs text-dark-500 dark:text-dark-400 border-t border-dark-200 dark:border-dark-700 pt-3">
                <p>Model: {modelMetadata.model}</p>
                <p>Analyzed: {new Date(modelMetadata.timestamp).toLocaleString()}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleReport}
                className="flex-1 btn-primary bg-red-600 hover:from-red-600 hover:to-red-700 flex items-center justify-center gap-2"
              >
                <Flag className="w-4 h-4" />
                Report Message
              </button>
              <button
                onClick={onClose}
                className="flex-1 btn-secondary flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4" />
                Ignore Warning
              </button>
            </div>

            <p className="text-xs text-center text-dark-500 dark:text-dark-400">
              This message was automatically analyzed by our AI security system
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
