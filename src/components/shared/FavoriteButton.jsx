import { memo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toggleFavorite } from "../../store/slices";
import { useToast } from "../../context/ToastContext";

function FavoriteButton({ item, className = "" }) {
  const dispatch = useDispatch();
  const toast = useToast();
  const liked = useSelector((s) => s.favorites.includes(item.id));

  return (
    <button
      type="button"
      className={`heart ${liked ? "liked" : ""} ${className}`}
      aria-pressed={liked}
      aria-label={liked ? `Remove ${item.title} from favorites` : `Add ${item.title} to favorites`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        dispatch(toggleFavorite(item.id));
        if (liked) toast.info("Removed from favorites");
        else toast.success("Added to favorites ❤️");
      }}
    >
      <span aria-hidden="true">{liked ? "♥" : "♡"}</span>
    </button>
  );
}

export default memo(FavoriteButton);
