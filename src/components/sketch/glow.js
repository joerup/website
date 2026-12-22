// The light around a lamp or window: strongest in the middle, fading gently to nothing with no visible edge
const fade = [[0, 1], [0.2, 0.7], [0.45, 0.32], [0.7, 0.1], [1, 0]];
export default function SoftLight({ id, strength, color = '#ffd97a' }) {
  return (
    <radialGradient id={id}>
      {fade.map(([at, part]) => <stop key={at} offset={at} stopColor={color} stopOpacity={(strength * part).toFixed(3)} />)}
    </radialGradient>
  );
}
