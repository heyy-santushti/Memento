import React, { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import ItemCard, { ActionButton } from "./ItemCard";
import Modal from "./Modal";
import Img from "./Img";
import { useFavorites } from "../context/data";
import { formatDate, imageOf, priceLabel } from "../utils/format";

export function Skeletons({ count = 6 }) {
  return (
    <div className="grid" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card skeleton">
          <div className="card-media" />
          <div className="card-body">
            <span />
            <span />
            <span />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CardGrid({ items }) {
  const { ids, toggle } = useFavorites();
  const [preview, setPreview] = useState(null);
  const close = useCallback(() => setPreview(null), []);

  return (
    <>
      <div className="grid">
        {items.map((item) => (
          <ItemCard key={item.id} item={item} liked={ids.includes(item.id)} onToggle={toggle} onQuickView={setPreview} note={item.reason} />
        ))}
      </div>
      {preview && (
        <Modal title={preview.name} onClose={close}>
          <Img className="modal-image" src={imageOf(preview)} alt={preview.name} />
          <p>{preview.description}</p>
          <p>
            <strong>{priceLabel(preview)}</strong> • {formatDate(preview.date)} • {preview.location}, {preview.city}
          </p>
          <div className="row">
            <Link className="button ghost" to={`/item/${preview.id}`}>
              Full details
            </Link>
            {preview.type !== "food" && preview.available !== 0 && <ActionButton item={preview} />}
          </div>
        </Modal>
      )}
    </>
  );
}
