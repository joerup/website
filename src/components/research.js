import Link from 'next/link';
import researchData from '../../data/research.json';

function Authors({ names }) {
  return names.map((name, i) => (
    <span key={name}>
      {i > 0 && ', '}
      {name === 'Joseph Rupertus' ? <strong className="font-bold text-neutral-900 dark:text-white">{name}</strong> : name}
    </span>
  ));
}

export default function Research() {
  // Newest year first; within a year, published work comes first
  const year = (p) => Number(p.date.slice(0, 4));
  const projects = [...researchData].sort(
    (a, b) => year(b) - year(a) || Number(!!b.prominent) - Number(!!a.prominent)
  );
  return (
    <ol className="font-literata space-y-7">
      {projects.map((project) => (
        <li key={project.id}>
          <Link
            href={`/research/${project.id}`}
            className="group flex items-start justify-between gap-5 md:gap-8 text-neutral-900 dark:text-neutral-100"
          >
            <div className="min-w-0">
              <h3 className="text-base font-semibold leading-snug group-hover:underline decoration-1 underline-offset-4">
                {project.title}
              </h3>
              <p className="mt-1 text-xs md:text-sm text-neutral-600 dark:text-neutral-400">
                <Authors names={project.authors} />
              </p>
              <p className="mt-0.5 text-xs md:text-sm italic text-neutral-600 dark:text-neutral-400">
                {project.tags.join(', ')}
                {!project.tags.join().includes(project.date.slice(0, 4)) && `, ${project.date.slice(0, 4)}`}
              </p>
            </div>
            <img
              src={`/images/home/research-${project.id}.jpg`}
              alt={`Figure from ${project.title}`}
              loading="lazy"
              className={`shrink-0 w-20 md:w-32 bg-white ${project.id === 'digitaltwins' ? 'aspect-[16/9] object-contain p-1' : 'aspect-[16/9] object-cover'}`}
            />
          </Link>
        </li>
      ))}
    </ol>
  );
}
