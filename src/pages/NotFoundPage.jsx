import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import SearchBar from "../components/shared/SearchBar";
import { useDocumentTitle } from "../hooks";

export default function NotFoundPage({ message = "The page you're looking for took a wrong turn." }) {
  useDocumentTitle("Page not found");
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  return (
    <div className="page notfound">
      <div className="nf-code" aria-hidden="true">404</div>
      <h1>Lost in the Tricity?</h1>
      <p className="lead">{message}</p>
      <SearchBar value={q} onChange={setQ} placeholder="Search for something else…" onSubmit={(v) => navigate(`/explore?q=${encodeURIComponent(v)}`)} />
      <div className="cta-actions">
        <Link className="btn btn-primary" to="/">← Back home</Link>
        <Link className="btn btn-ghost" to="/explore">Explore everything</Link>
      </div>
    </div>
  );
}
