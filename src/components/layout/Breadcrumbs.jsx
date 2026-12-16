import { Link } from "react-router-dom";

export default function Breadcrumbs({ trail }) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <ol>
        <li><Link to="/">Home</Link></li>
        {trail.map((t, i) => (
          <li key={i} aria-current={i === trail.length - 1 ? "page" : undefined}>
            {t.to && i < trail.length - 1 ? <Link to={t.to}>{t.label}</Link> : <span>{t.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
