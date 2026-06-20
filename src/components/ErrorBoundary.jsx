import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = {
    hasError: false,
  };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Accessible Instagram clone failed:", error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 text-zinc-950 dark:bg-black dark:text-white">
        <section role="alert" className="w-full max-w-md rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-white dark:bg-black">
          <p className="text-lg font-semibold">Something went wrong.</p>
          <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
            The app hit an unexpected error. Your browser and screen reader can reload the experience from here.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-5 rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-pink-700"
          >
            Reload app
          </button>
        </section>
      </main>
    );
  }
}
