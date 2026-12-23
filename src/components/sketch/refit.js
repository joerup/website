// Keeps something that's flying across the window in the same part of the sky, and on its way, when the window changes size.
// `frames` are its keyframes, each with a translate in pixels; `resize` is told how much the window has grown since it set off.
export default function refit(flight, frames, resize) {
  const [width, height] = [window.innerWidth, window.innerHeight];
  const fit = () => {
    const [wide, high] = [window.innerWidth / width, window.innerHeight / height];
    const bigger = Math.min(window.innerWidth, window.innerHeight) / Math.min(width, height);
    // beyond either side it needs only as much room as its own size does
    const across = (x) => (x < 0 ? x * bigger : x > width ? window.innerWidth + (x - width) * bigger : x * wide);
    flight.effect.setKeyframes(frames.map((frame) => ({
      ...frame,
      transform: frame.transform.replace(/translate\((-?[\d.]+)px, (-?[\d.]+)px\)/, (_, x, y) => `translate(${across(+x).toFixed(1)}px, ${(y * high).toFixed(1)}px)`),
    })));
    resize?.(bigger);
  };
  window.addEventListener('resize', fit);
  flight.finished.catch(() => {}).then(() => window.removeEventListener('resize', fit)); // when it's over or called back
}
