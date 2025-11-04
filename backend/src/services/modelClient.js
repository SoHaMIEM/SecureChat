const axios = require('axios');

const MODEL_SERVICE_URL = process.env.MODEL_SERVICE_URL || 'http://localhost:8080';
const THREAT_THRESHOLD = parseFloat(process.env.THREAT_THRESHOLD) || 0.6;
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // ms

/**
 * Exponential backoff retry utility
 */
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Call ML model service to predict threat level
 * @param {string} text - Message text to analyze
 * @param {string} senderId - User ID of sender
 * @param {string} conversationId - Conversation ID
 * @returns {Promise<Object>} Prediction result
 */
async function predictThreat(text, senderId = null, conversationId = null) {
  let lastError;
  
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await axios.post(`${MODEL_SERVICE_URL}/predict`, {
        text,
        senderId,
        conversationId
      }, {
        timeout: 10000, // 10 second timeout
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      const { score, label, details } = response.data;
      
      // Determine if message should be flagged
      const flagged = score >= THREAT_THRESHOLD;
      
      return {
        flagged,
        threatScore: score,
        threatLabel: label,
        modelMetadata: {
          ...details,
          threshold: THREAT_THRESHOLD,
          timestamp: new Date().toISOString(),
          attempt
        }
      };
      
    } catch (error) {
      lastError = error;
      
      // Don't retry on client errors (4xx)
      if (error.response && error.response.status >= 400 && error.response.status < 500) {
        console.error(`Model service client error: ${error.message}`);
        break;
      }
      
      // Log and retry on server errors or network issues
      console.warn(`Model service error (attempt ${attempt}/${MAX_RETRIES}):`, error.message);
      
      if (attempt < MAX_RETRIES) {
        await sleep(RETRY_DELAY * Math.pow(2, attempt - 1)); // Exponential backoff
      }
    }
  }
  
  // Fallback: if model service is down, mark as safe but log for manual review
  console.error('Model service unavailable after retries:', lastError?.message);
  console.error('⚠️  Message marked as safe (fallback). Manual review recommended.');
  
  return {
    flagged: false,
    threatScore: 0,
    threatLabel: 'safe',
    modelMetadata: {
      error: 'Model service unavailable',
      fallback: true,
      requiresManualReview: true,
      timestamp: new Date().toISOString()
    }
  };
}

/**
 * Health check for model service
 */
async function checkModelHealth() {
  try {
    const response = await axios.get(`${MODEL_SERVICE_URL}/health`, {
      timeout: 5000
    });
    return response.status === 200;
  } catch (error) {
    console.error('Model service health check failed:', error.message);
    return false;
  }
}

module.exports = {
  predictThreat,
  checkModelHealth,
  THREAT_THRESHOLD
};
