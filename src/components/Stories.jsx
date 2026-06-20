import { useA11y } from "../context/AccessibilityContext";
import { useState } from "react";

export default function Stories({ stories, onAddStory }) {
  const { announce } = useA11y();
  const [selectedStory, setSelectedStory] = useState(null);

  const openStory = (story) => {
    setSelectedStory(story);
    announce(`Opening story from ${story.user}: ${story.description}`);
  };

  return (
    <>
      <div
        className="flex gap-4 overflow-x-auto px-4 py-3 scrollbar-hide"
        role="region"
        aria-label="User Stories"
      >
        <button
          type="button"
          onClick={onAddStory}
          className="group flex flex-shrink-0 flex-col items-center gap-1.5 focus:outline-none"
          aria-label="Create your story"
        >
          <div className="flex h-[4.55rem] w-[4.55rem] items-center justify-center rounded-full border-2 border-dashed border-zinc-300 bg-zinc-50 text-2xl font-semibold text-pink-600 transition group-hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900">
            +
          </div>
          <span className="max-w-[4.75rem] truncate text-[0.72rem] font-medium text-zinc-800 dark:text-zinc-100">
            Your story
          </span>
        </button>

        {stories.map((story) => (
          <button
            key={story.id}
            onClick={() => openStory(story)}
            className="group flex flex-shrink-0 flex-col items-center gap-1.5 focus:outline-none"
            aria-label={`View story from ${story.user}. ${story.description}`}
          >
            <div className="rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[2px] transition-transform group-hover:scale-105 group-focus:scale-105">
              <div className="h-[4.25rem] w-[4.25rem] overflow-hidden rounded-full border-2 border-white bg-zinc-200 dark:border-black">
                <img
                  src={story.imageUrl || `https://i.pravatar.cc/150?u=${story.id}`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <span className="max-w-[4.75rem] truncate text-[0.72rem] font-medium text-zinc-800 dark:text-zinc-100">
              {story.user}
            </span>
          </button>
        ))}
      </div>

      {selectedStory && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4" role="presentation">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="story-title"
            className="relative flex h-full max-h-[720px] w-full max-w-md flex-col overflow-hidden rounded-xl bg-zinc-950 text-white"
          >
            <div className="absolute left-4 right-4 top-4 z-10 h-1 rounded-full bg-white/60" />
            <button
              type="button"
              onClick={() => setSelectedStory(null)}
              className="absolute right-3 top-7 z-20 rounded-full bg-black/50 px-3 py-1.5 text-sm font-semibold"
            >
              Close
            </button>
            <img
              src={selectedStory.imageUrl || `https://i.pravatar.cc/600?u=${selectedStory.id}`}
              alt=""
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/70 to-transparent p-5">
              <h2 id="story-title" className="text-base font-semibold">{selectedStory.user}</h2>
              <p className="mt-2 text-sm leading-6 text-white/90">{selectedStory.description}</p>
              <button
                type="button"
                onClick={() => announce(selectedStory.description)}
                className="mt-4 rounded-lg border border-white/40 px-3 py-2 text-sm font-semibold"
              >
                Read description
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
