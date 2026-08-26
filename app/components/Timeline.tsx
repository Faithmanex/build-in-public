import initialTimelineData from "../data/timeline.json";

export interface TimelineEntry {
  id: string;
  date: string;
  title: string;
  description: string;
  url: string;
  number?: number;
}

interface TimelineProps {
  entries?: TimelineEntry[];
}

function isSafeUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export default function Timeline({ entries = initialTimelineData }: TimelineProps) {
  return (
    <section className="w-full max-w-4xl mx-auto px-4 py-16">
      <div className="text-center mb-12 space-y-3">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
          <span className="gradient-text">Public Build Journey</span>
        </h2>
        <p className="text-gray-400 max-w-lg mx-auto text-sm md:text-base">
          Track real-time progress as features and updates are built, submitted, and merged by AI.
        </p>
      </div>

      <div className="relative border-l-2 border-indigo-500/30 pl-6 ml-4 md:ml-32 space-y-10">
        <div
          className="absolute top-0 bottom-0 -left-[1px] w-0.5 bg-gradient-to-b from-indigo-500 via-purple-500 to-pink-500"
          aria-hidden="true"
        />

        {entries.map((item, index) => {
          const safeUrl = isSafeUrl(item.url) ? item.url : "#";

          return (
            <div key={item.id || index} className="relative group">
              {/* Timeline Dot with Glow */}
              <div
                className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-[#0a0a0f] border-2 border-indigo-400 group-hover:border-pink-400 group-hover:scale-125 transition-all duration-300 shadow-[0_0_10px_rgba(168,85,247,0.5)]"
                aria-hidden="true"
              />

              <div className="bg-gray-900/40 backdrop-blur-sm border border-gray-800/80 rounded-xl p-6 transition-all duration-300 hover:border-purple-500/40 hover:shadow-[0_4px_20px_rgba(99,102,241,0.1)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    {item.number && (
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-300 border border-indigo-500/30">
                        PR #{item.number}
                      </span>
                    )}
                    <time className="text-xs md:text-sm text-gray-400 font-mono">
                      {item.date}
                    </time>
                  </div>

                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-400 hover:text-pink-300 transition-colors w-fit"
                  >
                    View Pull Request &rarr;
                  </a>
                </div>

                <h3 className="text-lg md:text-xl font-semibold text-gray-100 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-indigo-300 group-hover:via-purple-300 group-hover:to-pink-300 transition-all duration-300">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm text-gray-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
