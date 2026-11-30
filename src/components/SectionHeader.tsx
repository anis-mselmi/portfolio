interface SectionHeaderProps {
  /** Kept for callers; the desktop layout doesn't number its folders. */
  index?: string;
  title: string;
  standfirst?: string;
}

/** A folder on the desktop: icon, white name label, and a one-line note. */
export function SectionHeader({ title, standfirst }: SectionHeaderProps) {
  return (
    <div className="mb-5 sm:mb-8">
      <div className="flex items-center gap-3">
        <svg
          width="40"
          height="32"
          viewBox="0 0 20 16"
          shapeRendering="crispEdges"
          className="shrink-0 drop-shadow-[2px_2px_0_#000]"
          aria-hidden
        >
          <path fill="#000" d="M0 1h8l1 2h11v13H0z" />
          <path fill="#fff" d="M1 2h6l1 2h11v2H1z" />
          <path fill="#ccccff" d="M1 6h18v9H1z" />
          <path fill="#000" d="M1 6h18v1H1z" />
        </svg>
        <h2 className="folder-label text-[1.55rem] sm:text-[2.4rem]">{title}</h2>
      </div>
      {standfirst && (
        <p className="mt-3 max-w-2xl text-[0.95rem] sm:text-[1.05rem]">
          <span className="folder-note">{standfirst}</span>
        </p>
      )}
    </div>
  );
}
