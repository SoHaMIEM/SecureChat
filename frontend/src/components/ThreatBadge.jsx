import { motion } from 'framer-motion';
import { AlertTriangle, ShieldAlert } from 'lucide-react';

export default function ThreatBadge({ threatLevel, threatLabel, onClick }) {
  const getColor = () => {
    if (threatLevel >= 0.8) return 'from-red-500 to-red-600';
    if (threatLevel >= 0.6) return 'from-orange-500 to-red-500';
    return 'from-yellow-500 to-orange-500';
  };

  return (
    <motion.button
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="flagged-indicator"
      style={{
        background: `linear-gradient(135deg, ${getColor()})`,
      }}
      title={`${threatLabel} detected - Click for details`}
    >
      <AlertTriangle className="w-4 h-4" />
    </motion.button>
  );
}
