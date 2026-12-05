"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SearchIcon } from "./nav-icons";
import { useNavbarSearch } from "./navbar-search-context";
import { Add, ArrowRight2, BagHappy, CloseCircle, Clock, Flash, SearchNormal1 } from "@/lib/iconsax";
import { productImages } from "@/lib/storefront/product-content";
import type { ListingCategory } from "@/lib/storefront/listing";
import type { SearchCategoryHit, SearchResultProduct } from "@/app/api/search/route";

const RECENT_KEY = "miqat-recent-searches";
const bdt = (n: number) => `৳${n.toLocaleString("en-US")}`;

function readRecent(): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 6) : [];
  } catch {
    return [];
  }
}
function writeRecent(list: string[]) {
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable */
  }
}

/** Short category names, as used in the navbar menus. */
const SHORT: Record<string, string> = {
  "Islamic Books": "Books",
  "Attar & Fragrances": "Fragrance",
  "Panjabi & Clothing": "Fashion",
  "Islamic Gifts": "Gift items",
};
const short = (name: string | null) => (name ? SHORT[name] ?? name : null);

/** Short descriptor under a result name, e.g. "Fragrance · 6ml" or "Bundle · Gift items". */
function descriptor(r: SearchResultProduct) {
  const size = r.name.includes("·") ? r.name.split("·").pop()!.trim() : null;
  if (r.slug.endsWith("-bundle")) return ["Bundle", short(r.categoryName)].filter(Boolean).join(" · ");
  return [short(r.categoryName), size].filter(Boolean).join(" · ");
}

/** Query-completion suggestions built from matching product names. */
function buildSuggestions(q: string, results: SearchResultProduct[]): string[] {
  const query = q.toLowerCase();
  const out: string[] = [];
  for (const r of results) {
    const s = r.name.toLowerCase().replace(/\s*·\s*/g, " ");
    if (s.includes(query) && s !== query && !out.includes(s)) out.push(s);
  }
  return out.slice(0, 5);
}

function Highlight({ text, query }: { text: string; query: string }) {
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (!query || i < 0) return <>{text}</>;
  const end = i + query.length;
  return (
    <>
      {text.slice(0, i)}
      <span className="font-medium">{text.slice(i, end)}</span>
      {text.slice(end)}
    </>
  );
}

/** Navbar search icon button; hidden while the field is open (Figma 4470:26047). */
export function SearchTrigger() {
  const { open, setOpen } = useNavbarSearch();
  if (open) return null;
  return (
    <button
      type="button"
      aria-label="Search"
      aria-keyshortcuts="/"
      onClick={() => setOpen(true)}
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f9f9f9] text-[#0c0a20] transition-colors hover:bg-[#f2f2f3]"
    >
      <SearchIcon />
    </button>
  );
}

