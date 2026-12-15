import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/auth";
import { useFavorites, useItems } from "../context/data";
import { useToast } from "../context/ui";
import CardGrid, { Skeletons } from "../components/CardGrid";
import ShareButtons from "../components/ShareButtons";
import { useSeo } from "../hooks";

export function FavoritesList() {
  const { ids } = useFavorites();
  const { items, loading } = useItems();
  const { user } = useAuth();
  const toast = useToast();
  const [link, setLink] = useState("");
  const saved = items.filter((i) => ids.includes(i.id));

  async function share() {
    try {
      const { id } = await api("/shares", { method: "POST", body: { ids, name: user?.name } });
      setLink(`${window.location.origin}/shared/${id}`);
    } catch (err) {
      toast(err.message, "error");
    }
  }

  if (loading) return <Skeletons count={3} />;
  if (!saved.length) {
    return <div className="state"><h2>Nothing saved yet</h2><p>Tap a heart to save it here.</p><Link className="button" to="/explore">Explore</Link></div>;
  }
  return (
    <>
      <button className="button ghost" onClick={share}>Share my list</button>
      {link && (
        <div className="panel">
          <p><a href={link}>{link}</a></p>
          <ShareButtons url={link} title="My Memento wishlist" />
        </div>
      )}
      <CardGrid items={saved} />
    </>
  );
}

export default function Favorites() {
  useSeo("Wishlist");
  return <div className="container"><h1>Your wishlist</h1><FavoritesList /></div>;
}

export function Shared() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useSeo("Shared list");

  useEffect(() => {
    api(`/shares/${id}`).then(setData).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="state"><h2>{error}</h2><Link className="button" to="/">Home</Link></div>;
  return <div className="container"><h1>{data ? `${data.name}'s wishlist` : "Loading…"}</h1>{data ? <CardGrid items={data.items} /> : <Skeletons />}</div>;
}
