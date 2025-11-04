import { useState } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { AlertTriangle, Shield, Info } from 'lucide-react';
import ThreatBadge from './ThreatBadge';
import ThreatModal from './ThreatModal';

export default function MessageBubble({ message, isOwn, isGroup, showAvatar }) {
  const [showThreatModal, setShowThreatModal] = useState(false);

  const isFlagged = message.flagged;
  const threatLevel = message.threatScore;
  const threatLabel = message.threatLabel;

  // In group chats, always show sender name for others' messages
  const shouldShowSenderName = !isOwn && (isGroup || showAvatar);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.8 }}
        className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}
      >
        {showAvatar && !isOwn && (
          <img
            src={message.senderId.avatarUrl || `https://ui-avatars.com/api/?name=${message.senderId.name}`}
            alt={message.senderId.name}
            className="w-8 h-8 rounded-full flex-shrink-0"
          />
        )}
        {!showAvatar && !isOwn && <div className="w-8" />}

        <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} max-w-md relative`}>
          {/* Flagged indicator for recipients */}
          {isFlagged && !isOwn && (
            <ThreatBadge
              threatLevel={threatLevel}
              threatLabel={threatLabel}
              onClick={() => setShowThreatModal(true)}
            />
          )}

          <div
            className={`message-bubble ${
              isOwn ? 'message-bubble-sent' : 'message-bubble-received'
            } ${isFlagged && !isOwn ? 'ring-2 ring-red-400 dark:ring-red-500' : ''}`}
          >
            {shouldShowSenderName && (
              <p className="text-xs font-medium mb-1 text-primary-600 dark:text-primary-400">
                {message.senderId.name}
              </p>
            )}
            <p className="whitespace-pre-wrap break-words">{message.text}</p>
            
            {/* Warning for flagged messages */}
            {isFlagged && !isOwn && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-2 pt-2 border-t border-red-300/30 flex items-center gap-2 text-xs"
              >
                <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
                <span className="text-red-600 dark:text-red-400 font-medium">
                  {threatLabel === 'phishing' ? 'Phishing warning' : 'Spam detected'}
                </span>
                <button
                  onClick={() => setShowThreatModal(true)}
                  className="ml-auto text-red-600 dark:text-red-400 hover:underline"
                >
                  Details
                </button>
              </motion.div>
            )}
          </div>

          <div className="flex items-center gap-2 mt-1 px-1">
            <span className="text-xs text-dark-500 dark:text-dark-400">
              {format(new Date(message.createdAt), 'p')}
            </span>
            {isOwn && (
              <span className="text-xs text-dark-500 dark:text-dark-400">
                {message.status === 'read' ? '✓✓' : '✓'}
              </span>
            )}
            {/* Show shield icon for safe messages (subtle) */}
            {!isFlagged && message.threatScore !== undefined && (
              <Shield className="w-3 h-3 text-green-500 opacity-50" />
            )}
          </div>
        </div>

        {showAvatar && isOwn && (
          <img
            src={message.senderId.avatarUrl || `https://ui-avatars.com/api/?name=${message.senderId.name}`}
            alt={message.senderId.name}
            className="w-8 h-8 rounded-full flex-shrink-0"
          />
        )}
        {!showAvatar && isOwn && <div className="w-8" />}
      </motion.div>

      {/* Threat explanation modal */}
      {showThreatModal && (
        <ThreatModal
          message={message}
          onClose={() => setShowThreatModal(false)}
        />
      )}
    </>
  );
}