/** Active search field and typing panel (Figma 4470:25888 and 4246:117475). */
export function SearchBar({ categories }: { categories: ListingCategory[] }) {
  const { open, setOpen } = useNavbarSearch();
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultProduct[]>([]);
  const [hits, setHits] = useState<SearchCategoryHit[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [active, setActive] = useState(0);

  const q = query.trim();
  const showPanel = open && q.length > 0;

  // "/" opens search from anywhere, unless the visitor is typing in a field.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (e.key === "/" && !open && !(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))) {
        e.preventDefault();
        setOpen(true);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (!open) return;
    setRecent(readRecent()); // eslint-disable-line react-hooks/set-state-in-effect -- sync from localStorage when opened
    // On the results page, reopen with the current search so it can be refined.
    if (window.location.pathname === "/search") {
      const current = new URLSearchParams(window.location.search).get("q") ?? "";
      if (current) setQuery(current);
    }
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
    function onDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  useEffect(() => {
    if (!q) return;
    const controller = new AbortController();
    const t = setTimeout(() => {
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then((r) => r.json())
        .then((d) => {
          setResults(d.results ?? []);
          setHits(d.categories ?? []);
          setCount(d.count ?? 0);
          setActive(0);
          setLoading(false);
        })
        .catch(() => {});
    }, 180);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [q]);

  if (!open) return null;

  const suggestions = buildSuggestions(q, results);
  const chips: SearchCategoryHit[] = hits.length
    ? hits
    : categories.filter((c) => c.count > 0).map((c) => ({ name: c.name, slug: c.slug, count: c.count }));

  function saveRecent(term: string) {
    const next = [term, ...recent.filter((t) => t !== term)].slice(0, 6);
    setRecent(next);
    writeRecent(next);
  }
  function removeRecent(term: string) {
    const next = recent.filter((t) => t !== term);
    setRecent(next);
    writeRecent(next);
  }
  function close() {
    setOpen(false);
    setQuery("");
  }
  function goToResults(term: string) {
    const t = term.trim();
    if (!t) return;
    saveRecent(t);
    close();
    router.push(`/search?q=${encodeURIComponent(t)}`);
  }
  function openProduct(p: SearchResultProduct) {
    saveRecent(q);
    close();
    router.push(`/product/${p.slug}`);
  }
  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" && results.length) {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp" && results.length) {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      goToResults(query);
    }
  }

  return (
    <div
      ref={wrapRef}
      className="absolute inset-x-3 top-1/2 z-[60] -translate-y-1/2 md:inset-x-8 lg:relative lg:inset-x-auto lg:top-auto lg:z-auto lg:-my-1 lg:mr-2 lg:min-w-0 lg:flex-1 lg:translate-y-0"
    >
      {/* Field */}
      <div
        className={`flex h-12 items-center gap-3 rounded-full border-[1.5px] bg-white py-2 pl-5 pr-4 transition-[border-color,box-shadow] lg:pr-5 ${
          q ? "border-[#89122e] shadow-[0px_0px_0px_4px_rgba(137,18,46,0.12)]" : "border-[#e1e4ea]"
        }`}
      >
        <SearchIcon className="shrink-0 text-[#89122e]" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls="navbar-search-panel"
          aria-activedescendant={showPanel && results[active] ? `search-result-${results[active].id}` : undefined}
          aria-label="Search products"
          enterKeyHint="search"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Search anything..."
          className="min-w-0 flex-1 bg-transparent text-base leading-6 tracking-[-0.1px] text-[#181b25] caret-[#89122e] placeholder:text-[#99a0ae] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="button"
          onClick={() => {
            if (query) {
              setQuery("");
              inputRef.current?.focus();
            } else close();
          }}
          aria-label={query ? "Clear search" : "Close search"}
          className="shrink-0 text-[#525866] transition-colors hover:text-[#181b25]"
        >
          <CloseCircle size={20} variant="Linear" />
        </button>
        <button type="button" onClick={close} className="shrink-0 text-sm font-medium text-[#750d2e] lg:hidden">
          Cancel
        </button>
      </div>

      {/* Panel */}
      {showPanel && (
        <div
          id="navbar-search-panel"
          className="absolute inset-x-0 top-[calc(100%+8px)] flex max-h-[calc(100dvh-140px)] flex-col overflow-y-auto rounded-[24px] bg-white shadow-[0px_24px_56px_0px_rgba(26,5,15,0.18)] lg:inset-x-auto lg:left-1/2 lg:top-[calc(100%+6px)] lg:max-h-[calc(100dvh-160px)] lg:w-[min(1080px,calc(100vw-64px))] lg:-translate-x-1/2 lg:flex-row lg:overflow-hidden"
        >
          {/* Suggestions column */}
          <div className="order-2 flex w-full shrink-0 flex-col gap-6 bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,#fff5f0_57.75%),linear-gradient(90deg,#fff_0%,#fff_100%)] p-6 lg:order-none lg:w-[320px] lg:overflow-y-auto">
            {suggestions.length > 0 && (
              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium leading-5 tracking-[-0.1px] text-[#717784]">Suggestions</p>
                {suggestions.map((s, i) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => goToResults(s)}
                    className={`flex w-full items-center gap-3 rounded-[10px] p-2 text-left transition-colors hover:bg-white ${i === 0 ? "bg-white" : ""}`}
                  >
                    <SearchNormal1 size={16} variant="Linear" className="shrink-0 text-[#525866]" />
                    <span className="min-w-0 flex-1 truncate text-sm leading-5 tracking-[-0.1px] text-[#181b25]">
                      <Highlight text={s} query={q} />
                    </span>
                    <ArrowRight2 size={14} variant="Linear" className="shrink-0 text-[#525866]" />
                  </button>
                ))}
              </div>
            )}

            {chips.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <p className="text-sm font-medium leading-5 tracking-[-0.1px] text-[#717784]">In categories</p>
                <div className="flex flex-wrap gap-2">
                  {chips.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/category/${c.slug}`}
                      onClick={close}
                      className="flex items-center gap-1.5 rounded-full border border-[#e1e4ea] bg-white px-3 py-1.5 font-medium tracking-[-0.1px] transition-colors hover:border-[#cacfd8]"
                    >
                      <span className="text-sm leading-5 text-[#181b25]">{short(c.name)}</span>
                      <span className="text-xs leading-4 text-[#717784]">{c.count}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {recent.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between font-medium tracking-[-0.1px]">
                  <p className="text-sm leading-5 text-[#717784]">Recent searches</p>
                  <button
                    type="button"
                    onClick={() => {
                      setRecent([]);
                      writeRecent([]);
                    }}
                    className="text-xs leading-4 text-[#750d2e] hover:underline"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recent.map((term) => (
                    <span key={term} className="flex items-center gap-1.5 rounded-full border border-[#e1e4ea] bg-white py-1.5 pl-2.5 pr-2">
                      <Clock size={14} variant="Linear" className="text-[#525866]" />
                      <button
                        type="button"
                        onClick={() => setQuery(term)}
                        className="text-sm leading-5 tracking-[-0.1px] text-[#525866] hover:text-[#181b25]"
                      >
                        {term}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRecent(term)}
                        aria-label={`Remove ${term}`}
                        className="text-[#99a0ae] hover:text-[#525866]"
                      >
                        <CloseCircle size={14} variant="Linear" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Results column */}
          <div className="order-1 flex min-h-0 min-w-0 flex-1 flex-col gap-5 px-4 py-6 sm:px-5 lg:order-none lg:overflow-y-auto lg:px-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <Flash size={18} variant="Linear" className="shrink-0 text-[#89122e]" />
                <p className="truncate text-lg font-medium leading-7 tracking-[-0.1px] text-[#181b25]">
                  Trending for &ldquo;{q}&rdquo;
                </p>
              </div>
              {count > 0 && (
                <button
                  type="button"
                  onClick={() => goToResults(q)}
                  className="flex items-center gap-1.5 text-sm font-medium leading-5 tracking-[-0.1px] text-[#750d2e] hover:underline"
                >
                  See all {count} {count === 1 ? "result" : "results"}
                  <ArrowRight2 size={14} variant="Linear" />
                </button>
              )}
            </div>

            {results.length === 0 ? (
              <p className="py-6 text-sm leading-5 text-[#717784]">
                {loading ? "Searching…" : <>No products match &ldquo;{q}&rdquo; yet. Try a category or a shorter word.</>}
              </p>
            ) : (
              <ul role="listbox" aria-label="Products" className="grid flex-1 grid-cols-1 content-start gap-x-3 gap-y-1 sm:grid-cols-2">
                {results.map((r, i) => {
                  const onSale = r.compareAtPrice !== null && r.price !== null && r.compareAtPrice > r.price;
                  const img = productImages(r.slug, [])[0];
                  return (
                    <li
                      key={r.id}
                      id={`search-result-${r.id}`}
                      role="option"
                      aria-selected={i === active}
                      onMouseEnter={() => setActive(i)}
                      className={`flex items-start gap-3.5 rounded-[16px] p-2.5 transition-colors ${i === active ? "bg-[#f5f7fa]" : ""}`}
                    >
                      <button type="button" onClick={() => openProduct(r)} className="flex min-w-0 flex-1 items-start gap-3.5 text-left">
                        <span className="relative size-[76px] shrink-0 overflow-hidden rounded-[12px] bg-[#f2f5f8]">
                          {img ? (
                            <Image src={img} alt="" fill sizes="76px" className="object-cover" />
                          ) : (
                            <span className="flex size-full items-center justify-center text-[#cacfd8]">
                              <BagHappy size={24} variant="Linear" />
                            </span>
                          )}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-1 font-medium tracking-[-0.1px]">
                          <span className="truncate text-base leading-6 text-[#181b25]">{r.name}</span>
                          <span className="truncate text-xs leading-4 text-[#717784]">{descriptor(r)}</span>
                          <span className="flex items-center gap-2">
                            <span className="text-base leading-6 text-[#d54033]">{r.price !== null ? bdt(r.price) : "—"}</span>
                            {onSale && <s className="text-xs leading-4 text-[#d54033] opacity-60">{bdt(r.compareAtPrice!)}</s>}
                          </span>
                        </span>
                      </button>
                      <Link
                        href={`/product/${r.slug}`}
                        onClick={() => {
                          saveRecent(q);
                          close();
                        }}
                        aria-label={`Choose options for ${r.name}`}
                        className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#e1e4ea] bg-white text-[#181b25] transition-colors hover:border-[#89122e] hover:text-[#89122e]"
                      >
                        <Add size={16} variant="Linear" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-auto hidden items-center justify-between gap-4 border-t border-[#f2f5f8] pt-4 text-xs font-medium leading-4 tracking-[-0.1px] text-[#717784] sm:flex">
              <p className="whitespace-pre">Press Enter to see all results  ·  ↑ ↓ to navigate</p>
              <p>Cash on delivery across Bangladesh</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
