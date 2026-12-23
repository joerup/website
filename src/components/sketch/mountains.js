import { useSeason } from './seasons';

// A few low, hazy mountains along the horizon: [center, height, width], repeated to either side for wide screens
const wide = [[330, 262, 1000], [1330, 285, 1080], [860, 215, 820]];
// closer together for the town on a phone, so that a few of them show, just above the trees
export const close = [[440, 262, 760], [935, 252, 740], [1200, 272, 780], [690, 284, 800]];
const Mountain = ({ at: [x, h, w], peaks }) => {
  const id = `mountain-${x + 1600}`;
  const top = 380 - h;
  const side = (s) => `${x + s * w * 0.27} ${380 - h * 0.22} ${x + s * w * 0.1} ${top}`;
  const shape = `M${x - w / 2} 380 C${side(-1)} ${x} ${top} C${x + w * 0.1} ${top} ${x + w * 0.27} ${380 - h * 0.22} ${x + w / 2} 380Z`;
  // the edge of the snow, wavier the further down it comes
  const edge = Array.from({ length: 41 }, (_, i) => {
    const along = x - w / 2 + (w * i) / 40;
    const wave = Math.sin((along - x) / 27 + 2.2) + 0.6 * Math.sin((along - x) / 47 + h);
    return `${along.toFixed(0)} ${(top + h * peaks + wave * (5 + h * peaks * 0.09)).toFixed(1)}`;
  });
  return (
    <>
      <clipPath id={id}><path d={shape} /></clipPath>
      <path d={shape} className="hill" />
      <path clipPath={`url(#${id})`} className="snow" d={`M${x - w / 2} ${top - 5} L${edge.join('L')} L${x + w / 2} ${top - 5}Z`} />
    </>
  );
};

export default function Mountains({ range = wide, className = '' }) {
  const { peaks } = useSeason();
  return (
    <svg viewBox="-3200 0 8000 380" preserveAspectRatio="none" className={`mountains ${className}`} aria-hidden="true">
      {[-3200, -1600, 0, 1600, 3200].flatMap((by) => range.map(([x, h, w]) => <Mountain key={by + x} at={[by + x, h, w]} peaks={peaks} />))}
    </svg>
  );
}
