// A steam whistle, made from scratch: a chord of slightly wavering notes with some hissing air. One short toot, then a longer one.
const notes = [311, 370, 466, 554];
const toots = [[0, 0.22], [0.34, 0.75]]; // when each starts and how long it lasts, in seconds
const volume = 0.12;

let audio;
export default function whistle() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  audio = audio || new Audio();
  audio.resume();
  const hiss = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const samples = hiss.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  toots.forEach(([after, length]) => {
    const start = audio.currentTime + 0.02 + after;
    const end = start + length;
    const out = audio.createGain();
    out.gain.setValueAtTime(0, start);
    out.gain.linearRampToValueAtTime(volume, start + 0.05);
    out.gain.setValueAtTime(volume, end - 0.08);
    out.gain.linearRampToValueAtTime(0, end + 0.12);
    out.connect(audio.destination);
    notes.forEach((note) => {
      const tone = audio.createOscillator();
      const level = audio.createGain();
      tone.type = 'triangle';
      // slides up as the steam builds, and sinks as it runs out
      tone.frequency.setValueAtTime(note * 0.94, start);
      tone.frequency.linearRampToValueAtTime(note, start + 0.08);
      tone.frequency.setValueAtTime(note, end - 0.05);
      tone.frequency.linearRampToValueAtTime(note * 0.95, end + 0.12);
      tone.detune.value = (Math.random() - 0.5) * 12;
      level.gain.value = 1 / notes.length;
      tone.connect(level).connect(out);
      tone.start(start);
      tone.stop(end + 0.15);
    });
    const air = audio.createBufferSource();
    const band = audio.createBiquadFilter();
    const level = audio.createGain();
    air.buffer = hiss;
    band.type = 'bandpass';
    band.frequency.value = 2200;
    level.gain.value = 0.25;
    air.connect(band).connect(level).connect(out);
    air.start(start);
    air.stop(end + 0.15);
  });
}
