import { useEffect, useMemo, useState } from "react";
import { useA11y } from "../context/AccessibilityContext";

export default function SearchPage({ posts = [] }) {
  const { announce, speak } = useA11y();
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(9);
  const suggestions = ["Travel", "Food", "Photography", "Art", "Beach", "City"];

  const filteredPosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return posts;
    }

    return posts.filter((post) => {
      const searchableText = [
        post.user,
        post.caption,
        post.altText,
        ...(post.hashtags || []),
      ].join(" ").toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [posts, query]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);

  useEffect(() => {
    const handleVoiceSearch = (event) => {
      setQuery(event.detail?.query || "");
      setVisibleCount(9);
    };

    window.addEventListener("voiceSearch", handleVoiceSearch);
    return () => window.removeEventListener("voiceSearch", handleVoiceSearch);
  }, []);

  const describePost = (post) => {
    speak(
      `${post.user}'s post. ${post.caption} The image shows ${post.altText}.`,
      { force: true }
    );
  };

  return (
    <section className="min-h-full bg-white px-4 pb-6 pt-3 dark:bg-black">
      <div className="sticky top-0 z-10 bg-white pb-3 dark:bg-black">
        <label className="flex items-center rounded-xl bg-zinc-100 px-4 py-3 text-sm text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-3 h-5 w-5" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <span className="sr-only">Search creators, places, and moods</span>
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisibleCount(9);
            }}
            className="min-w-0 flex-1 bg-transparent text-zinc-900 outline-none placeholder:text-zinc-500 dark:text-white"
            placeholder="Search creators, places, and moods"
            type="search"
          />
        </label>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {suggestions.map((tag) => (
          <button
            key={tag}
            type="button"
            data-search-suggestion
            onClick={() => {
              setQuery(tag);
              setVisibleCount(9);
              announce(`Showing search results for ${tag}.`);
            }}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              query.toLowerCase() === tag.toLowerCase()
                ? "border-pink-600 bg-pink-50 text-pink-700 dark:bg-pink-950 dark:text-pink-200"
                : "border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-200"
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-300" role="status" aria-live="polite">
        {filteredPosts.length} result{filteredPosts.length === 1 ? "" : "s"}
        {query ? ` for ${query}` : ""}
      </p>

      <div className="grid grid-cols-3 gap-1">
        {visiblePosts.map((post) => (
          <button
            key={post.id}
            type="button"
            onClick={() => describePost(post)}
            data-search-post
            data-user={post.user}
            data-caption={post.caption}
            data-alt-text={post.altText}
            data-hashtags={(post.hashtags || []).join("|")}
            className="relative aspect-square overflow-hidden bg-zinc-100 text-left focus:outline-none focus:ring-2 focus:ring-pink-400"
            aria-label={`Describe post from ${post.user}`}
          >
            <img src={post.imageUrl} alt={post.altText} loading="lazy" decoding="async" className="h-full w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 text-white">
              <p className="truncate text-xs font-semibold">{post.user}</p>
            </div>
          </button>
        ))}
      </div>

      {visiblePosts.length === 0 && (
        <div className="py-12 text-center text-zinc-500" role="status">
          No posts found. Try another creator, place, or hashtag.
        </div>
      )}

      {visibleCount < filteredPosts.length && (
        <button
          type="button"
          onClick={() => setVisibleCount((count) => count + 6)}
          className="mt-5 w-full rounded-lg border border-zinc-300 py-3 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-white dark:hover:bg-zinc-900"
        >
          Load more results
        </button>
      )}
    </section>
  );
}
