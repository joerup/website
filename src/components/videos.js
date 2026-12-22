const formatDate = (published) =>
  new Date(published).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'America/Los_Angeles',
  });

export default function Videos({ videos }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-6 md:gap-x-4 md:gap-y-10 font-literata">
      {videos.map((video) => (
        <a
          key={video.id}
          href={`https://www.youtube.com/watch?v=${video.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group block"
        >
          <div className="relative">
            <img
              src={video.thumbnail}
              alt=""
              loading="lazy"
              className="w-full aspect-video object-cover"
            />
            <span className="absolute bottom-1.5 right-1.5 md:bottom-2.5 md:right-2.5" aria-hidden="true">
              <span className="flex items-center justify-center w-6 h-6 md:w-8 md:h-8 rounded-full bg-black/40 text-white/80">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 md:w-5 md:h-5">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </span>
          </div>
          <h3 className="mt-2 text-xs md:text-sm font-medium leading-snug text-neutral-900 dark:text-neutral-100 group-hover:underline decoration-1 underline-offset-4">
            {video.title}
          </h3>
          {video.published && (
            <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">{formatDate(video.published)}</p>
          )}
        </a>
      ))}
    </div>
  );
}
