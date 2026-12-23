import { useSeason } from './seasons';

// the bush that grows in front of the buildings and around the fountain: in flower from spring to summer, and under snow in winter
export default function Bush({ x, y, size = 1, className }) {
  const { leaf, flowers, snow } = useSeason().bush;
  return (
    <g className={className} transform={`translate(${x} ${y}) scale(${size})`} stroke="#3b2416" strokeWidth="5">
      <path d="M-34 0 C-46 -20 -28 -36 -16 -30 C-10 -48 16 -46 18 -30 C34 -34 44 -14 34 0Z" fill={leaf} />
      {flowers && [[-20, -14, '#ff9db0'], [2, -26, '#fff4da'], [20, -12, '#ffd25e']].map(([a, b, c]) => <circle key={a} cx={a} cy={b} r="6" fill={c} strokeWidth="3" />)}
      {snow && <path d="M-36 -13 C-40 -27 -27 -35 -16 -30 C-10 -48 16 -46 18 -30 C29 -33 38 -24 37.500 -12 C32 -8 28 -17 22 -15 C16 -10 13 -20 7 -20 C1 -20 0 -11 -6 -13 C-12 -15 -13 -22 -19 -19 C-25 -16 -29 -8 -36 -13Z" fill="var(--snowfall, #fbfdff)" strokeWidth="3.500" />}
    </g>
  );
}
