import React from "react";
import { useToast } from "../context/ui";

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/* WhatsApp has a share URL. Instagram does not, so we use the native share sheet or copy the link. */
export default function ShareButtons({ url, title }) {
  const toast = useToast();
  const copy = async (message) => toast((await copyText(url)) ? message : `Copy this link: ${url}`, "info");
  const instagram = () => {
    if (navigator.share) return navigator.share({ title, url }).catch(() => {});
    return copy("Link copied. Paste it in your Instagram story or message.");
  };

  return (
    <div className="row">
      <a className="button ghost small" href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`} target="_blank" rel="noreferrer">
        WhatsApp
      </a>
      <button className="button ghost small" onClick={instagram}>Instagram</button>
      <button className="button ghost small" onClick={() => copy("Link copied")}>Copy link</button>
    </div>
  );
}
