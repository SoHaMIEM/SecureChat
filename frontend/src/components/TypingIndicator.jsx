import { motion } from 'framer-motion';

export default function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="flex items-center gap-3"
    >
      <div className="w-8 h-8 rounded-full bg-dark-200 dark:bg-dark-700" />
      <div className="px-4 py-3 rounded-2xl bg-white dark:bg-dark-700 flex items-center gap-1">
        <div className="w-2 h-2 bg-dark-400 rounded-full typing-dot" />
        <div className="w-2 h-2 bg-dark-400 rounded-full typing-dot" />
        <div className="w-2 h-2 bg-dark-400 rounded-full typing-dot" />
      </div>
    </motion.div>
  );
}
