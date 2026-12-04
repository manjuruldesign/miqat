"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SearchIcon } from "./nav-icons";
import { Add, ArrowRight2, CloseCircle, Clock, Flash, SearchNormal1 } from "@/lib/iconsax";
import type { ListingCategory } from "@/lib/storefront/listing";

type SearchResultProduct = {
  id: string;
  name: string;
  slug: string;
  categoryName: string | null;
  price: number | null;
  compareAtPrice: number | null;
};

const RECENT_KEY = "miqat-recent-searches";

function formatBDT(value: number) {
  return `৳${value.toLocaleString("en-US")}`;
}

function readRecent(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function SearchBar({ categories }: { categories: ListingCategory[] }) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultProduct[]>([]);
  const [count, setCount] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => setRecent(readRecent()), [open]);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setCount(0);
      return;
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal })
        .then((r) => r.json())
        .then((data) => {
          setResults(data.results ?? []);
          setCount(data.count ?? 0);
        })
        .catch(() => {});
    }, 200);
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  function saveRecent(term: string) {
    const next = [term, ...recent.filter((t) => t !== term)].slice(0, 5);
    setRecent(next);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  }

  function removeRecent(term: string) {
    const next = recent.filter((t) => t !== term);
    setRecent(next);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  }

  function goToResults(term: string) {
    if (!term.trim()) return;
    saveRecent(term.trim());
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(term.trim())}`);
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger: round icon button, matching the other navbar icon buttons */}
      <button
        type="button"
        aria-label="Search"
        onClick={() => {
          setOpen(true);
          requestAnimationFrame(() => inputRef.current?.focus());
        }}
        className="flex size-10 items-center justify-center rounded-full bg-[#f9f9f9] text-[#0c0a20]"
      >
        <SearchIcon />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-x-0 bottom-0 top-0 z-[55] md:top-[116px] md:z-40 bg-[rgba(14,9,15,0.45)]"
            onClick={() => setOpen(false)}
          />

          {/* Active search field */}
          <div className="fixed left-1/2 top-4 z-[60] flex h-12 md:top-[132px] md:z-50 w-[calc(100%-32px)] max-w-[620px] -translate-x-1/2 items-center gap-3 rounded-full border-[1.5px] border-[var(--color-brand-background,#89122e)] bg-white py-2 pl-5 pr-2 shadow-[0px_0px_0px_4px_rgba(138,18,46,0.14)]">
            <SearchNormal1 size={20} variant="Linear" className="shrink-0 text-[var(--color-greyscale-900,#0c0a20)]" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && goToResults(query)}
              placeholder="Search products..."
              className="min-w-0 flex-1 bg-transparent text-base font-medium tracking-[-0.1px] text-[var(--color-text-primary,#181b25)] placeholder:text-[var(--color-text-tertiary,#717784)] focus:outline-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                <CloseCircle size={20} variant="Linear" className="text-[var(--color-text-tertiary,#717784)]" />
              </button>
            )}
            <span className="hidden rounded-[8px] bg-[var(--color-background-secondary,#f5f7fa)] px-[10px] py-[6px] text-xs font-medium text-[var(--color-text-tertiary,#717784)] md:inline">
              Esc
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-[var(--color-brand-text,#750d2e)] md:hidden"
            >
              Cancel
            </button>
          </div>

          {/* Panel */}
          <div className="fixed left-1/2 top-[76px] z-[60] flex max-h-[calc(100dvh-92px)] md:top-[196px] md:z-50 md:max-h-[calc(100dvh-220px)] w-[calc(100%-32px)] max-w-[1080px] -translate-x-1/2 flex-col-reverse overflow-y-auto md:flex-row md:overflow-hidden rounded-[24px] bg-white shadow-[0px_24px_56px_0px_rgba(26,5,15,0.18)]">
            {/* Left: suggestions */}
            <div
              className="flex w-full shrink-0 flex-col gap-6 p-5 md:w-[320px] md:overflow-y-auto md:p-6"
              style={{
                backgroundImage:
                  "linear-gradient(180deg, rgba(255,255,255,0) 0%, #fff5f0 58%), linear-gradient(90deg, #fff 0%, #fff 100%)",
              }}
            >
              {query.trim() && results.length > 0 && (
                <div className="flex flex-col gap-1">
                  <p className="text-sm text-[var(--color-text-tertiary,#717784)]">Suggestions</p>
                  {results.slice(0, 5).map((r) => (
                    <Link
                      key={r.id}
                      href={`/search?q=${encodeURIComponent(r.name)}`}
                      onClick={() => saveRecent(r.name)}
                      className="flex items-center gap-3 rounded-[10px] p-2 hover:bg-white"
                    >
                      <SearchNormal1 size={16} variant="Linear" className="shrink-0 text-[var(--color-text-tertiary,#717784)]" />
                      <span className="flex-1 truncate text-sm text-[var(--color-text-primary,#181b25)]">{r.name}</span>
                      <ArrowRight2 size={14} variant="Linear" className="shrink-0 text-[var(--color-text-tertiary,#717784)]" />
                    </Link>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-[10px]">
                <p className="text-sm font-medium text-[var(--color-text-tertiary,#717784)]">In categories</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <Link
                      key={c.id}
                      href={`/category/${c.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-[6px] rounded-full border border-[var(--color-border-default,#e1e4ea)] bg-white px-3 py-[6px]"
                    >
                      <span className="text-sm text-[var(--color-text-primary,#181b25)]">{c.name}</span>
                      <span className="text-xs text-[var(--color-text-tertiary,#717784)]">{c.count}</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-[10px]">
                <div className="flex w-full items-center justify-between">
                  <p className="text-sm font-medium text-[var(--color-text-tertiary,#717784)]">Recent searches</p>
                  {recent.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setRecent([]);
                        window.localStorage.removeItem(RECENT_KEY);
                      }}
                      className="text-xs text-[var(--color-brand-text,#750d2e)]"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {recent.length === 0 ? (
                    <p className="text-sm text-[var(--color-text-tertiary,#717784)]">No recent searches yet.</p>
                  ) : (
                    recent.map((term) => (
                      <span
                        key={term}
                        className="flex items-center gap-[6px] rounded-full border border-[var(--color-border-default,#e1e4ea)] bg-white py-[6px] pl-[10px] pr-2"
                      >
                        <Clock size={14} variant="Linear" className="text-[var(--color-text-secondary,#525866)]" />
                        <button type="button" onClick={() => goToResults(term)} className="text-sm text-[var(--color-text-secondary,#525866)]">
                          {term}
                        </button>
                        <button type="button" onClick={() => removeRecent(term)} aria-label={`Remove ${term}`}>
                          <CloseCircle size={14} variant="Linear" className="text-[var(--color-text-tertiary,#717784)]" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right: results */}
            <div className="flex min-w-0 flex-1 flex-col gap-5 px-5 py-5 md:overflow-y-auto md:px-7 md:py-6">
              {query.trim() ? (
                <>
                  <div className="flex w-full flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Flash size={18} variant="Linear" className="text-[var(--color-text-primary,#181b25)]" />
                      <p className="text-lg font-medium text-[var(--color-text-primary,#181b25)]">
                        Trending for &ldquo;{query}&rdquo;
                      </p>
                    </div>
                    {count > 0 && (
                      <Link
                        href={`/search?q=${encodeURIComponent(query)}`}
                        onClick={() => saveRecent(query)}
                        className="flex items-center gap-[6px] text-sm font-medium text-[var(--color-brand-text,#750d2e)]"
                      >
                        See all {count} results
                        <ArrowRight2 size={14} variant="Linear" />
                      </Link>
                    )}
                  </div>

                  {results.length === 0 ? (
                    <p className="text-sm text-[var(--color-text-tertiary,#717784)]">
                      No products match &ldquo;{query}&rdquo; yet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                      {results.map((r) => {
                        const onSale = r.compareAtPrice !== null && r.price !== null && r.compareAtPrice > r.price;
                        return (
                          <div
                            key={r.id}
                            className="flex items-start gap-3.5 rounded-2xl p-2.5 hover:bg-[var(--color-background-secondary,#f5f7fa)]"
                          >
                            <Link
                              href={`/product/${r.slug}`}
                              onClick={() => saveRecent(r.name)}
                              className="flex min-w-0 flex-1 items-start gap-3.5"
                            >
                              <div className="size-[76px] shrink-0 rounded-xl bg-[var(--color-background-tertiary,#f2f5f8)]" />
                              <div className="flex min-w-0 flex-1 flex-col gap-1">
                                <p className="truncate text-base font-medium text-[var(--color-text-primary,#181b25)]">
                                  {r.name}
                                </p>
                                {r.categoryName && (
                                  <p className="truncate text-xs text-[var(--color-text-tertiary,#717784)]">
                                    {r.categoryName}
                                  </p>
                                )}
                                <div className="flex items-center gap-2">
                                  <span className="text-base font-medium text-[var(--color-brand-text,#750d2e)]">
                                    {r.price !== null ? formatBDT(r.price) : "—"}
                                  </span>
                                  {onSale && (
                                    <span className="text-xs text-[var(--color-text-tertiary,#717784)] line-through">
                                      {formatBDT(r.compareAtPrice!)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </Link>
                            <button
                              type="button"
                              aria-label={`Add ${r.name} to bag`}
                              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-border-default,#e1e4ea)] bg-white"
                            >
                              <Add size={16} variant="Linear" className="text-[var(--color-text-primary,#181b25)]" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-[var(--color-text-tertiary,#717784)]">
                  Start typing to see trending products.
                </p>
              )}

              <div className="mt-auto flex w-full items-center justify-between border-t border-[var(--color-border-subtle,#f2f5f8)] pt-4 text-xs text-[var(--color-text-tertiary,#717784)]">
                <p>Press Enter to see all results · ↑ ↓ to navigate</p>
                <p>Cash on delivery across Bangladesh</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
