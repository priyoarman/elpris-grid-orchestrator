type Props = {
  className?: string;
  /** Start the pulse later (ms), so a column of bones pulses like a wave. */
  delay?: number;
};

/**
 * One grey placeholder "bone". It pulses only for people who haven't asked
 * their device to reduce motion; for them it simply stays still.
 */
export function Skeleton({ className = "", delay = 0 }: Props) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-md bg-skeleton motion-safe:animate-skeleton ${className}`}
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
    />
  );
}
