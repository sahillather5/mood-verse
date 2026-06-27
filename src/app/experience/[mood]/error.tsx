"use client";

import Link from "next/link";

type ErrorProps = {
  error: Error;
  reset: () => void;
};

export default function Error({ error, reset }: ErrorProps) {
  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center px-6 py-16">
      <div className="max-w-2xl rounded-[2rem] border border-white/10 bg-white/5 p-10 text-center backdrop-blur-3xl shadow-2xl shadow-black/40">
        <p className="text-sm uppercase tracking-[0.4em] text-white/60">Experience Error</p>
        <h1 className="mt-6 text-4xl font-semibold text-white">Something went wrong.</h1>
        <p className="mt-4 text-base leading-7 text-white/70">
          We couldn&apos;t load the mood experience.
        </p>
        <p className="mt-2 text-sm text-white/60">{error?.message || "Please try again or return to mood selection."}</p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:brightness-110"
          >
            Try again
          </button>
          <Link href="/mood" className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
            Back to Mood Selection
          </Link>
          <Link href="/" className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
            Back Home
          </Link>
        </div>
      </div>
    </main>
  );
}
