import React, { useEffect, useRef, useState } from 'react';
import {
  Altar, Ark, ArkDoor, ArkDoorway, ArkHouse, ArkHull, ArkRamp, ArkRow, At, Beam, Birds, Cloud, Dove, Elephant, Giraffe, Glow,
  Hammer, Layer, Lion, Noah, Paper, Person, Rain, Sheep, Sky, Stars, Tent, Tortoise, Wave, arkRowY,
} from './art';
import { Frame, shake, useScene } from './stage';

/* The eight scenes of Genesis 6-9. The main action stays between x=440 and x=1160,
   because phones show only the middle of the picture. */

/** Noah's sons and the four wives. With Noah they make eight people. */
const SONS = [
  { robe: '#c9782f', dark: '#9a5620', beard: true },
  { robe: '#8fa35a', dark: '#6b7c3e', beard: true },
  { robe: '#a8506a', dark: '#7d364c' },
];
const WIVES = [
  { robe: '#7b5a9c', dark: '#59407a', scarf: '#e9d4a8' },
  { robe: '#d9a24a', dark: '#b07d2e', scarf: '#f4efe4' },
  { robe: '#5f86b5', dark: '#456690', scarf: '#f2c9b0' },
  { robe: '#c77a6a', dark: '#9c584b', scarf: '#d6e0c0' },
];

/** Several things to tap, each only once. */
const usePicks = (onProgress) => {
  const [picked, setPicked] = useState([]);
  const ref = useRef([]);
  const pick = (i, then) => {
    if (ref.current.includes(i)) return;
    ref.current = [...ref.current, i];
    setPicked(ref.current);
    onProgress(ref.current.length);
    then(ref.current.length);
  };
  return [picked, pick];
};

const tapProps = (label, used, act) => ({
  role: 'button',
  'aria-label': label,
  'aria-disabled': used,
  tabIndex: used ? -1 : 0,
  onClick: act,
  onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } },
});

/* 1 ----------------------------------------------------------------------- */
const House = ({ color, dark, w, h }) => (
  <g>
    <path d={`M${-w / 2} 0 V${-h} H${w / 2} V0Z`} fill={color} /><path d={`M${w * 0.2} 0 V${-h} H${w / 2} V0Z`} fill={dark} opacity="0.7" />
    <path d={`M${-w / 2 - 8} ${-h} h${w + 16} v-14 h${-w - 16}Z`} fill={dark} />
    <path d={`M${-w * 0.3} 0 v-52 q16-18 32 0 v52Z M${w * 0.1} ${-h + 24} h24 v26 h-24Z`} fill="#1a0b16" />
  </g>
);
const TOWN = [[250, 560, 1.1, 150, 120], [415, 545, 1, 110, 160], [560, 560, 1.1, 150, 100], [735, 548, 1, 120, 170], [905, 560, 1.1, 150, 110], [1060, 546, 1, 110, 150], [1220, 560, 1.1, 150, 115], [1400, 555, 1.1, 130, 150], [90, 566, 1.1, 130, 150]];
const RIVALS = [
  [200, 790, { robe: '#7d4a5c', dark: '#5a3242', beard: true }], [335, 790, { robe: '#5e5470', dark: '#443b55' }],
  [515, 812, { robe: '#8a4a3a', dark: '#653226', beard: true }], [660, 812, { robe: '#4f5a78', dark: '#38415c' }],
  [935, 806, { robe: '#6b5a3c', dark: '#4d4029' }], [1075, 806, { robe: '#7a3650', dark: '#572337', beard: true }],
  [1265, 790, { robe: '#54607a', dark: '#3c465d', beard: true }], [1400, 790, { robe: '#85523a', dark: '#613926' }],
];
export const World = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.w1-hill', { y: 300, duration: 1.2, ease: 'power3.out' }, 0)
      .from('.w1-house', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.7, stagger: 0.07, ease: 'back.out(1.7)' }, 0.5)
      .from('.w1-man', { y: 80, opacity: 0, duration: 0.5, stagger: 0.07, ease: 'back.out(2)' }, 1.2);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="w1-sky" stops={[[0, '#1a0f2e'], [0.35, '#5a2444'], [0.6, '#b23a3a'], [0.78, '#e88a52']]} />
      <Glow id="w1-sun" x={800} y={520} r={430} color="#ff9a5a" opacity={0.7} />
      <At x={560} y={190} s={1.1}><g className="sl-drift"><Cloud fill="#431c3a" /></g></At>
      <At x={1130} y={250} s={1.3}><g className="sl-drift-back"><Cloud fill="#4f203c" /></g></At>
      <Layer depth={5}><Paper d="M-80 620 L170 430 L360 540 L590 400 L820 550 L1010 410 L1250 540 L1430 420 L1700 600 V960 H-80Z" fill="#6b2a44" /></Layer>
      <Layer depth={11}>
        {TOWN.map(([x, y, s, w, h], i) => (
          <At key={x} x={x} y={y + 44} s={s}><g className="w1-house"><House w={w} h={h} color={['#a4604a', '#8f4e48', '#b06c4c'][i % 3]} dark={['#703a36', '#5e3038', '#7d4434'][i % 3]} /></g></At>
        ))}
        <g className="w1-hill"><Paper d="M-120 960 V600 C200 570 520 590 800 584 S1400 570 1720 600 V960Z" fill="#572338" /></g>
      </Layer>
      <Layer depth={20}>
        <g className="w1-hill"><Paper d="M-120 960 V750 C240 700 560 740 800 736 S1360 700 1720 750 V960Z" fill="#33142a" /></g>
        {RIVALS.map(([x, y, look], i) => (
          <At key={x} x={x} y={y} s={1.06} flip={i % 2 === 1}>
            <g className="w1-man"><g className="sl-quarrel" style={{ animationDelay: `${-i * 0.37}s` }}><Person {...look} angry back={i % 3 ? 24 : -20} front={[-112, -78, -142, -96][i % 4]} /></g></g>
          </At>
        ))}
      </Layer>
      <Layer depth={32}><Paper d="M-120 960 V876 C300 836 600 870 820 868 S1320 836 1720 876 V960Z" fill="#170a18" /></Layer>
    </Frame>
  );
};

