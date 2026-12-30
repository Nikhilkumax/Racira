"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main data-no-ads="true" className="racira-page-container py-12">
      <h1 className="text-2xl font-bold">This page could not be loaded</h1>
      <p className="mt-4">Please try again or return to the homepage.</p>
      <button onClick={reset} className="mt-4 underline">Try again</button>
      <p className="mt-4"><a href="/">Return home</a></p>
    </main>
  );
}
