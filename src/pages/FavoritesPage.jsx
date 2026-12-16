import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearFavorites } from "../store/slices";
import { useCatalog, useDocumentTitle } from "../hooks";
import { useToast } from "../context/ToastContext";
import { ConfirmDialog, EmptyState } from "../components/ui";
import ItemCard from "../components/shared/ItemCard";
import Breadcrumbs from "../components/layout/Breadcrumbs";

export default function FavoritesPage() {
  useDocumentTitle("Favorites");
  const dispatch = useDispatch();
  const toast = useToast();
  const items = useCatalog();
  const favIds = useSelector((s) => s.favorites);
  const [confirm, setConfirm] = useState(false);
  const favs = useMemo(() => favIds.map((id) => items.find((i) => i.id === id)).filter(Boolean), [favIds, items]);

  return (
    <div className="page">
      <Breadcrumbs trail={[{ label: "Favorites" }]} />
      <div className="dash-title">
        <h1>Favorites</h1>
        {favs.length > 0 && (
          <button className="text-btn danger" onClick={() => setConfirm(true)}>
            Clear all
          </button>
        )}
      </div>

      {favs.length === 0 ? (
        <EmptyState
          icon="♡"
          title="No favorites yet"
          text="Tap the heart on anything you love and it'll show up here."
          action={<Link to="/explore" className="btn btn-primary">Discover things to love</Link>}
        />
      ) : (
        <div className="card-grid">
          {favs.map((i, n) => (
            <ItemCard key={i.id} item={i} index={n} />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirm}
        danger
        title="Remove all favorites?"
        message={`This removes ${favs.length} saved item(s).`}
        confirmLabel="Remove all"
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          dispatch(clearFavorites());
          toast.info("Favorites cleared");
        }}
      />
    </div>
  );
}
