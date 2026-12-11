import { useMemo, useState, type ChangeEvent } from 'react';
import { ImagePlus, X } from 'lucide-react';

export interface AdminImageOption {
  url: string;
  label: string;
}

interface AdminImagePickerProps {
  label: string;
  value?: string;
  images: readonly AdminImageOption[];
  onSelect: (url: string) => void;
  onUploadStateChange?: (uploading: boolean) => void;
  multipleUpload?: boolean;
  selectedImages?: readonly string[];
  onRemoveSelectedImage?: (url: string) => void;
  avatar?: boolean;
  clearable?: boolean;
}

async function responseError(response: Response) {
  const body = await response.json().catch(() => null) as { error?: string } | null;
  return body?.error ?? `La solicitud falló (${response.status}).`;
}

export function AdminImagePicker({
  label,
  value = '',
  images,
  onSelect,
  onUploadStateChange,
  multipleUpload = false,
  selectedImages = [],
  onRemoveSelectedImage,
  avatar = false,
  clearable = false,
}: AdminImagePickerProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const imageOptions = useMemo(() => {
    const options = value ? [{ url: value, label: 'Imagen actual' }, ...images] : [...images];
    const seen = new Set<string>();
    return options.filter((image) => {
      if (!image.url || seen.has(image.url)) return false;
      seen.add(image.url);
      return true;
    });
  }, [images, value]);

  const uploadImages = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    if (!files.length) return;

    setUploading(true);
    onUploadStateChange?.(true);
    setError('');
    setNotice('');
    let uploaded = 0;
    try {
      for (const file of files) {
        const body = new FormData();
        body.set('file', file);
        const response = await fetch('/api/admin/media', { method: 'POST', body });
        if (!response.ok) throw new Error(await responseError(response));
        const result = await response.json() as { url?: unknown };
        if (typeof result.url !== 'string' || !result.url.startsWith('/api/media/')) {
          throw new Error('El servidor no devolvió una ruta de imagen válida.');
        }
        onSelect(result.url);
        uploaded += 1;
      }
      setNotice(`${uploaded} imagen${uploaded === 1 ? '' : 'es'} cargada${uploaded === 1 ? '' : 's'}.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo cargar la imagen.');
    } finally {
      setUploading(false);
      onUploadStateChange?.(false);
    }
  };

  return (
    <div className="admin-image-picker">
      <span className="admin-image-picker-label">{label}</span>
      {multipleUpload ? (
        <div className="admin-image-placeholder admin-image-placeholder-gallery">
          {selectedImages.length ? (
            <div className="admin-gallery-grid">
              {selectedImages.map((url, index) => (
                <div className="admin-gallery-image" key={`${url}-${index}`}>
                  <img alt={`Imagen de galería ${index + 1}`} loading="lazy" src={url} />
                  {onRemoveSelectedImage && (
                    <button aria-label={`Quitar imagen ${index + 1} de la galería`} className="admin-icon-button" onClick={() => onRemoveSelectedImage(url)} type="button"><X size={15} /></button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <>
              <ImagePlus size={19} />
              <span>Selecciona o sube una imagen</span>
            </>
          )}
        </div>
      ) : value ? (
        <img
          alt={`Vista previa: ${label}`}
          className={`admin-image-preview${avatar ? ' admin-image-preview-avatar' : ''}`}
          src={value}
        />
      ) : (
        <div className={`admin-image-placeholder${avatar ? ' admin-image-placeholder-avatar' : ''}`}>
          <ImagePlus size={19} />
          <span>Selecciona o sube una imagen</span>
        </div>
      )}
      <div className="admin-image-picker-actions">
        <label className={`button button-outline admin-upload-button${uploading ? ' is-uploading' : ''}`}>
          <ImagePlus size={16} /> {uploading ? 'Subiendo…' : 'Subir imagen'}
          <input
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            multiple={multipleUpload}
            onChange={(event) => void uploadImages(event)}
            type="file"
          />
        </label>
        {clearable && value && (
          <button className="button button-outline" onClick={() => onSelect('')} type="button">Quitar imagen</button>
        )}
      </div>
      <small className="admin-image-help">JPG, PNG o WebP · máximo 10 MB.</small>
      {imageOptions.length > 0 && (
        <details className="admin-image-library">
          <summary>Elegir una imagen existente ({imageOptions.length})</summary>
          <div className="admin-image-library-grid">
            {imageOptions.map((image) => (
              <button
                aria-label={`Usar imagen: ${image.label}`}
                aria-pressed={image.url === value}
                className={image.url === value ? 'is-selected' : ''}
                key={image.url}
                onClick={() => {
                  setError('');
                  setNotice('');
                  onSelect(image.url);
                }}
                title={image.label}
                type="button"
              >
                <img alt="" loading="lazy" src={image.url} />
                <span>{image.label}</span>
              </button>
            ))}
          </div>
        </details>
      )}
      {error && <span className="admin-message-error admin-image-feedback" role="alert">{error}</span>}
      {notice && <span className="admin-image-feedback" role="status">{notice}</span>}
    </div>
  );
}
