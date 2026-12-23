import { useId } from 'react';

// Princeton's shield as a sticker, with the class year across its corner. 145 by 116; drawn the same on the notice board and in its pop-up.
const shield = 'M121 0 C101 30 76 50 45 50 C28 50 12 48 0 45 C-4 150 32 240 121 308 C210 240 246 150 242 45 C230 48 214 50 197 50 C166 50 141 30 121 0Z';

export default function Princeton({ lettering, outline = 4 }) {
  const id = `shield${useId().replace(/:/g, '')}`; // there can be a few of these on a page
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <g transform="translate(4 6) rotate(-5 44 52) scale(0.34)">
        <path d={shield} fill="#fff" stroke="#3b2416" strokeWidth={24 + outline * 6} />
        <path d={shield} fill="#fff" stroke="#fff" strokeWidth="24" />
        <clipPath id={id}><path d={shield} /></clipPath>
        <g clipPath={`url(#${id})`}>
          <path d="M-10 -10 H252 V320 H-10Z" fill="#ee7f2d" />
          <path d="M-10 -10 H252 V130 H-10Z M121 137 L231 239 L200 274 L121 199 L42 274 L11 239Z" fill="#17130f" />
        </g>
        <path d="M70 62 H172 M70 104 H172" stroke="#fff" strokeWidth="7" />
        <path d="M121 58 Q98 48 76 54 V112 Q98 106 121 116 Q144 106 166 112 V54 Q144 48 121 58Z" fill="#fff" />
        <path d="M121 58 V116" stroke="#17130f" strokeWidth="3" />
        <g fill="#17130f" fontSize="14.500" fontWeight="700" textAnchor="middle" fontFamily="Georgia, serif">
          {[['VET', 'NOV'], ['TES', 'TAM'], ['EN', 'TVM']].map(([left, right], i) => (
            <g key={left}><text x="98" y={71 + i * 15}>{left}</text><text x="144" y={71 + i * 15}>{right}</text></g>
          ))}
        </g>
      </g>
      <text transform="translate(100 100) rotate(-10)" textAnchor="middle" fontSize="46" fill="#fff3cf" stroke="#3b2416" strokeWidth={outline * 2.2} paintOrder="stroke" style={lettering}>’26</text>
    </g>
  );
}
