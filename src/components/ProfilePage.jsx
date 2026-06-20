import { useEffect, useState } from "react";
import { useA11y } from "../context/AccessibilityContext";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage({ posts = [] }) {
  const { announce, speak } = useA11y();
  const { currentUser, updateProfile, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({
    name: currentUser?.name || "",
    phone: currentUser?.phone || "",
    bio: currentUser?.bio || "",
  });
  const profilePosts = posts.filter((post) => post.user === currentUser?.name || post.user === "You");

  useEffect(() => {
    const openEditor = () => {
      setDraft({
        name: currentUser?.name || "",
        phone: currentUser?.phone || "",
        bio: currentUser?.bio || "",
      });
      setIsEditing(true);
      announce("Profile editor opened. You can edit name, phone, and bio.");
    };

    window.addEventListener("openProfileEditor", openEditor);
    return () => window.removeEventListener("openProfileEditor", openEditor);
  }, [announce, currentUser?.bio, currentUser?.name, currentUser?.phone]);

  if (!currentUser) {
    return null;
  }

  const profile = {
    username: currentUser.name,
    displayName: currentUser.email,
    posts: String(profilePosts.length),
    followers: String(currentUser.followers ?? 0),
    following: String(currentUser.following ?? 0),
    bio: currentUser.bio,
  };

  const saveProfile = () => {
    const updated = updateProfile({
      name: draft.name.trim() || currentUser.name,
      phone: draft.phone.trim(),
      bio: draft.bio.trim() || "No bio yet.",
    });

    setIsEditing(false);
    speak(`Profile saved. ${updated.name}. Bio: ${updated.bio}`, { force: true });
  };

  return (
    <section
      className="min-h-full bg-white px-4 pb-6 pt-4 dark:bg-black"
      data-profile-page
      data-username={profile.username}
      data-display-name={profile.displayName}
      data-posts={profile.posts}
      data-followers={profile.followers}
      data-following={profile.following}
      data-bio={profile.bio}
    >
      <div className="flex items-start gap-5">
        <div className="rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[3px]">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-zinc-100 text-2xl font-bold text-zinc-900 dark:border-black dark:bg-zinc-900 dark:text-white">
            {currentUser.name.charAt(0).toUpperCase()}
          </div>
        </div>

        <div className="flex-1">
          <h2 className="break-words text-xl font-semibold text-zinc-900 dark:text-white">{profile.username}</h2>
          <div className="mt-3 grid grid-cols-3 gap-3 text-center">
            <button type="button" onClick={() => announce(`${profile.posts} posts`)} className="rounded-lg p-1 hover:bg-zinc-100 dark:hover:bg-zinc-900">
              <p className="text-base font-semibold text-zinc-900 dark:text-white">{profile.posts}</p>
              <p className="text-xs text-zinc-500">posts</p>
            </button>
            <button type="button" onClick={() => speak(`You have ${profile.followers} followers.`, { force: true })} className="rounded-lg p-1 hover:bg-zinc-100 dark:hover:bg-zinc-900">
              <p className="text-base font-semibold text-zinc-900 dark:text-white">{profile.followers}</p>
              <p className="text-xs text-zinc-500">followers</p>
            </button>
            <button type="button" onClick={() => speak(`You are following ${profile.following} accounts.`, { force: true })} className="rounded-lg p-1 hover:bg-zinc-100 dark:hover:bg-zinc-900">
              <p className="text-base font-semibold text-zinc-900 dark:text-white">{profile.following}</p>
              <p className="text-xs text-zinc-500">following</p>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-sm font-semibold text-zinc-900 dark:text-white">{profile.displayName}</p>
        <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{profile.bio}</p>
        <p className="mt-1 text-sm text-zinc-500">{currentUser.phone}</p>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          aria-label="Edit Profile"
          onClick={() => {
            setDraft({
              name: currentUser?.name || "",
              phone: currentUser?.phone || "",
              bio: currentUser?.bio || "",
            });
            setIsEditing(true);
            announce("Profile editor opened.");
          }}
          className="flex-1 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-900 dark:bg-zinc-900 dark:text-white"
        >
          Edit Profile
        </button>
        <button
          type="button"
          aria-label="Logout"
          onClick={() => {
            logout();
            announce("Logged out.");
          }}
          className="flex-1 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-900 dark:bg-zinc-900 dark:text-white"
        >
          Logout
        </button>
      </div>

      {isEditing && (
        <form
          className="mt-5 space-y-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
          onSubmit={(event) => {
            event.preventDefault();
            saveProfile();
          }}
        >
          <label className="block">
            <span className="text-sm font-semibold text-zinc-900 dark:text-white">Name</span>
            <input
              value={draft.name}
              onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-500 dark:border-zinc-700 dark:bg-black dark:text-white"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-zinc-900 dark:text-white">Phone</span>
            <input
              value={draft.phone}
              onChange={(event) => setDraft((current) => ({ ...current, phone: event.target.value }))}
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-500 dark:border-zinc-700 dark:bg-black dark:text-white"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-zinc-900 dark:text-white">Bio</span>
            <textarea
              value={draft.bio}
              onChange={(event) => setDraft((current) => ({ ...current, bio: event.target.value }))}
              rows={3}
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-500 dark:border-zinc-700 dark:bg-black dark:text-white"
            />
          </label>

          <div className="flex gap-2">
            <button type="submit" aria-label="Save Profile" className="flex-1 rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white">
              Save Profile
            </button>
            <button type="button" onClick={() => setIsEditing(false)} className="flex-1 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-900 dark:bg-zinc-900 dark:text-white">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 grid grid-cols-3 gap-1 border-t border-zinc-200 pt-3 dark:border-zinc-800">
        {profilePosts.length > 0 ? (
          profilePosts.map((post) => (
            <article key={post.id} className="aspect-square overflow-hidden bg-zinc-100">
              <img src={post.imageUrl} alt={post.altText} loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </article>
          ))
        ) : (
          <p className="col-span-3 py-8 text-center text-sm text-zinc-500">No posts yet.</p>
        )}
      </div>
    </section>
  );
}
