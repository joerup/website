import { useState } from 'react';
import Switcher from '../../components/sketch/switcher';

const yt = (id, link = 'Watch it') => ({ image: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`, href: `https://www.youtube.com/watch?v=${id}`, link });
const things = {
  calculator: { image: '/images/home/omega.png', href: '/omega', link: 'Omega Calculator' },
  planets: { image: '/images/home/planetaria.jpg', href: '/planetaria', link: 'Planetaria' },
  collections: { image: '/images/home/bitsandbobs.png', href: '/bitsandbobs', link: 'Bits & Bobs' },
  countdown: { image: '/images/home/countdown.png', href: '/countdown', link: 'Countdown Creator' },
  princeton: { image: '/images/home/photo-nassau.jpg' },
  room: { image: '/images/home/research-roomofthoughts.jpg', href: '/research/roomofthoughts', link: 'Room of Thoughts' },
  twins: { image: '/images/home/research-digitaltwins.jpg', href: '/research/digitaltwins', link: 'Read the paper' },
  japan: { image: '/images/home/photo-japan.jpg' },
  thesis: { image: '/images/home/research-abitofclarification.jpg', href: '/research/abitofclarification', link: 'A Bit of Clarification' },
  sf: yt('zNav4HxEVGo'),
  yosemite: yt('FQ9rbOURz1w'),
  marin: yt('_WqT_fADuQI'),
  switzerland: yt('Pkc2SIkiebI', 'Watch part one'),
};

// A paragraph whose underlined words open a picture right below it
function P({ children }) {
  const [open, setOpen] = useState(null);
  const thing = things[open];
  return (
    <>
      <p>
        {children.map((part, i) =>
          typeof part === 'string' ? part : (
            <span
              key={i}
              role="button"
              tabIndex={0}
              onClick={() => setOpen(open === part[0] ? null : part[0])}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                setOpen(open === part[0] ? null : part[0]);
              }}
              aria-expanded={open === part[0]}
              className={`cursor-pointer underline decoration-2 underline-offset-4 decoration-[#d9381e] ${open === part[0] ? 'bg-[#d9381e] text-white' : 'hover:text-[#d9381e]'}`}
            >
              {part[1]}
            </span>
          )
        )}
      </p>
      {thing && (
        <figure>
          <img src={thing.image} alt="" className="max-h-[22rem] max-w-full" />
          {thing.href && (
            <figcaption className="mt-2 text-base">
              <a href={thing.href} {...(thing.href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })} className="underline underline-offset-4">{thing.link}</a>
            </figcaption>
          )}
        </figure>
      )}
    </>
  );
}

export default function Letter() {
  return (
    <main className="min-h-screen bg-white text-black font-literata">
      <Switcher current="letter" />
      <div className="max-w-[44rem] mx-auto px-5 pt-14 md:pt-24 pb-28 space-y-7 text-xl md:text-[1.65rem] leading-relaxed md:leading-[1.55]">
        <h1>Hi, I'm Joe.</h1>
        <P>{['When I was 16 I was bored at home, so I learned to make apps by watching YouTube tutorials. I ended up shipping four: ', ['calculator', 'a calculator'], ', ', ['planets', 'a solar system'], ', ', ['collections', 'a place to keep track of your collections'], ', and ', ['countdown', 'a countdown'], ". I don't really make them anymore, but you can still have them."]}</P>
        <P>{['Then I went to ', ['princeton', 'Princeton'], ', where I made ', ['room', 'a room you can fill with AI conversations'], ', helped build ', ['twins', 'digital twins of crowd workers'], ' and presented them in ', ['japan', 'Japan'], ', and wrote ', ['thesis', 'a thesis'], " about what a computer should do when it isn't sure what you meant. (Ask.)"]}</P>
        <P>{['Now I live in ', ['sf', 'San Francisco'], ', and I like going places and making videos about them. Lately: ', ['yosemite', 'Yosemite'], ', ', ['marin', 'Marin'], ', and ', ['switzerland', 'Switzerland'], ', alone, with a backpack.']}</P>
        <p>I don't have a main thing. I like creating things that people find useful and fun, and what they are keeps changing.</p>
        <p>
          You can <a href="mailto:joerup@princeton.edu" className="underline decoration-2 underline-offset-4 decoration-[#d9381e]">write back</a>.
        </p>
        <p>Joe</p>
      </div>
    </main>
  );
}
