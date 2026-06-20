import { useEffect, useRef, useState } from "react";
import { useA11y } from "../context/AccessibilityContext";

const fallbackImages = {
  travel: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&h=900&fit=crop",
  food: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900&h=900&fit=crop",
  city: "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=900&h=900&fit=crop",
  beach: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&h=900&fit=crop",
  art: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=900&h=900&fit=crop",
};

function getSuggestedAltText(caption) {
  const text = caption.toLowerCase();

  if (text.includes("food") || text.includes("ramen") || text.includes("recipe")) {
    return "A plated meal with rich colors and carefully arranged ingredients";
  }

  if (text.includes("beach") || text.includes("ocean")) {
    return "A bright beach scene with clear water and a sandy shore";
  }

  if (text.includes("city") || text.includes("street")) {
    return "A city scene with buildings, light, and urban details";
  }

  if (text.includes("art") || text.includes("paint")) {
    return "An art-focused image with colorful creative materials";
  }

  return "A social photo shared by the user. Edit this description to be more specific.";
}

function getImageForCaption(caption) {
  const text = caption.toLowerCase();

  if (text.includes("food") || text.includes("ramen") || text.includes("recipe")) return fallbackImages.food;
  if (text.includes("beach") || text.includes("ocean")) return fallbackImages.beach;
  if (text.includes("city") || text.includes("street")) return fallbackImages.city;
  if (text.includes("art") || text.includes("paint")) return fallbackImages.art;
  return fallbackImages.travel;
}

function parseHashtags(value) {
  return value
    .split(/[\s,]+/)
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`));
}

export default function CreateContentModal({ isOpen, onClose, onCreatePost, onCreateStory }) {
  const { announce } = useA11y();
  const [mode, setMode] = useState("post");
  const [caption, setCaption] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [hashtags, setHashtags] = useState("");
  const firstFieldRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    window.setTimeout(() => firstFieldRef.current?.focus(), 0);
    announce("Create dialog opened. Add a caption and image description.");
  }, [announce, isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleSuggestAltText = () => {
    const suggestion = getSuggestedAltText(caption);
    setAltText(suggestion);
    announce(`Suggested alt text: ${suggestion}`);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const safeCaption = caption.trim();
    const safeAltText = altText.trim();

    if (!safeCaption) {
      announce("Caption is required.");
      return;
    }

    if (!safeAltText) {
      announce("Image description is required for accessibility.");
      return;
    }

    const payload = {
      caption: safeCaption,
      description: safeCaption,
      imageUrl: imageUrl.trim() || getImageForCaption(safeCaption),
      altText: safeAltText,
      hashtags: parseHashtags(hashtags),
    };

    if (mode === "story") {
      onCreateStory(payload);
    } else {
      onCreatePost(payload);
    }

    setCaption("");
    setImageUrl("");
    setAltText("");
    setHashtags("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-title"
        className="w-full max-w-lg rounded-t-xl bg-white p-4 shadow-xl dark:bg-zinc-950 dark:text-white sm:rounded-xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <h2 id="create-title" className="text-base font-semibold">Create</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Close
          </button>
        </div>

        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <div className="inline-flex rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900" role="tablist" aria-label="Create type">
            {["post", "story"].map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={mode === item}
                onClick={() => setMode(item)}
                className={`rounded-md px-4 py-2 text-sm font-semibold capitalize transition ${
                  mode === item ? "bg-white text-pink-600 shadow-sm dark:bg-black" : "text-zinc-600 dark:text-zinc-300"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <label className="block">
            <span className="text-sm font-semibold">Caption</span>
            <textarea
              ref={firstFieldRef}
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              rows={3}
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-500 dark:border-zinc-700 dark:bg-black"
              placeholder="Write a caption"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold">Image URL</span>
            <input
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-500 dark:border-zinc-700 dark:bg-black"
              placeholder="Optional. A matching demo image is used if empty."
              type="url"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold">Image description for screen readers</span>
            <textarea
              value={altText}
              onChange={(event) => setAltText(event.target.value)}
              rows={2}
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-500 dark:border-zinc-700 dark:bg-black"
              placeholder="Describe what a blind user should know about the image."
            />
          </label>

          <button
            type="button"
            onClick={handleSuggestAltText}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-semibold transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Suggest alt text
          </button>

          {mode === "post" && (
            <label className="block">
              <span className="text-sm font-semibold">Hashtags</span>
              <input
                value={hashtags}
                onChange={(event) => setHashtags(event.target.value)}
                className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-500 dark:border-zinc-700 dark:bg-black"
                placeholder="#travel #food"
              />
            </label>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-pink-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-pink-700"
          >
            Share {mode}
          </button>
        </form>
      </section>
    </div>
  );
}
