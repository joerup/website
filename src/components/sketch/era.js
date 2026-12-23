// era's logo as a sticker. 172 by 64; drawn the same on the notice board and in its pop-up.
export default function Era({ outline = 4 }) {
  return (
    <g transform="rotate(-3 86 32)">
      <rect x="2" y="2" width="168" height="60" rx="16" fill="#fff" stroke="#3b2416" strokeWidth={outline} />
      <image href="/images/home/era.png" x="17" y="12.500" width="138" height="39" />
    </g>
  );
}
