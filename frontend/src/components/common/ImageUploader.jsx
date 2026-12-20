import React, { useRef, useState } from 'react';
import { Camera, UploadCloud, Loader2, Link as LinkIcon, Trash2 } from 'lucide-react';
import { uploadApi } from '../../api/uploadApi';
import { resolveAssetUrl } from '../../utils/formatters';

export function ImageUploader({
  value,
  onChange,
  label = 'Profile Photo',
  shape = 'circle', // 'circle' | 'rounded' | 'banner'
  size = 'md', // 'sm' | 'md' | 'lg'
  className = '',
}) {
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [manualUrl, setManualUrl] = useState('');
  const [uploadError, setUploadError] = useState('');

  const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
  const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError('Only JPG, PNG, WebP, or GIF images are supported.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError('Image exceeds the 5MB maximum size limit.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);
    setUploadError('');

    try {
      // Upload to backend /api/upload/image
      const res = await uploadApi.uploadImage(file);
      if (res && res.success && res.data?.url) {
        onChange(res.data.url);
      } else {
        throw new Error(res?.message || 'Upload failed');
      }
    } catch (err) {
      if (err?.isNetworkError) {
        console.warn('Backend image upload unreachable, falling back to local data URL:', err);
        const reader = new FileReader();
        reader.onloadend = () => {
          onChange(reader.result);
        };
        reader.readAsDataURL(file);
      } else {
        setUploadError(err?.message || 'Image upload failed.');
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleManualApply = () => {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;
    const isSafeUrl =
      trimmed.startsWith('https://') ||
      trimmed.startsWith('http://') ||
      trimmed.startsWith('/api/uploads/');
    if (!isSafeUrl) {
      setUploadError('Please enter a valid http:// or https:// image URL.');
      return;
    }
    setUploadError('');
    onChange(trimmed);
    setShowUrlInput(false);
    setManualUrl('');
  };

  const handleClear = () => {
    onChange('');
  };

  // Dimensions
  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
    banner: 'w-full h-40',
  }[size] || 'w-24 h-24';

  const shapeClasses = shape === 'circle' ? 'rounded-full' : shape === 'rounded' ? 'rounded-2xl' : 'rounded-2xl';

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-dark-muted tracking-wide uppercase">
          {label}
        </label>
      )}

      <div className="flex items-center gap-4">
        {/* Avatar / Image Preview Container */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className={`relative group cursor-pointer overflow-hidden border-2 border-dashed border-dark-border hover:border-lime transition-all flex items-center justify-center bg-dark-card ${sizeClasses} ${shapeClasses}`}
          title="Click to upload photo from your device"
        >
          {value ? (
            <img
              src={resolveAssetUrl(value)}
              alt="Preview"
              className={`w-full h-full object-cover transition-transform group-hover:scale-105 ${shapeClasses}`}
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-dark-muted group-hover:text-lime p-2 text-center">
              <Camera className="w-6 h-6 mb-1" />
              <span className="text-[10px] font-bold">Upload</span>
            </div>
          )}

          {/* Mobile tap badge + Desktop Hover Overlay */}
          <div className="md:hidden absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-dark-bg/85 border border-dark-border flex items-center justify-center text-lime shadow-sm pointer-events-none">
            <Camera className="w-3.5 h-3.5" />
          </div>
          <div className="hidden md:flex absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex-col items-center justify-center text-white p-1">
            {isUploading ? (
              <Loader2 className="w-6 h-6 text-lime animate-spin" />
            ) : (
              <>
                <Camera className="w-5 h-5 text-lime mb-1" />
                <span className="text-[10px] font-bold text-center leading-tight">
                  Change Photo
                </span>
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-1.5 flex-1">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/png, image/jpeg, image/jpg, image/webp"
            className="hidden"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-lime text-lime-fg text-xs font-bold hover:bg-lime-hover transition-all disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Upload from Device</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowUrlInput(!showUrlInput)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-dark-tint hover:bg-dark-cardHover text-dark-muted hover:text-dark-text text-xs font-medium border border-dark-border transition-all"
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>Paste URL</span>
            </button>

            {value && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl hover:bg-accent-redDim text-dark-muted hover:text-accent-red text-xs font-medium transition-all"
                title="Remove photo"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <p className="text-[11px] text-dark-muted">
            Supports JPG, PNG, WebP, or GIF. Max 5MB.
          </p>

          {uploadError && (
            <p className="text-[11px] text-accent-red font-medium">{uploadError}</p>
          )}

          {/* Optional Paste URL Input Dropdown */}
          {showUrlInput && (
            <div className="flex items-center gap-2 mt-1">
              <input
                type="url"
                value={manualUrl}
                onChange={(e) => setManualUrl(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="flex-1 bg-dark-input text-dark-text text-xs rounded-xl border border-dark-border px-3 py-1.5 outline-none focus:border-lime"
              />
              <button
                type="button"
                onClick={handleManualApply}
                className="px-2.5 py-1.5 bg-lime text-lime-fg rounded-xl text-xs font-bold"
              >
                Apply
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
