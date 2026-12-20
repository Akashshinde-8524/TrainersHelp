export function formatCurrencyINR(amount) {
  if (amount == null) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function formatTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatShortDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString.includes('T') ? dateString : dateString + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
}

const RAW_API_URL = import.meta.env.VITE_API_URL || '/api';

// Derive backend origin (e.g. "https://api.example.com") when VITE_API_URL is absolute
// (separate frontend/backend hosts like Hostinger + Railway). When relative ("/api"), stays "".
const BACKEND_ORIGIN = /^https?:\/\//i.test(RAW_API_URL)
  ? RAW_API_URL.replace(/\/api\/?$/i, '').replace(/\/+$/, '')
  : '';

export function resolveAssetUrl(url) {
  if (!url || typeof url !== 'string') return url;
  const trimmed = url.trim();
  if (trimmed.startsWith('/api/uploads/')) {
    return `${BACKEND_ORIGIN}${trimmed}`;
  }
  return trimmed;
}
