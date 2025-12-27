// src/utils/date.js
export const getLocalISODate = (d = new Date()) => {
  // Convert to local YYYY-MM-DD (not UTC)
  const tzOffsetMs = d.getTimezoneOffset() * 60 * 1000;
  return new Date(d.getTime() - tzOffsetMs).toISOString().slice(0, 10);
};
