import { useA11y } from "../context/AccessibilityContext";

function ActionButton({ label, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur transition active:scale-90 focus:ring-2 focus:ring-pink-300"
    >
      {children}
    </button>
  );
}

function HeartIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M21 6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11l4-4h12a2 2 0 0 0 2-2V6z" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
      <path d="M22 2 11 13" />
      <path d="m22 2-7 20-4-9-9-4Z" />
    </svg>
  );
}

export default function ReelsPage({ posts }) {
  const { announce, speak } = useA11y();

  const describeReel = (post) => {
    speak(
      `${post.user}'s reel. ${post.caption} This reel shows ${post.altText}.`,
      { force: true }
    );
  };

  return (
    <section className="min-h-full bg-black text-white">
      <div className="space-y-4 p-4">
        {posts.slice(0, 3).map((post) => (
          <article
            key={post.id}
            className="relative overflow-hidden rounded-lg bg-zinc-900"
            data-reel
            data-user={post.user}
            data-caption={post.caption}
            data-alt-text={post.altText}
            data-hashtags={post.hashtags.join("|")}
          >
            <button
              type="button"
              onClick={() => describeReel(post)}
              className="block w-full text-left focus:outline-none focus:ring-2 focus:ring-pink-400"
              aria-label={`Describe reel from ${post.user}`}
            >
              <img
                src={post.imageUrl}
                alt={post.altText}
                loading="lazy"
                decoding="async"
                className="h-[28rem] w-full object-cover opacity-90 md:h-[34rem]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between p-4">
                <div className="max-w-[72%]">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full border border-white/50 bg-white/20" />
                    <div>
                      <p className="text-sm font-semibold">{post.user}</p>
                      <p className="text-xs text-white/70">Original audio</p>
                    </div>
                  </div>
                  <p className="text-sm leading-6 text-white/90">{post.caption}</p>
                  <p className="mt-2 text-xs text-pink-300">{post.hashtags.join(" ")}</p>
                </div>

                <div className="flex flex-col items-center gap-3 pb-2 text-xs text-white/90">
                  <ActionButton label={`Like reel from ${post.user}`} onClick={() => announce(`Liked ${post.user}'s reel.`)}>
                    <HeartIcon />
                  </ActionButton>
                  <span>18.2k</span>
                  <ActionButton label={`Read comments on reel from ${post.user}`} onClick={() => announce("Comments are not expanded in reels yet.")}>
                    <CommentIcon />
                  </ActionButton>
                  <span>412</span>
                  <ActionButton label={`Share reel from ${post.user}`} onClick={() => announce("Share dialog opened.")}>
                    <ShareIcon />
                  </ActionButton>
                  <span>Share</span>
                </div>
              </div>
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
