import { useEffect, useLayoutEffect, useRef } from 'react';

// Going between the town and the Glance page. They're the same page underneath, so everything is moved from where it was to where it is on
// the other one: the closer it is, the further. (Only transforms and opacity change, which browsers can do without drawing anything again.)
const timing = { duration: 650, easing: 'cubic-bezier(0.45, 0, 0.15, 1)' };
const fall = 0.42; // how far the town drops out of view, as a share of the screen's height
const layers = '.sun, .moon, .stars, .northern-lights, .among-stars, .clouds, .flock, .planes, .far, .treeline, .balloon';

// the switch (views.js) says so when it's pressed, since the browser's back button puts the page where it was by itself
let pressed = false;
export const aboutToGlide = () => { pressed = true; };

export const useBeforeDrawing = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const size = (element) => parseFloat(getComputedStyle(element).fontSize);
const middle = (box) => [box.left + box.width / 2, box.top + box.height / 2];
const find = (town) => ({
  name: [...town.querySelectorAll('.cloud-name')].find((one) => one.getBoundingClientRect().width),
  line: town.querySelector('.tagline'),
  scene: town.querySelector('.scene'),
  list: town.querySelector('.below'),
});

const measure = (town) => {
  const { name, line, scene, list } = find(town);
  const under = town.querySelector('.under-name');
  return {
    boxes: new Map([...town.querySelectorAll(layers), name, line, scene, list].map((element) => [element, element.getBoundingClientRect()])),
    places: new Map([...town.querySelectorAll('.place[data-near]')].map((place) => [place, getComputedStyle(place).transform])),
    size: size(line) * (line.getBoundingClientRect().width / line.offsetWidth),
    shown: getComputedStyle(under).visibility === 'hidden' ? 0 : +getComputedStyle(under).opacity,
    scrolled: window.scrollY,
  };
};

export default function useGlide(town, list) {
  const was = useRef(list);
  const before = useRef(null);
  const moving = useRef([]);
  // the page is still as it was while this is worked out
  if (was.current !== list) {
    was.current = list;
    const able = pressed && window.innerWidth >= 768 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    before.current = able ? measure(town.current) : null;
    pressed = false;
  }
  useBeforeDrawing(() => {
    const old = before.current;
    before.current = null;
    // pressed again on the way: it carries on from there
    const halfway = moving.current.some((one) => one.playState === 'running');
    moving.current.forEach((one) => one.cancel());
    moving.current = [];
    const parts = find(town.current);
    const stay = () => { parts.list.classList.remove('leaving', 'panel'); parts.list.classList.add('md:hidden'); parts.list.style.top = ''; };
    if (parts.list.style.top) { parts.list.style.top = ''; parts.list.classList.remove('leaving'); }
    if (!old) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    const go = (element, frames, options) => {
      const one = element.animate(frames, { ...timing, ...options });
      moving.current.push(one);
      return one;
    };
    const screen = window.innerHeight;

    // measured first and moved after, so that the page is only laid out once
    const steps = [];
    town.current.querySelectorAll(layers).forEach((element) => {
      const [from, to] = [old.boxes.get(element), element.getBoundingClientRect()];
      if (!from || (!from.width && !to.width)) return;
      const [x, y] = [from.left - to.left, from.top - to.top];
      if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5) return;
      const own = getComputedStyle(element).transform.replace('none', '');
      steps.push([element, [{ transform: `translate(${x}px, ${y}px) ${own}` }, { transform: `translate(0px, 0px) ${own}` }]]);
    });
    // the name and the line under it, around their own middles
    [[parts.name, old.boxes.get(parts.name).width / parts.name.getBoundingClientRect().width], [parts.line, old.size / size(parts.line)]].forEach(([element, scale]) => {
      const [[fromX, fromY], [toX, toY]] = [middle(old.boxes.get(element)), middle(element.getBoundingClientRect())];
      const shown = element === parts.line ? old.shown : 1;
      steps.push([element, [{ transform: `translate(${fromX - toX}px, ${fromY - toY}px) scale(${scale})`, opacity: shown }, { transform: 'translate(0px, 0px) scale(1)', opacity: 1 }]]);
    });
    old.places.forEach((from, place) => {
      const to = getComputedStyle(place).transform;
      if (from !== to) steps.push([place, [{ transform: from }, { transform: to }]]);
    });
    const [from, to] = [old.boxes.get(parts.scene), parts.scene.getBoundingClientRect()];
    if (list) {
      const [x, y] = [from.left - to.left, from.top - to.top];
      steps.push([parts.scene, [{ transform: `translate(${x}px, ${y}px)`, opacity: 1 }, { transform: `translate(${x}px, ${y + fall * screen + old.scrolled}px)`, opacity: 1 }]]);
      steps.push([parts.list, [{ transform: `translateY(${0.16 * screen}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 530, delay: 120, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', fill: 'backwards' }]);
    } else {
      steps.push([parts.scene, [{ transform: `translate(0px, ${halfway ? from.top - to.top : fall * screen}px)` }, { transform: 'translate(0px, 0px)' }]]);
      steps.push([town.current.querySelector('.explore'), [{ opacity: 0 }, { opacity: 1 }]]);
    }
    const listTop = old.boxes.get(parts.list).top;
    steps.forEach((step) => go(...step));
    if (!list) {
      // the list is put back over the town for a moment, on its way out
      parts.list.classList.remove('md:hidden');
      parts.list.classList.add('panel', 'leaving');
      parts.list.style.top = `${listTop}px`;
      go(parts.list, [{ transform: 'none', opacity: 1 }, { transform: `translateY(${0.16 * screen}px)`, opacity: 0 }], { duration: 330, easing: 'ease-in', fill: 'forwards' }).onfinish = stay;
    }
  }, [town, list]);
}
