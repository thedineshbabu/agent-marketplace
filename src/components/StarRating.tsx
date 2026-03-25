import { DS } from "../theme/tokens";

interface StarRatingProps {
  rating: number;
}

export function StarRating({ rating }: StarRatingProps) {
  return (
    <span
      aria-label={`Rating: ${rating} out of 5`}
      style={{ color: DS.secondary, fontSize: 12, letterSpacing: 1 }}
    >
      <span aria-hidden="true">
        {"★".repeat(Math.floor(rating))}
        {"☆".repeat(5 - Math.floor(rating))}
      </span>
      <span
        style={{
          color: DS.onSurfaceVariant,
          marginLeft: 4,
          fontFamily: "Inter, sans-serif",
          fontWeight: 500,
        }}
      >
        {rating}
      </span>
    </span>
  );
}
