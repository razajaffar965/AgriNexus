import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Upload,
  Camera,
  RefreshCcw,
  Trash2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import {
  validateImageFile,
  fileToDataUrl,
  ACCEPTED_TYPES,
  MAX_FILE_SIZE,
} from '@/utils/image';
import { useLanguage } from '@/context/LanguageContext';
import { cn } from '@/utils/cn';

interface ImageUploaderProps {
  image: string | null;
  onChange: (dataUrl: string | null, file: File | null) => void;
  disabled?: boolean;
}

export function ImageUploader({ image, onChange, disabled }: ImageUploaderProps) {
  const { t } = useLanguage();
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState(false);
  const [initing, setIniting] = useState(false);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  const handleFile = useCallback(
    async (file: File) => {
      const result = validateImageFile(file);
      if (!result.ok) {
        setErrorKey(result.errorKey);
        return;
      }
      setErrorKey(null);
      const dataUrl = await fileToDataUrl(file);
      onChange(dataUrl, file);
    },
    [onChange]
  );

  const startCamera = useCallback(async () => {
    setCameraError(false);
    setIniting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraError(true);
    } finally {
      setIniting(false);
    }
  }, []);

  const capture = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], 'camera-capture.jpg', {
          type: 'image/jpeg',
        });
        const reader = new FileReader();
        reader.onload = () => {
          stopCamera();
          onChange(reader.result as string, file);
        };
        reader.readAsDataURL(file);
      },
      'image/jpeg',
      0.9
    );
  }, [onChange, stopCamera]);

  const retake = () => {
    onChange(null, null);
    void startCamera();
  };

  const remove = () => {
    onChange(null, null);
  };

  return (
    <div>
      <input
        ref={fileRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = '';
        }}
      />

      {cameraActive ? (
        <div className="overflow-hidden rounded-2xl border border-charcoal-200 bg-charcoal-950">
          <video
            ref={videoRef}
            className="aspect-[4/3] w-full object-cover"
            playsInline
            muted
          />
          <div className="flex flex-wrap justify-center gap-3 border-t border-charcoal-800 p-4">
            <button
              type="button"
              onClick={capture}
              disabled={disabled}
              className="btn-primary min-h-11 flex-1 sm:flex-none sm:px-8"
            >
              <Camera className="h-4 w-4" />
              Capture
            </button>
            <button
              type="button"
              onClick={retake}
              disabled={disabled}
              className="btn-secondary min-h-11"
            >
              <RefreshCcw className="h-4 w-4" />
              {t('btn_retake')}
            </button>
            <button
              type="button"
              onClick={() => {
                stopCamera();
                setCameraError(false);
              }}
              disabled={disabled}
              className="btn-ghost min-h-11"
            >
              {t('btn_remove')}
            </button>
          </div>
        </div>
      ) : image ? (
        <div className="overflow-hidden rounded-2xl border border-charcoal-200">
          <div className="bg-charcoal-950">
            <img
              src={image}
              alt="Selected crop photograph"
              className="max-h-[380px] w-full object-contain"
            />
          </div>
          <div className="flex flex-wrap justify-center gap-3 border-t border-charcoal-100 p-4">
            <button
              type="button"
              onClick={retake}
              disabled={disabled}
              className="btn-secondary min-h-11"
            >
              <RefreshCcw className="h-4 w-4" />
              {t('btn_retake')}
            </button>
            <button
              type="button"
              onClick={remove}
              disabled={disabled}
              className="btn-ghost min-h-11 text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
              {t('btn_remove')}
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
          className={cn(
            'rounded-2xl border-2 border-dashed border-charcoal-200 bg-white p-8 text-center transition-colors sm:p-10',
            !disabled && 'hover:border-primary-300 hover:bg-primary-50/40'
          )}
        >
          <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50">
            <Upload className="h-7 w-7 text-primary-500" />
          </span>
          <p className="text-[15px] font-semibold text-charcoal-800">
            {t('upload_prompt')}
          </p>
          <p className="mt-1 text-xs text-charcoal-400">
            {t('upload_formats')}
          </p>
          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={disabled}
              className="btn-secondary w-full min-h-11 sm:w-auto"
            >
              <Upload className="h-4 w-4" />
              {t('btn_upload')}
            </button>
            <button
              type="button"
              onClick={() => void startCamera()}
              disabled={disabled || initing}
              className="btn-primary w-full min-h-11 sm:w-auto"
            >
              {initing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Camera className="h-4 w-4" />
              )}
              {t('btn_camera')}
            </button>
          </div>
        </div>
      )}

      {errorKey && (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {errorKey === 'min_10mb_note' ? t('min_10mb_note') : t('invalid_format')}
        </p>
      )}

      {cameraError && !cameraActive && (
        <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-gold-50 px-3.5 py-3 text-[13px] leading-relaxed text-gold-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {t('camera_error')}
          <button
            type="button"
            onClick={() => void startCamera()}
            className="ml-auto shrink-0 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <p className="mt-2 text-[11px] text-charcoal-400">
        Max {Math.round(MAX_FILE_SIZE / (1024 * 1024))} MB
      </p>
    </div>
  );
}
