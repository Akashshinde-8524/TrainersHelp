import React, { useEffect, useId } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/**
 * Accessible dialog modal portaled directly to document.body so parent scroll/animations
 * never displace centered viewport positioning.
 */
export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 'max-w-lg',
  className = '',
}) {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px] transition-opacity animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Viewport Centering Scroll Frame */}
      <div className="relative min-h-full flex items-center justify-center p-4 sm:p-6">
        <div
          onClick={(e) => e.stopPropagation()}
          className={`relative w-full ${maxWidth} bg-dark-surface border border-dark-border rounded-2xl shadow-elevated overflow-hidden z-10 animate-scale-in ${className}`}
        >
          <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-dark-border">
            <div className="min-w-0">
              {title && (
                <h3 id={titleId} className="text-base font-display font-bold text-dark-text truncate">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs text-dark-muted mt-0.5">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="p-1.5 rounded-lg text-dark-muted hover:text-dark-text hover:bg-dark-tint transition-colors shrink-0"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-5 sm:p-6 max-h-[78vh] overflow-y-auto">{children}</div>

          {footer && (
            <div className="px-5 sm:px-6 py-4 border-t border-dark-border bg-dark-secondary/60 flex items-center justify-end gap-2.5">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

export default Modal;