/* 2 ----------------------------------------------------------------------- */
export const Called = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.c-noah', { x: -260, opacity: 0, duration: 1.2, ease: 'power2.out' }, 0.1)
      .from('.c-kin', { y: 60, opacity: 0, duration: 0.6, stagger: 0.12, ease: 'back.out(2)' }, 0.5)
      .from('.c-beam', { opacity: 0, duration: 1.6, ease: 'power1.inOut' }, 1.1);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="c-sky" stops={[[0, '#0a1238'], [0.5, '#2c2f78'], [0.8, '#5a4a94'], [1, '#8a6aa8']]} />
      <Stars />
      <Layer depth={5}><Paper d="M-80 640 C140 480 340 560 560 520 S940 440 1180 530 S1520 480 1700 560 V960 H-80Z" fill="#26307a" /></Layer>
      <Beam id="c-ray" className="c-beam" x={640} y={790} top={70} bottom={230} />
      <Layer depth={12}>
        <Paper d="M-120 960 V690 C200 640 460 690 760 680 S1300 620 1720 690 V960Z" fill="#1d3a52" />
        <At x={1170} y={690} s={1.9}><Tent color="#b0713f" dark="#7d4627" /></At>
        <Glow id="c-fire" className="sl-flicker" x={1170} y={670} r={170} color="#ffcf7a" opacity={0.6} />
      </Layer>
      <Layer depth={20}>
        <Paper d="M-120 960 V790 C240 740 520 776 800 776 S1360 740 1720 790 V960Z" fill="#142a3a" />
        <Glow id="c-pool" className="c-beam" x={640} y={800} r={240} color="#ffe2a0" opacity={0.55} />
        <At x={630} y={812} s={1.6}><g className="c-noah"><g className="sl-breathe"><Noah back={24} front={-128} /></g></g></At>
        <At x={1010} y={796} s={1.02} flip><g className="c-kin"><Person {...WIVES[0]} back={20} front={-30} /></g></At>
        {SONS.map((look, i) => <At key={look.robe} x={1090 + i * 76} y={800 + (i % 2) * 8} s={1.02} flip><g className="c-kin"><Person {...look} /></g></At>)}
        {[[330, 800, 0.9], [420, 836, 1]].map(([x, y, s], i) => <At key={x} x={x} y={y} s={s}><g className="sl-graze" style={{ animationDelay: `${-i * 1.7}s` }}><Sheep /></g></At>)}
      </Layer>
      <Layer depth={32}><Paper d="M-120 960 V886 C300 846 560 880 820 880 S1360 846 1720 886 V960Z" fill="#0a1726" /></Layer>
    </Frame>
  );
};

