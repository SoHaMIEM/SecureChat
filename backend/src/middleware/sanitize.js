const sanitizeHtml = require('sanitize-html');

/**
 * Sanitize HTML/XSS from text input
 */
const sanitizeText = (text) => {
  return sanitizeHtml(text, {
    allowedTags: [],
    allowedAttributes: {},
    disallowedTagsMode: 'recursiveEscape'
  });
};

/**
 * Validate and sanitize message input
 */
const sanitizeMessage = (req, res, next) => {
  if (req.body.text) {
    req.body.text = sanitizeText(req.body.text.trim());
    
    if (req.body.text.length === 0) {
      return res.status(400).json({ error: 'Message text cannot be empty' });
    }
    
    if (req.body.text.length > 10000) {
      return res.status(400).json({ error: 'Message text too long (max 10000 characters)' });
    }
  }
  
  next();
};

module.exports = {
  sanitizeText,
  sanitizeMessage
};
