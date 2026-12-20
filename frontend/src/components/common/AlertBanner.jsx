import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

const ALERT_STYLES = {
  success: {
    wrap: 'bg-lime-dim border-lime/30 text-lime',
    text: 'text-dark-text',
    Icon: CheckCircle2,
  },
  error: {
    wrap: 'bg-accent-redDim border-accent-red/30 text-accent-red',
    text: 'text-dark-text',
    Icon: AlertCircle,
  },
  warning: {
    wrap: 'bg-accent-orangeDim border-accent-orange/30 text-accent-orange',
    text: 'text-dark-text',
    Icon: AlertTriangle,
  },
  info: {
    wrap: 'bg-accent-blueDim border-accent-blue/30 text-accent-blue',
    text: 'text-dark-text',
    Icon: Info,
  },
};

/**
 * Standardized inline feedback banner for success, error, warning, and info states.
 */
export function AlertBanner({
  variant = 'info',
  title,
  message,
  children,
  onDismiss,
  action,
  className = '',
}) {
  const style = ALERT_STYLES[variant] || ALERT_STYLES.info;
  const { Icon } = style;
  const content = message || children;

  if (!content && !title) return null;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 px-4 py-3 rounded-xl border animate-fade-in ${style.wrap} ${className}`}
    >
      <Icon size={17} className="shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex-1 min-w-0 text-sm">
        {title && <p className="font-semibold leading-snug">{title}</p>}
        {content && (
          <div className={`text-xs sm:text-sm ${title ? 'mt-0.5 text-dark-muted' : style.text}`}>
            {content}
          </div>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="p-1 rounded-lg opacity-75 hover:opacity-100 transition-opacity shrink-0"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}

export default AlertBanner;