/* 3 ----------------------------------------------------------------------- */
const SITE = [800, 634, 1.04]; // where the ark stands, and its size
const PLANKS = [[620, 722, -5], [850, 712, 4], [1080, 724, -3], [735, 828, 3], [975, 826, -5]];
export const Build = ({ label, onDone, onProgress }) => {
  const [picked, pick] = usePicks(onProgress);
  const [ref, run] = useScene((tl) => {
    tl.from('.k-frame', { y: 340, duration: 1.1, ease: 'power3.out' }, 0)
      .from('.k-noah', { x: -260, opacity: 0, duration: 0.9, ease: 'power2.out' }, 0.4)
      .from('.k-son', { x: 260, opacity: 0, duration: 0.9, ease: 'power2.out' }, 0.5)
      .from('.k-plank', { scale: 0, transformOrigin: '50% 50%', duration: 0.6, stagger: 0.09, ease: 'back.out(2.2)' }, 0.8);
  });
  const fix = (i) => pick(i, (n) => {
    const [x, y, turn] = PLANKS[i];
    const row = n - 1; // planks go on from the bottom up
    const el = `.k-plank-${i}`;
    run((tl) => {
      tl.to(el, { x: SITE[0] - x, duration: 0.6, ease: 'power1.inOut' }, 0)
        .to(el, { y: SITE[1] + arkRowY(row) * SITE[2] - y, duration: 0.6, ease: 'back.out(1.6)' }, 0)
        .to(el, { rotation: -turn, scaleX: 2.6, transformOrigin: '50% 50%', duration: 0.6 }, 0)
        .fromTo(`.k-row-${row}`, { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.5)
        .to(el, { opacity: 0, duration: 0.15 }, 0.6);
      if (n === PLANKS.length) {
        tl.fromTo('.k-house', { y: -420, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'bounce.out' }, 0.9)
          .fromTo('.k-door', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 1.4);
        shake(tl, 1.25, 14);
        tl.call(onDone, null, 2);
      }
    });
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="k-sky" stops={[[0, '#35599f'], [0.4, '#9fc0e6'], [0.7, '#ffe3b5']]} />
      <Glow id="k-sun" x={430} y={250} r={330} color="#fff1c2" opacity={0.9} /><circle cx="430" cy="250" r="50" fill="#fffaf0" />
      <At x={1120} y={220} s={0.9}><g className="sl-drift"><Cloud fill="#f4f7fc" shade="#35599f" /></g></At>
      <Layer depth={5}><Paper d="M-80 520 C160 400 400 480 640 430 S1080 380 1280 450 S1560 410 1700 470 V960 H-80Z" fill="#7f9a6a" /></Layer>
      <Layer depth={10}>
        <Paper d="M-80 620 C220 560 500 590 800 584 S1380 550 1700 610 V960 H-80Z" fill="#567a4c" />
        {[[190, 600, 1.5], [290, 606, 1.1], [1370, 596, 1.2], [1480, 606, 1.6]].map(([x, y, s]) => (
          <At key={x} x={x} y={y} s={s}><path d="M0 4V-50" stroke="#4b2b1a" strokeWidth="11" /><path d="M0-168 L46-44 H-46Z" fill="#33573a" /><path d="M0-168 L46-44 H12Z" fill="#24422b" opacity="0.7" /></At>
        ))}
      </Layer>
      <Paper d="M-120 960 V640 C240 606 520 628 800 624 S1360 606 1720 640 V960Z" fill="#6c8f55" />
      <At x={SITE[0]} y={SITE[1]} s={SITE[2]}>
        <g className="k-frame">
          <g className="k-house" opacity="0"><ArkHouse /></g>
          <ArkHull id="k">{[0, 1, 2, 3, 4].map((i) => <g key={i} className={`k-row-${i}`} opacity="0"><ArkRow i={i} /></g>)}</ArkHull>
          <g className="k-door" opacity="0"><ArkDoor /></g>
        </g>
      </At>
      <At x={424} y={830} s={1.3}><g className="k-noah"><Noah back={18} front={-78} frontClass="sl-hammer" frontItem={<Hammer />} /></g></At>
      <At x={1268} y={824} s={1.3} flip><g className="k-son"><Person {...SONS[0]} front={-84} frontClass="sl-hammer" frontItem={<Hammer />} /></g></At>
      {PLANKS.map(([x, y, turn], i) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <g className={`k-plank k-plank-${i} sl-tap`} {...tapProps(`Plank ${i + 1}`, picked.includes(i), () => fix(i))}>
            <rect x="-112" y="-54" width="224" height="108" fill="transparent" />
            {!picked.includes(i) && <rect className="sl-ring" style={{ animationDelay: `${i * 0.3}s` }} x="-106" y="-32" width="212" height="64" rx="20" fill="none" stroke="#fff6d6" strokeWidth="5" />}
            <rect x="-92" y="-10" width="184" height="32" rx="5" fill="#1d2b16" opacity="0.4" />
            <rect x="-92" y="-19" width="184" height="36" rx="5" fill="#b0713f" /><path d="M-84-8 H60 M-50 4 H84" stroke="#7d4a27" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="-78" cy="-1" r="4" fill="#4b2715" /><circle cx="78" cy="-6" r="4" fill="#4b2715" />
          </g>
        </g>
      ))}
      <Layer depth={30}><Paper d="M-120 960 V900 C300 872 560 896 820 896 S1360 872 1720 900 V960Z" fill="#33573a" /></Layer>
    </Frame>
  );
};

/* 4 ----------------------------------------------------------------------- */
const DOOR = [800, 640];
const PAIRS = [
  { name: 'giraffes', x: 420, y: 778, w: 130, h: 285, set: [[-52, -14, 1], [42, 6, 0.86]], Beast: Giraffe },
  { name: 'elephants', x: 1150, y: 780, w: 150, h: 160, flip: true, set: [[62, -18, 0.82, { tusks: false }], [-52, 6, 1]], Beast: Elephant },
  { name: 'lions', x: 570, y: 862, w: 125, h: 120, set: [[-60, 0, 1.05, { mane: false }], [52, 4, 1.05]], Beast: Lion },
  { name: 'sheep', x: 1035, y: 866, w: 125, h: 100, flip: true, set: [[56, -4, 1], [-50, 4, 1]], Beast: Sheep },
  { name: 'tortoises', x: 800, y: 850, w: 105, h: 72, set: [[-48, 0, 0.9], [46, 4, 0.9]], Beast: Tortoise },
];
export const Animals = ({ label, onDone, onProgress }) => {
  const [picked, pick] = usePicks(onProgress);
  const [ref, run] = useScene((tl) => {
    tl.from('.p-ark', { y: 420, duration: 1.2, ease: 'power3.out' }, 0)
      .from('.p-noah', { opacity: 0, y: 40, duration: 0.6, ease: 'back.out(2)' }, 1)
      .from('.p-left', { x: -700, duration: 1.3, stagger: 0.15, ease: 'power2.out' }, 0.7)
      .from('.p-right', { x: 700, duration: 1.3, stagger: 0.15, ease: 'power2.out' }, 0.8)
      .from('.p-mid', { y: 160, duration: 1.4, ease: 'power1.out' }, 0.9);
  });
  const board = (i) => pick(i, (n) => {
    const { x, y } = PAIRS[i];
    const el = `.p-pair-${i}`;
    run((tl) => {
      tl.to(el, { x: DOOR[0] - x, y: 716 - y, scale: 0.62, svgOrigin: '0 0', duration: 0.95, ease: 'power1.inOut' }, 0)
        .to(`.p-hop-${i}`, { y: -26, duration: 0.16, yoyo: true, repeat: 5, ease: 'sine.out' }, 0)
        .to(el, { y: DOOR[1] - 40 - y, scale: 0.3, duration: 0.5, ease: 'power1.in' }, 0.95)
        .to(el, { opacity: 0, duration: 0.2 }, 1.3);
      if (n === PAIRS.length) {
        tl.to('.p-noah', { x: 130, scale: 0.62, y: -84, opacity: 0, svgOrigin: '0 0', duration: 0.9, ease: 'power1.inOut' }, 1.4)
          .call(onDone, null, 2.2);
      }
    });
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="p-sky" stops={[[0, '#4a62a8'], [0.35, '#c9a7b8'], [0.6, '#ffd58a'], [1, '#f7b267']]} />
      <Glow id="p-sun" x={800} y={330} r={520} color="#fff0c9" opacity={0.85} />
      <At x={420} y={230}><Birds /></At>
      <At x={1120} y={170} s={1.1}><g className="sl-drift"><Cloud fill="#8d86b4" /></g></At>
      <Layer depth={5}><Paper d="M-80 560 C160 440 380 520 620 470 S1060 430 1280 490 S1540 460 1700 520 V960 H-80Z" fill="#a98a5c" /></Layer>
      <Paper d="M-120 960 V630 C240 590 520 616 800 612 S1360 590 1720 630 V960Z" fill="#7f9a5c" />
      <At x={800} y={652} s={1.06}><g className="p-ark"><Ark id="p" door={<ArkDoorway />} /><ArkRamp /></g></At>
      <Paper d="M-120 960 V790 C200 750 420 736 560 742 C680 750 920 750 1040 742 C1180 736 1400 750 1720 790 V960Z" fill="#567a4c" lift={5} />
      <At x={642} y={742} s={0.92}><g className="p-noah"><Noah back={10} front={-70} /></g></At>
      {PAIRS.map(({ name, x, y, w, h, flip, set, Beast }, i) => (
        <At key={name} x={x} y={y}>
          <g className={['p-left', 'p-right', 'p-left', 'p-right', 'p-mid'][i]}>
            <g className={`p-pair-${i} sl-tap`} {...tapProps(`Two ${name}`, picked.includes(i), () => board(i))}>
              <rect x={-w} y={-h} width={w * 2} height={h + 22} fill="transparent" />
              {!picked.includes(i) && <ellipse className="sl-ring" style={{ animationDelay: `${i * 0.3}s` }} cy="2" rx={w} ry="20" fill="none" stroke="#fff6d6" strokeWidth="5" />}
              <g className={`p-hop-${i}`}>
                {set.map(([ax, ay, s, look], n) => <At key={ax} x={ax} y={ay} s={s} flip={flip}><g className="sl-breathe" style={{ animationDelay: `${-n * 1.3 - i}s` }}><Beast {...look} /></g></At>)}
              </g>
            </g>
          </g>
        </At>
      ))}
      <Layer depth={30}><Paper d="M-120 960 V902 C300 880 560 898 820 898 S1360 880 1720 902 V960Z" fill="#33573a" /></Layer>
    </Frame>
  );
};

/* 5 ----------------------------------------------------------------------- */
const STORM = ['#1b2246', '#252d56', '#333c69'];
export const Shut = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.d-cloud-l', { x: -700, duration: 2, ease: 'power2.out' }, 0)
      .from('.d-cloud-r', { x: 700, duration: 2, ease: 'power2.out' }, 0)
      .from('.d-rain', { opacity: 0, duration: 1.2 }, 0.8)
      .from('.d-beam', { opacity: 0, duration: 1 }, 1.2)
      .fromTo('.d-ramp', { scaleY: 1, transformOrigin: '50% 0%' }, { scaleY: 0, duration: 0.6, ease: 'power2.in' }, 1.8)
      .fromTo('.d-door', { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.7, ease: 'power2.in' }, 2.35);
    shake(tl, 3.02, 14);
    tl.fromTo('.d-ring', { scale: 0.6, opacity: 0.9, svgOrigin: '0 -85' }, { scale: 2.2, opacity: 0, duration: 1, ease: 'power2.out' }, 3);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="d-sky" stops={[[0, '#0d1230'], [0.45, '#2a3566'], [0.8, '#5a5f8c'], [1, '#7d7a9c']]} />
      <Layer depth={5}><Paper d="M-80 600 C160 480 380 560 620 510 S1060 470 1280 530 S1540 500 1700 560 V960 H-80Z" fill="#2c3a5c" /></Layer>
      <Layer depth={8}>
        <g className="d-cloud-l">{[[160, 190, 2], [480, 150, 1.8], [330, 250, 1.5]].map(([x, y, s], i) => <At key={x} x={x} y={y} s={s}><g className="sl-drift"><Cloud fill={STORM[i]} /></g></At>)}</g>
        <g className="d-cloud-r">{[[1440, 190, 2], [1120, 150, 1.8], [1270, 250, 1.5]].map(([x, y, s], i) => <At key={x} x={x} y={y} s={s}><g className="sl-drift-back"><Cloud fill={STORM[i]} /></g></At>)}</g>
      </Layer>
      <Paper d="M-120 960 V660 C240 620 520 646 800 642 S1360 620 1720 660 V960Z" fill="#2d4a48" />
      <At x={800} y={700} s={1.14}>
        <Ark id="d" door={<ArkDoorway><At x={-4} y={-12} s={0.58}><Noah back={12} front={-40} /></At></ArkDoorway>} />
        <g className="d-ramp"><ArkRamp /></g>
        <g className="d-door"><ArkDoor /></g>
        <rect className="d-ring" opacity="0" x="-66" y="-166" width="132" height="154" rx="10" fill="none" stroke="#fff0c9" strokeWidth="10" />
      </At>
      <Beam id="d-ray" className="d-beam" x={800} y={724} top={50} bottom={150} />
      <Glow id="d-glow" className="d-beam" x={800} y={610} r={230} color="#ffe2a0" opacity={0.45} />
      <Layer depth={20}><Paper d="M-120 960 V826 C240 780 520 806 800 802 S1360 780 1720 826 V960Z" fill="#1a3034" /></Layer>
      <g className="d-rain"><Rain /></g>
      <Layer depth={32}><Paper d="M-120 960 V890 C300 850 560 884 820 884 S1360 850 1720 890 V960Z" fill="#0b1820" /></Layer>
    </Frame>
  );
};

