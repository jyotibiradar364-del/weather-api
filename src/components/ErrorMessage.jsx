import React from 'react';

function isRateLimitError(message) {
  if (!message || typeof message !== 'string') return false;
  return /rate limit|usage limit|subscription plan|exceeded|monthly request/i.test(message);
}

export function ErrorMessage({ message }) {
  if (!message) return null;
  return (
    <div className={`error-msg ${isRateLimitError(message) ? 'rate-limit' : ''}`}>
      {message}
    </div>
  );
}
