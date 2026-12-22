// the flowering bush that grows in front of the buildings and around the fountain
export default function Bush({ x, y, size = 1, className }) {
  return (
    <g className={className} transform={`translate(${x} ${y}) scale(${size})`} stroke="#3b2416" strokeWidth="5">
      <path d="M-34 0 C-46 -20 -28 -36 -16 -30 C-10 -48 16 -46 18 -30 C34 -34 44 -14 34 0Z" fill="#5a9a5c" />
      {[[-20, -14, '#ff9db0'], [2, -26, '#fff4da'], [20, -12, '#ffd25e']].map(([a, b, c]) => <circle key={a} cx={a} cy={b} r="6" fill={c} strokeWidth="3" />)}
    </g>
  );
}
