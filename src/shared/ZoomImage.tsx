import { useState } from "react";
import { Expand } from "lucide-react";
import { ImagePreview } from "./ImagePreview";

type Props = {
  src: string;
  title: string;
  className: string;
  compact?: boolean;
};

export function ZoomImage({ src, title, className, compact }: Props) {
  const [open, show] = useState(false);
  return (
    <>
      <button
        type="button"
        className={compact ? "zoomPhoto" : "expandSample"}
        aria-label={"Ampliar " + title}
        aria-haspopup="dialog"
        onClick={() => show(true)}
      >
        <img className={className} src={src} alt="" />
        <Expand aria-hidden="true" />
      </button>
      {open && (
        <ImagePreview
          portrait={className === "avatar"}
          title={title}
          src={src}
          onClose={() => show(false)}
        />
      )}
    </>
  );
}
