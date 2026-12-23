// A few low, hazy mountains along the horizon: [center, height, width], repeated to either side for wide screens
const mountains = [[330, 262, 1000], [1330, 285, 1080], [860, 215, 820]];
const Mountain = ({ at: [x, h, w] }) => {
  const id = `mountain-${x + 1600}`;
  const top = 380 - h;
  const side = (s) => `${x + s * w * 0.27} ${380 - h * 0.22} ${x + s * w * 0.1} ${top}`;
  const shape = `M${x - w / 2} 380 C${side(-1)} ${x} ${top} C${x + w * 0.1} ${top} ${x + w * 0.27} ${380 - h * 0.22} ${x + w / 2} 380Z`;
  const snow = top + h * 0.2;
  return (
    <>
      <clipPath id={id}><path d={shape} /></clipPath>
      <path d={shape} className="hill" />
      <path clipPath={`url(#${id})`} className="snow" d={`M${x - 220} ${top - 5} H${x + 220} V${snow} C${x + 130} ${snow - 8} ${x + 105} ${snow + 26} ${x + 66} ${snow + 14} S${x + 18} ${snow - 14} ${x - 14} ${snow + 12} S${x - 70} ${snow + 20} ${x - 100} ${snow} S${x - 180} ${snow} ${x - 220} ${snow}Z`} />
    </>
  );
};

export default function Mountains() {
  return (
    <svg viewBox="-3200 0 8000 380" preserveAspectRatio="none" className="mountains" aria-hidden="true">
      {[-3200, -1600, 0, 1600, 3200].flatMap((by) => mountains.map(([x, h, w]) => <Mountain key={by + x} at={[by + x, h, w]} />))}
    </svg>
  );
}
