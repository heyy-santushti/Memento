import React from "react";

/* Lazy loaded image with a local fallback if a remote URL fails. */
export default function Img({ src, alt, ...rest }) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={(e) => {
        if (!e.currentTarget.dataset.failed) {
          e.currentTarget.dataset.failed = "1";
          e.currentTarget.src = "/img/live-event.svg";
        }
      }}
      {...rest}
    />
  );
}
