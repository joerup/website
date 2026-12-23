import { Fraunces, Nunito, VT323 } from 'next/font/google';

// for visitors whose device doesn't have Arial Rounded
const nunito = Nunito({ subsets: ['latin'], weight: '900' });
export const soft = Fraunces({ subsets: ['latin'], weight: 'variable', style: ['normal', 'italic'], axes: ['SOFT', 'WONK'] });
export const chunky = { fontFamily: `'Arial Rounded MT Bold', ${nunito.style.fontFamily}, sans-serif`, fontWeight: 700 };
// the station's departure board
export const led = VT323({ subsets: ['latin'], weight: '400', preload: false });
