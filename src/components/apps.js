import Link from 'next/link';

export default function Apps({ apps }) {
  return (
    <ul className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-5 font-literata">
      {apps.map((app) => (
        <li key={app.id}>
          <Link href={`/${app.string}`} className="group flex items-center gap-3 text-neutral-900 dark:text-neutral-100">
            <img src={`/images/home/icon-${app.string}.png`} alt="" className="w-10 h-10 shrink-0 rounded-[22%]" />
            <span className="text-sm leading-tight group-hover:underline underline-offset-4">{app.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
