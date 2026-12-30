import { Component, type ErrorInfo, type ReactNode } from "react";

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("A page failed to render.", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-[100svh] items-center justify-center bg-[#F8F9FB] px-5">
          <section role="alert" className="w-full max-w-md rounded-[22px] border border-[#ECEEF2] bg-white p-6 text-center shadow-[0_5px_18px_rgba(17,19,21,0.04)]">
            <h1 className="text-lg font-extrabold text-[#111315]">This page couldn’t load</h1>
            <p className="mt-2 text-sm text-[#737B86]">Try again. If the problem continues, contact support.</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="mt-5 min-h-11 rounded-[14px] bg-[#111315] px-5 text-sm font-bold text-white"
            >
              Try again
            </button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
