"use client";

import { useEffect } from "react";

/**
 * Global error boundary. This replaces the root layout when a fatal error
 * occurs, so it must render its own <html>/<body> and cannot rely on app
 * providers or global styles.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app] fatal error", error);
  }, [error]);

  return (
    <html lang="en-NG">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b0b0f",
          color: "#f5f5f7",
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          textAlign: "center",
          padding: "2rem",
        }}
      >
        <main style={{ maxWidth: "32rem" }}>
          <p
            style={{
              margin: 0,
              fontSize: "0.7rem",
              fontWeight: 700,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#ff5c8a",
            }}
          >
            Something went wrong
          </p>
          <h1 style={{ margin: "0.75rem 0 0", fontSize: "1.75rem", lineHeight: 1.2 }}>
            We hit an unexpected snag
          </h1>
          <p style={{ margin: "0.75rem 0 0", fontSize: "0.9rem", lineHeight: 1.6, color: "#b7b7c2" }}>
            The page could not load. Try again — if it keeps happening, contact support and include
            the reference below.
          </p>
          {error.digest ? (
            <p style={{ margin: "1rem 0 0", fontFamily: "monospace", fontSize: "0.75rem", color: "#8f8f9d" }}>
              Reference: {error.digest}
            </p>
          ) : null}
          <div style={{ marginTop: "1.75rem", display: "flex", gap: "0.75rem", justifyContent: "center" }}>
            <button
              type="button"
              onClick={reset}
              style={{
                border: 0,
                borderRadius: 999,
                background: "#ff5c8a",
                color: "#0b0b0f",
                padding: "0.7rem 1.25rem",
                fontSize: "0.85rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.2)",
                color: "#f5f5f7",
                padding: "0.7rem 1.25rem",
                fontSize: "0.85rem",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Back to home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
