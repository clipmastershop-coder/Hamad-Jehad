/** The two dots of the Ä are the brass pins that hold a razor together. */
export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display uppercase leading-none ${className}`}>
      <span aria-hidden="true">
        M
        <span className="relative inline-block">
          A
          <span className="absolute left-1/2 top-[-0.13em] flex -translate-x-1/2 gap-[0.13em]">
            <i className="block h-[0.13em] w-[0.13em] rounded-full bg-brass-light" />
            <i className="block h-[0.13em] w-[0.13em] rounded-full bg-brass-light" />
          </span>
        </span>
        ssing
      </span>
      <span className="sr-only">Mässing</span>
    </span>
  );
}