/* 6 ----------------------------------------------------------------------- */
/** The ark on the flood. Also used, frozen, as the story's cover. */
export const FloodArt = ({ id = 'o' }) => (
  <>
    <Sky id={`${id}-sky`} stops={[[0, '#070c26'], [0.4, '#1c2658'], [0.7, '#3f4f8a']]} />
    <Glow id={`${id}-light`} x={800} y={430} r={560} color="#ffe2a0" opacity={0.62} />
    <g className="sl-bolt"><path d="M1180 120 L1120 290 L1168 284 L1104 460 L1226 250 L1172 258 L1232 120Z" fill="#fff6d8" /></g>
    <Layer depth={6}>
      {[[170, 150, 2, '#0f1638'], [1430, 160, 2.1, '#0f1638'], [470, 110, 1.6, '#19214c'], [1120, 120, 1.7, '#19214c'], [800, 70, 1.5, '#232d60']].map(([x, y, s, fill], i) => (
        <At key={x} x={x} y={y} s={s}><g className={i % 2 ? 'sl-drift' : 'sl-drift-back'}><Cloud fill={fill} /></g></At>
      ))}
    </Layer>
    <g className="o-peaks"><Paper d="M-80 900 L120 560 L230 660 L380 500 L560 900Z M1080 900 L1260 520 L1380 640 L1500 540 L1700 900Z" fill="#2c3768" /></g>
    <g className="o-back"><Wave className="sl-drift" y={600} amp={22} len={180} fill="#2a5590" foam="#9fc6ee" /></g>
    <At x={800} y={712} s={0.98}><g className="o-ark"><g className="sl-rock"><Ark id={id} /></g></g></At>
    <Layer depth={14}>
      <g className="o-front">
        <Wave className="sl-drift-back" y={680} amp={30} len={230} fill="#2560a0" foam="#b9dcf7" />
        <Wave className="sl-drift" delay={-2} y={770} amp={34} len={280} fill="#1c4c88" foam="#9fc6ee" />
      </g>
    </Layer>
    <Layer depth={28}><Wave className="sl-drift-back" delay={-3} y={862} amp={30} len={320} fill="#102c5c" foam="#6f9cd0" /></Layer>
    <Rain opacity={0.42} />
  </>
);

