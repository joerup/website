import { useSeason } from './seasons';

// The flag on top of the library as it blows in the wind: a pennant, or for the Fourth of July the stars and stripes
const pennant = [
  'M200 -36 C214 -45 230 -24 252 -29 C232 -15 214 -22 200 -11Z',
  'M200 -36 C214 -30 230 -42 254 -24 C234 -22 214 -5 200 -11Z',
  'M200 -36 C214 -36 230 -30 250 -19 C232 -12 214 -14 200 -11Z',
];
// how far a flag's top edge is bent at each moment: its two middle points, then its end
const bends = [[-9, 9, 1], [6, -8, 5], [-2, 7, 8]];
const [left, top, wide, tall] = [200, -38, 58, 35];
const part = (from, to, along) => bends.map(([a, b, c]) => {
  // the first `along` of the curve, for the blue corner
  const mix = (p, q) => p + (q - p) * along;
  const [ab, bc, cd] = [mix(0, a), mix(a, b), mix(b, c)];
  const [one, two] = [ab, mix(ab, bc)];
  const end = mix(two, mix(bc, cd));
  const x = (t) => (left + wide * along * t).toFixed(1);
  const y = (row, bend) => (top + tall * row + bend).toFixed(1);
  return `M${left} ${y(from, 0)} C${x(1 / 3)} ${y(from, one)} ${x(2 / 3)} ${y(from, two)} ${x(1)} ${y(from, end)} L${x(1)} ${y(to, end)} C${x(2 / 3)} ${y(to, two)} ${x(1 / 3)} ${y(to, one)} ${left} ${y(to, 0)}Z`;
});
const stripes = Array.from({ length: 7 }, (_, i) => part(i / 7, (i + 1) / 7, 1));
const stars = [0.11, 0.285, 0.46].map((row) => part(row, row, 0.42).map((d) => d.split(' L')[0]));

const Waving = ({ shapes, ...rest }) => (
  <>
    <path {...rest} d={shapes[0]} className="flag-still" />
    <path {...rest} d={shapes[0]} className="flag-waving">
      <animate attributeName="d" values={[...shapes, shapes[0]].join(';')} dur="1.8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.33;0.67;1" keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1" />
    </path>
  </>
);

export default function Flag() {
  if (useSeason().flag !== 'american') return <Waving key="pennant" shapes={pennant} fill="#e77500" />;
  return (
    <g key="american">
      <Waving shapes={part(0, 1, 1)} fill="#fff" />
      <g stroke="none">
        {stripes.map((shapes, i) => <Waving key={i} shapes={shapes} fill={i % 2 ? '#fff' : '#d8433f'} />)}
        <Waving shapes={part(0, 4 / 7, 0.45)} fill="#35589e" />
      </g>
      {stars.map((shapes, i) => <Waving key={i} shapes={shapes} fill="none" stroke="#fff" strokeWidth="2.800" strokeDasharray="0 5.500" strokeDashoffset={i % 2 ? 0 : -2.7} />)}
    </g>
  );
}
