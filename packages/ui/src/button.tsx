export function Button({ children, className }: { children: string; className?: string }) {
  return (
    <button className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-80 ${className ?? ''}`}>
      {children}
    </button>
  );
}
