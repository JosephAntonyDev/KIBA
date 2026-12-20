import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import "./preview.css";

type Props = {
  title: string;
  portrait?: boolean;
  src?: string;
  onClose: () => void;
  children?: ReactNode;
  error?: string;
};
export function ImagePreview({
  title,
  src,
  onClose,
  children,
  error,
  portrait,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      className="imagePreview"
      aria-label={title}
      onCancel={onClose}
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
    >
      <div className="previewContent">
        <div className="spread">
          <strong>{title}</strong>
          <button
            type="button"
            aria-label="Cerrar vista previa"
            onClick={onClose}
          >
            <X />
          </button>
        </div>
        {src ? (
          <img
            className={portrait ? "previewPortrait" : undefined}
            src={src}
            alt={title}
          />
        ) : (
          !error && <span role="status">Preparando imagen…</span>
        )}
        {error && <small role="alert">{error}</small>}
        {children}
      </div>
    </dialog>,
    document.body,
  );
}
