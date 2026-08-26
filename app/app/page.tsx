import Timeline from "../components/Timeline";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center p-8">
      <div className="max-w-2xl text-center space-y-8 my-16">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-6xl font-bold">
            <span className="gradient-text">Build in Public</span>
          </h1>
          <p className="text-lg text-gray-400">
            An AI-built product, shipped in public. Every feature is built by
            Google Jules, screenshot, and shared to social media automatically.
          </p>
        </div>

        <div className="flex flex-col items-center gap-4 pt-8">
          <div className="flex flex-wrap justify-center gap-3">
            <span className="px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-sm">
              Built by Jules
            </span>
            <span className="px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-sm">
              Posted automatically
            </span>
            <span className="px-4 py-2 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-300 text-sm">
              Shipping in public
            </span>
          </div>

          <p className="text-sm text-gray-600 pt-4">
            This is a starter. Jules will build features here. Every PR triggers
            the automation pipeline.
          </p>
        </div>
      </div>

      <Timeline />
    </main>
  );
}