export const Flood = ({ label }) => {
  const [ref] = useScene((tl) => {
    const day = { n: 1 };
    const text = ref.current.querySelector('.o-day');
    tl.from('.o-back, .o-front', { y: 260, duration: 3.2, ease: 'power1.inOut' }, 0)
      .from('.o-ark', { y: 150, duration: 3.2, ease: 'power1.inOut' }, 0)
      .to('.o-peaks', { y: 420, duration: 3.6, ease: 'power1.in' }, 0.4)
      .from('.o-count', { opacity: 0, y: -30, duration: 0.5 }, 0.2)
      .to(day, { n: 40, duration: 3.4, ease: 'power1.inOut', onUpdate: () => { text.textContent = `Day ${Math.round(day.n)}`; } }, 0.6);
  });
  return (
    <Frame ref={ref} label={label}>
      <FloodArt />
      <g className="o-count">
        <rect x="472" y="150" width="196" height="76" rx="38" fill="#0b0614" opacity="0.6" />
        <text className="o-day sl-text" x="570" y="201" textAnchor="middle">Day 40</text>
      </g>
    </Frame>
  );
};

/* 7 ----------------------------------------------------------------------- */
const PERCH = [694, 520]; // on Noah's hand
const land = (tl, at) => tl.set('.e-dove .dove-fly', { opacity: 0 }, at).set('.e-dove .dove-rest', { opacity: 1 }, at);
export const DoveFlight = ({ label, phase, onDone }) => {
  const [ref, run] = useScene((tl) => {
    tl.from('.e-peaks', { y: 170, duration: 2.2, ease: 'power2.out' }, 0)
      .set('.e-turn', { scaleX: -1, svgOrigin: '0 0' }, 0)
      .fromTo('.e-dove', { x: 560, y: -300, scale: 0.35, svgOrigin: '0 0' }, { x: 0, y: 0, scale: 1, duration: 2, ease: 'power1.out' }, 0.4);
    land(tl, 2.4);
  });
  useEffect(() => {
    if (phase !== 'acting') return;
    run((tl) => {
      tl.set('.e-turn', { scaleX: 1 }, 0)
        .set('.e-dove .dove-fly', { opacity: 1 }, 0)
        .set('.e-dove .dove-rest', { opacity: 0 }, 0)
        .to('.e-dove', { x: 440, y: -250, scale: 0.55, duration: 0.8, ease: 'power1.in' }, 0)
        .to('.e-dove', { x: 600, y: 10, scale: 0.16, duration: 0.7, ease: 'power1.out' }, 0.8)
        .to('.e-dove', { opacity: 0, duration: 0.15 }, 1.35)
        .to('.e-evening', { opacity: 1, duration: 1.2, ease: 'power1.inOut' }, 0.9)
        .set('.e-turn', { scaleX: -1 }, 1.8)
        .set('.e-dove .dove-leaf', { opacity: 1 }, 1.8)
        .to('.e-dove', { opacity: 1, duration: 0.15 }, 1.9)
        .to('.e-dove', { x: 380, y: -200, scale: 0.6, duration: 0.7, ease: 'power1.out' }, 1.9)
        .to('.e-dove', { x: 0, y: 0, scale: 1, duration: 0.9, ease: 'power1.inOut' }, 2.6)
        .to('.e-joy', { opacity: 1, duration: 0.6 }, 3.2);
      land(tl, 3.5);
      tl.call(onDone, null, 3.7);
    });
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Frame ref={ref} label={label}>
      <Sky id="e-sky" stops={[[0, '#5f86c4'], [0.4, '#b9cfe6'], [0.62, '#fbe6c4']]} />
      <g className="e-evening" opacity="0">
        <Sky id="e-dusk" stops={[[0, '#4b3f86'], [0.35, '#c9788a'], [0.6, '#ffc27a']]} />
        <Glow id="e-sun" x={1060} y={560} r={430} color="#fff0c9" opacity={0.95} /><circle cx="1060" cy="540" r="66" fill="#fffaf0" />
      </g>
      <At x={930} y={210} s={0.9}><g className="sl-drift"><Cloud fill="#eef3fa" shade="#4b3f86" /></g></At>
      <Layer depth={4}><g className="e-peaks"><Paper d="M760 800 L900 560 L990 650 L1130 470 L1240 590 L1330 520 L1560 800Z" fill="#8d86b4" /></g></Layer>
      <Layer depth={7}><g className="e-peaks"><Paper d="M980 860 L1150 620 L1230 690 L1380 560 L1640 860Z" fill="#5f6f9a" /><path d="M1150 620 L1120 662 L1156 650 L1180 672 L1184 650Z M1380 560 L1330 608 L1378 596 L1420 624 L1426 613Z" fill="#eef3fa" /></g></Layer>
      <Wave className="sl-drift" y={668} amp={9} len={150} fill="#4c86bd" foam="#e3f1fc" />
      <Wave className="sl-drift-back" y={730} amp={11} len={190} fill="#2f74b4" foam="#d6ecff" />
      <Layer depth={10}><Paper d="M-120 960 V838 C240 800 520 806 700 826 C880 850 980 868 1040 960Z" fill="#6f5f58" /></Layer>
      {/* The side of the ark, close up */}
      <path d="M-120 330 H712 V650 H-120Z" fill="#b0713f" />
      <path d={[-40, 50, 140, 230, 320, 410, 500, 590, 680].map((x) => `M${x} 330 V650`).join(' ')} stroke="#7d4a27" strokeWidth="5" opacity="0.7" />
      <path d="M404 392 H652 V650 H404Z" fill="#4b2715" /><path d="M420 408 H636 V650 H420Z" fill="#3a1d18" />
      <Glow id="e-lamp" className="sl-flicker" x={520} y={540} r={130} color="#ffcf7a" opacity={0.75} />
      <path d="M120 420 H320 V600 H120Z" fill="#4b2715" /><path d="M136 436 H304 V584 H136Z" fill="#ffd58a" /><path d="M220 436 V584 M136 510 H304" stroke="#4b2715" strokeWidth="10" />
      <At x={528} y={762} s={1.52}><g className="sl-breathe"><Noah back={20} front={-98} /></g></At>
      <path d="M-120 644 H724 V676 H-120Z" fill="#6d3b22" />
      <Paper d="M-120 672 H752 C742 752 716 822 650 884 H-120Z" fill="#834a28" lift={4} />
      <path d="M-120 728 H744 M-120 784 H722 M-120 838 H690 M180 676 V728 M470 676 V728 M330 728 V784 M610 728 V784 M200 784 V838 M520 784 V838" stroke="#5b3522" strokeWidth="5" opacity="0.8" />
      <Paper d="M-120 210 H690 L782 344 H-120Z" fill="#6d3b22" /><path d="M-120 254 H720 M-120 298 H750" stroke="#4b2715" strokeWidth="5" opacity="0.8" />
      <g className="e-joy" opacity="0"><Glow id="e-joy" x={PERCH[0]} y={PERCH[1] - 14} r={150} color="#fff6d8" opacity={0.6} /></g>
      <At x={PERCH[0]} y={PERCH[1]}><g className="e-dove"><g className="e-turn"><Dove /></g></g></At>
      <Layer depth={24}><Paper d="M-120 960 V866 C200 836 520 862 760 880 C900 890 1000 920 1060 960Z" fill="#463a3c" /></Layer>
    </Frame>
  );
};

/* 8 ----------------------------------------------------------------------- */
const BOW = ['#d9484a', '#ee8a3c', '#f7c948', '#5fae6b', '#3f8fd0', '#4a5fb8', '#8456a8'];
export const Rainbow = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.z-ark', { y: 160, opacity: 0, duration: 1.1, ease: 'power3.out' }, 0)
      .from('.z-noah', { y: 160, opacity: 0, duration: 0.9, ease: 'back.out(1.5)' }, 0.4)
      .from('.z-kin', { y: 120, opacity: 0, duration: 0.6, stagger: 0.07, ease: 'back.out(2)' }, 0.7)
      .from('.z-beast', { scale: 0, transformOrigin: '50% 100%', duration: 0.6, stagger: 0.07, ease: 'back.out(1.8)' }, 0.9)
      .fromTo('.z-bow', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.7, stagger: 0.07, ease: 'power2.inOut' }, 0.8)
      .from('.z-rays', { opacity: 0, duration: 1.2 }, 1.6);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="z-sky" stops={[[0, '#3f6fc4'], [0.4, '#9cc4ea'], [0.62, '#ffe2a0'], [1, '#fff0c9']]} />
      <g className="z-rays"><g className="sl-spin" fill="#fff6d8" opacity="0.3">
        {Array.from({ length: 16 }, (_, i) => <path key={i} d="M800 470 L752 -620 H848Z" transform={`rotate(${i * 22.5} 800 470)`} />)}
      </g></g>
      <Glow id="z-glow" x={800} y={500} r={430} color="#fffbe8" opacity={0.95} />
      <g fill="none">
        {BOW.map((c, i) => {
          const r = 590 - i * 25;
          return <path key={c} className="z-bow" d={`M${800 - r} 720 A${r} ${r} 0 0 1 ${800 + r} 720`} pathLength="1" strokeDasharray="1 1" stroke={c} strokeWidth="26" opacity="0.92" />;
        })}
      </g>
      <At x={250} y={300} s={1.1}><g className="sl-drift"><Cloud fill="#fff" shade="#3f6fc4" /></g></At>
      <At x={1370} y={330} s={1.2}><g className="sl-drift-back"><Cloud fill="#fff" shade="#3f6fc4" /></g></At>
      <At x={560} y={330} s={0.9}><Birds /></At>
      <Layer depth={5}><Paper d="M-80 700 C160 600 380 650 540 590 C640 552 700 536 800 536 C900 536 960 552 1060 590 C1220 650 1440 600 1700 700 V960 H-80Z" fill="#8d9c8a" /></Layer>
      <Layer depth={8}><At x={800} y={560} s={0.46}><g className="z-ark"><Ark id="z" door={<ArkDoorway />} /><ArkRamp /></g></At></Layer>
      <Layer depth={12}>
        <Paper d="M-120 960 V700 C200 640 480 690 800 660 S1380 640 1720 700 V960Z" fill="#7f9a6a" />
        {[[360, 720, 0.8, Giraffe], [445, 728, 0.7, Giraffe], [1180, 724, 0.8, Elephant, true], [1310, 716, 0.68, Elephant, true], [190, 730, 0.9, Sheep], [1440, 730, 0.95, Sheep, true]].map(([x, y, s, Beast, flip]) => (
          <At key={x} x={x} y={y} s={s} flip={flip}><g className="z-beast"><g className="sl-breathe"><Beast /></g></g></At>
        ))}
      </Layer>
      <Layer depth={20}>
        <Paper d="M-120 960 V800 C240 750 540 786 800 784 S1360 750 1720 800 V960Z" fill="#567a4c" />
        <g className="sl-smoke" fill="#fff" opacity="0.5"><circle cx="880" cy="640" r="22" /><circle cx="904" cy="600" r="30" /><circle cx="876" cy="556" r="26" /></g>
        <At x={880} y={826} s={1.06}><Altar /></At>
        <At x={706} y={836} s={1.4}><g className="z-noah"><g className="sl-breathe"><Noah back={148} front={-146} /></g></g></At>
        {[[575, 826, WIVES[0]], [490, 836, SONS[0]], [410, 828, WIVES[1]]].map(([x, y, look]) => <At key={x} x={x} y={y} s={1.08}><g className="z-kin"><Person {...look} back={140} front={-138} /></g></At>)}
        {[[1030, 828, SONS[1]], [1110, 836, WIVES[2]], [1195, 826, SONS[2]], [1275, 836, WIVES[3]]].map(([x, y, look]) => <At key={x} x={x} y={y} s={1.08} flip><g className="z-kin"><Person {...look} back={140} front={-138} /></g></At>)}
      </Layer>
      <Layer depth={32}><Paper d="M-120 960 V886 C300 850 560 880 820 880 S1360 850 1720 886 V960Z" fill="#33573a" /></Layer>
    </Frame>
  );
};
