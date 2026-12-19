import Link from "next/link";

export default function Brand({ name }: { name: string }) {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 font-display text-3xl font-medium tracking-tight"
    >
      <svg
        width="33"
        height="40"
        viewBox="0 0 34 42"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
        className="text-primary"
      >
        <path d="M10 14C-1 -1 35 -1 24 14M8 14L5 35H29L26 14ZM4 35H30V39H4Z" />
        <path fill="currentColor" d="M4 15L12 8H22L30 15Z" />
        <path
          fill="currentColor"
          stroke="none"
          d="M16 32Q6 30 17 18Q28 31 16 32"
        />
      </svg>
      {name}
    </Link>
  );
}
