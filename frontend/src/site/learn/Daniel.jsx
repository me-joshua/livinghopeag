import React, { useEffect, useRef, useState } from 'react';
import {
  At, Beam, Birds, Cloud, Daniel, Darius, Glow, Layer, Lion, LionRest, Paper, Person, Scroll, Sky, Stars,
} from './art';
import { Frame, shake, tapProps, usePicks, useScene } from './stage';

/* The eight scenes of Daniel 6. The main action stays between x=440 and x=1160,
   because phones show only the middle of the picture. God's angel is shown only as light. */

const STONE = ['#efdcb4', '#d6bb88', '#b39462'];
const TILE = ['#2f5fa8', '#1f4682'];

/** The jealous leaders, and the king's other men. */
const MEN = [
  { robe: '#6b5a8c', dark: '#4d3f68', beard: true },
  { robe: '#2f7a6a', dark: '#215a4e' },
  { robe: '#a0662f', dark: '#7a4a1f', beard: true },
  { robe: '#5a6a8a', dark: '#414e68', scarf: '#e9d4a8' },
];

/** A palace column with a scroll-shaped top. */
const Column = ({ h = 460 }) => (
  <g>
    <path d={`M-24 0 V${-h} H24 V0Z`} fill={STONE[0]} /><path d={`M8 0 V${-h} H24 V0Z`} fill={STONE[1]} />
    <path d={`M-10 0 V${-h} M2 0 V${-h}`} stroke={STONE[1]} strokeWidth="3" />
    <path d="M-38 0 V-24 H38 V0Z" fill={STONE[2]} />
    <path d={`M-52 ${-h} H52 V${-h - 28} H-52Z`} fill={STONE[1]} />
    <circle cx="-52" cy={-h - 14} r="16" fill={STONE[2]} /><circle cx="52" cy={-h - 14} r="16" fill={STONE[2]} />
  </g>
);

/** Blue glazed tiles with gold flowers, across the top of the palace. */
const Frieze = ({ y, className }) => (
  <g className={className}>
    <path d={`M-120 ${y} H1720 V${y + 84} H-120Z`} fill="#000" opacity="0.2" transform="translate(0 9)" />
    <path d={`M-120 ${y} H1720 V${y + 84} H-120Z`} fill={TILE[0]} />
    <path d={`M-120 ${y + 8} H1720 M-120 ${y + 76} H1720`} stroke="#f0c25c" strokeWidth="5" />
    {Array.from({ length: 19 }, (_, i) => (
      <g key={i} transform={`translate(${-80 + i * 96} ${y + 42})`}>
        <circle r="17" fill="#f0c25c" /><circle r="7" fill={TILE[1]} />
      </g>
    ))}
  </g>
);

/* 1 ----------------------------------------------------------------------- */
const COURT = [[410, 0.62], [470, 0.6], [530, 0.62], [590, 0.6], [1160, 0.62], [1220, 0.6], [1280, 0.62], [1340, 0.6]];
export const Palace = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.h-col', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.8, stagger: 0.08, ease: 'back.out(1.4)' }, 0)
      .from('.h-frieze', { y: -220, duration: 0.9, ease: 'power3.out' }, 0.4)
      .from('.h-man', { y: 50, opacity: 0, duration: 0.4, stagger: 0.05, ease: 'back.out(2)' }, 0.9)
      .from('.h-king', { y: 70, opacity: 0, duration: 0.8, ease: 'back.out(1.6)' }, 1)
      .from('.h-daniel', { x: -260, opacity: 0, duration: 1.1, ease: 'power2.out' }, 1.2);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="h-sky" stops={[[0, '#3a5fb0'], [0.45, '#e9b27a'], [0.75, '#ffd58a']]} />
      <Glow id="h-sun" x={800} y={420} r={520} color="#fff0c9" opacity={0.8} />
      <Layer depth={4}>
        <Paper d="M-80 640 V560 H120 V500 H200 V440 H280 V500 H360 V560 H520 V520 H600 V560 H1000 V520 H1100 V560 H1240 V490 H1320 V420 H1400 V490 H1480 V560 H1700 V640Z" fill="#c9945e" />
      </Layer>
      <Layer depth={9}>
        <Paper d="M-120 960 V640 H1720 V960Z" fill={STONE[2]} />
        {COURT.map(([x, s], i) => <At key={x} x={x} y={652 + (i % 2) * 6} s={s} flip={x > 800}><g className="h-man"><Person {...MEN[i % 4]} /></g></At>)}
      </Layer>
      <Layer depth={14}>
        {[130, 330, 1270, 1470].map((x) => <At key={x} x={x} y={760}><g className="h-col"><Column /></g></At>)}
        <Frieze className="h-frieze" y={160} />
        <Paper d="M-120 960 V744 H1720 V960Z" fill={STONE[1]} />
        <Paper d="M760 744 V700 H1180 V744Z M800 700 V662 H1140 V700Z" fill={STONE[0]} lift={6} />
        <g>
          <path d="M1000 662 V430 Q1050 400 1100 430 V662Z" fill="#c2934a" /><path d="M1016 650 V446 Q1050 424 1084 446 V650Z" fill="#8f2f3d" />
          <path d="M980 662 V570 H1120 V662Z" fill="#f0c25c" />
        </g>
        <At x={950} y={664} s={1.32} flip><g className="h-king"><g className="sl-breathe"><Darius back={10} front={-74} /></g></g></At>
        <At x={640} y={760} s={1.38}><g className="h-daniel"><g className="sl-breathe"><Daniel back={12} front={-40} frontItem={<g transform="rotate(40)"><Scroll /></g>} /></g></g></At>
      </Layer>
      <Layer depth={30}><Paper d="M-120 960 V900 C300 880 560 896 820 896 S1360 880 1720 900 V960Z" fill="#8a6a3c" /></Layer>
    </Frame>
  );
};

/* 2 ----------------------------------------------------------------------- */
const Torch = ({ id }) => (
  <g>
    <Glow id={id} className="sl-flicker" x={0} y={-40} r={240} color="#ffb45a" opacity={0.7} />
    <path d="M-8 0 L-14-40 H14 L8 0Z" fill="#4b2715" /><path d="M-18-40 H18 V-50 H-18Z" fill="#6d3b22" />
    <g className="sl-flame"><path d="M0-48 C-26-70-10-100 0-124 C10-100 26-70 0-48Z" fill="#f09a5c" /><path d="M0-50 C-12-62-6-78 0-92 C6-78 12-62 0-50Z" fill="#fff0b8" /></g>
  </g>
);
export const Trap = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.t-men', { x: -300, opacity: 0, duration: 1, stagger: 0.12, ease: 'power2.out' }, 0)
      .from('.t-king', { x: 260, opacity: 0, duration: 1, ease: 'power2.out' }, 0.4)
      .from('.t-law', { scaleY: 0, transformOrigin: '50% 0%', duration: 0.9, ease: 'power2.out' }, 1)
      .from('.t-seal', { scale: 3, opacity: 0, transformOrigin: '50% 50%', duration: 0.35, ease: 'power2.in' }, 2.2);
    shake(tl, 2.55, 14);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="t-sky" stops={[[0, '#24101f'], [0.6, '#4a1c2a'], [1, '#6a2e2c']]} />
      <Layer depth={9}>
        <path d="M-120 200 H1720 M-120 380 H1720 M-120 560 H1720" stroke="#2a0f1c" strokeWidth="6" opacity="0.6" />
        <At x={340} y={420}><Torch id="t-torch-l" /></At>
        <At x={1260} y={420}><Torch id="t-torch-r" /></At>
        <g className="t-law">
          <path d="M650 210 H950 V560 H650Z" fill="#000" opacity="0.25" transform="translate(0 10)" />
          <path d="M650 210 H950 V560 H650Z" fill="#f1e3c0" />
          <rect x="636" y="194" width="328" height="26" rx="12" fill="#8a4b2d" /><rect x="636" y="550" width="328" height="26" rx="12" fill="#8a4b2d" />
          <text className="sl-text" x="800" y="330" textAnchor="middle" style={{ fill: '#5b3522', fontSize: 84 }}>30</text>
          <text className="sl-text" x="800" y="380" textAnchor="middle" style={{ fill: '#5b3522', fontSize: 34 }}>DAYS</text>
          <path d="M690 420 H910 M690 450 H880 M690 480 H900" stroke="#b39462" strokeWidth="7" strokeLinecap="round" />
          <g className="t-seal"><circle cx="890" cy="512" r="30" fill="#b23a3a" /><circle cx="890" cy="512" r="18" fill="none" stroke="#7d222b" strokeWidth="4" /></g>
        </g>
      </Layer>
      <Layer depth={18}>
        <Paper d="M-120 960 V780 H1720 V960Z" fill="#2a0f1c" />
        {[[440, 0], [530, 1], [612, 2]].map(([x, i]) => (
          <At key={x} x={x} y={800 + (i % 2) * 8} s={1.22} flip={i === 2}>
            <g className="t-men"><g className="sl-quarrel" style={{ animationDelay: `${-i * 0.4}s` }}><Person {...MEN[i]} angry front={i === 1 ? -100 : -40} /></g></g>
          </At>
        ))}
        <At x={1110} y={806} s={1.3} flip><g className="t-king"><g className="sl-breathe"><Darius back={12} front={-84} /></g></g></At>
      </Layer>
      <Layer depth={30}><Paper d="M-120 960 V902 C300 884 560 898 820 898 S1360 884 1720 902 V960Z" fill="#150812" /></Layer>
    </Frame>
  );
};

/* 3 ----------------------------------------------------------------------- */
const SUN = [[880, 500], [990, 300], [1090, 500]];
const WINDOW = 'M790 640 V330 C790 170 1170 170 1170 330 V640Z';
const SKIES = [
  [[0, '#5f86c4'], [0.6, '#f2c9a0'], [1, '#ffd58a']],
  [[0, '#2f6fc0'], [0.6, '#9cc4ea'], [1, '#d9ecfa']],
  [[0, '#4b3f86'], [0.5, '#c9788a'], [1, '#ffb070']],
  [[0, '#0a1238'], [0.6, '#2c2f78'], [1, '#5a4a94']],
];
export const Window = ({ label, onDone, onProgress }) => {
  const [prayed, setPrayed] = useState(0);
  const count = useRef(0);
  const [ref, run] = useScene((tl) => {
    tl.set('.n-bow', { svgOrigin: '0 0' }, 0)
      .from('.n-room', { opacity: 0, duration: 0.6 }, 0)
      .from('.n-sun', { y: 160, duration: 1.4, ease: 'power2.out' }, 0.2)
      .from('.n-daniel', { x: -240, opacity: 0, duration: 1.1, ease: 'power2.out' }, 0.5);
  });
  const pray = () => {
    if (count.current >= SUN.length) return;
    count.current += 1;
    const n = count.current;
    setPrayed(n);
    onProgress(n);
    run((tl) => {
      tl.to('.n-bow', { rotation: 14, duration: 0.45, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)
        .fromTo('.n-halo', { opacity: 0 }, { opacity: 1, duration: 0.45, yoyo: true, repeat: 1 }, 0.1)
        .to(`.n-sky-${n}`, { opacity: 1, duration: 1.1, ease: 'power1.inOut' }, 0.9);
      if (n < SUN.length) {
        tl.to('.n-sun', { x: SUN[n][0] - SUN[0][0], y: SUN[n][1] - SUN[0][1], duration: 1.1, ease: 'power1.inOut' }, 0.9);
      } else {
        tl.to('.n-sun', { y: 420, duration: 1.3, ease: 'power1.in' }, 0.9)
          .to('.n-stars', { opacity: 1, duration: 1 }, 1.6)
          .to('.n-lamp', { opacity: 1, duration: 0.8 }, 1.6)
          .call(onDone, null, 2.4);
      }
    });
  };
  const done = prayed >= SUN.length;
  return (
    <Frame ref={ref} label={label}>
      <defs><clipPath id="n-win"><path d={WINDOW} /></clipPath></defs>
      <g clipPath="url(#n-win)">
        {SKIES.map((stops, i) => <g key={i} className={`n-sky-${i}`} opacity={i ? 0 : 1}><Sky id={`n-sky-${i}`} stops={stops} /></g>)}
        <g className="n-stars" opacity="0">{[[860, 250], [960, 210], [1080, 270], [1010, 330], [900, 340]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#fff" />)}</g>
        <At x={SUN[0][0]} y={SUN[0][1]}>
          <g className="n-sun">
            <g className="sl-tap" {...tapProps('The sun: pray with Daniel', done, pray)}>
              <circle r="90" fill="transparent" />
              <Glow id="n-glow" x={0} y={0} r={130} color="#fff1c2" opacity={0.9} />
              <circle r="44" fill="#fffaf0" />
              {!done && <circle className="sl-ring" r="62" fill="none" stroke="#fff6d6" strokeWidth="5" />}
            </g>
          </g>
        </At>
        <Paper d="M760 640 V540 C840 500 900 520 960 510 S1100 480 1200 520 V640Z" fill="#9c8a6a" lift={5} />
        <g fill="#7d6b4c">
          <path d="M930 520 V488 H950 V476 H970 V488 H1000 V470 H1012 V458 H1024 V470 H1040 V490 H1060 V516Z" />
          <path d="M1012 458 L1018 444 L1024 458Z" />
        </g>
        <Paper d="M760 640 V590 C860 560 960 580 1040 572 S1140 560 1200 580 V640Z" fill="#7f9a6a" lift={5} />
      </g>
      <g className="n-room">
        <path d={`M-120-60 H1720 V960 H-120Z ${WINDOW}`} fillRule="evenodd" fill="#e3c48f" />
        <path d={WINDOW} fill="none" stroke="#8a5a32" strokeWidth="22" />
        <path d="M980 640 V186" stroke="#8a5a32" strokeWidth="12" />
        <path d="M770 630 H1190 V664 H770Z" fill="#a8723f" />
        <path d="M-120 200 H760 M1200 200 H1720" stroke="#c9a46c" strokeWidth="6" opacity="0.6" />
        <Glow id="n-beam" x={880} y={780} r={360} color="#fff1c2" opacity={0.55} />
        <g className="n-lamp" opacity="0"><Glow id="n-lamp" className="sl-flicker" x={330} y={520} r={260} color="#ffcf7a" opacity={0.7} /></g>
        <path d="M300 760 V560 H360 V760Z" fill="#6d3b22" /><path d="M286 560 H374 V546 H286Z" fill="#8a4b2d" />
        <path d="M316 546 Q330 520 344 546Z" fill="#c2934a" /><path className="sl-flame" d="M330 528 C318 516 326 502 330 492 C334 502 342 516 330 528Z" fill="#fff0b8" />
      </g>
      <Paper d="M-120 960 V744 H1720 V960Z" fill="#a8723f" />
      <path d="M420 776 H1140 L1210 880 H350Z" fill="#8d2c32" /><path d="M452 790 H1108 L1158 866 H402Z" fill="none" stroke="#f0c25c" strokeWidth="5" strokeDasharray="18 12" />
      <g className="n-halo" opacity="0"><Glow id="n-halo" x={680} y={640} r={240} color="#fff6d8" opacity={0.8} /></g>
      <At x={680} y={820} s={1.52}>
        <g className="n-daniel"><g className="n-bow"><Daniel kneel back={-150} front={-140} /></g></g>
      </At>
      <Layer depth={30}><Paper d="M-120 960 V912 H1720 V960Z" fill="#6d3b22" /></Layer>
    </Frame>
  );
};

/* 4 ----------------------------------------------------------------------- */
export const Caught = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.to('.u-sun', { y: 190, duration: 3.6, ease: 'power1.inOut' }, 0)
      .from('.u-men', { x: -300, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power2.out' }, 0.2)
      .from('.u-king', { opacity: 0, y: 40, duration: 0.8, ease: 'back.out(1.6)' }, 0.6);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="u-sky" stops={[[0, '#2a1e5a'], [0.4, '#8a3a6a'], [0.7, '#e0704a'], [0.9, '#f7b267']]} />
      <g className="u-sun"><Glow id="u-glow" x={800} y={470} r={440} color="#ffcf7a" opacity={0.85} /><circle cx="800" cy="470" r="96" fill="#ffe2a0" /></g>
      <At x={420} y={200} s={0.9}><Birds /></At>
      <Layer depth={5}>
        <Paper d="M-80 700 V600 H90 V540 H170 V480 H250 V540 H330 V600 H560 V560 H640 V600 H960 V560 H1060 V600 H1260 V520 H1340 V450 H1420 V520 H1500 V600 H1700 V700Z" fill="#5a2a52" />
      </Layer>
      <Layer depth={10}>
        <Paper d="M-120 960 V640 H1720 V960Z" fill="#8a4a5a" />
        <path d={Array.from({ length: 20 }, (_, i) => `M${-100 + i * 92} 640 V580`).join(' ')} stroke="#6b3448" strokeWidth="16" />
        <path d="M-120 570 H1720 V590 H-120Z" fill="#6b3448" />
      </Layer>
      <Layer depth={18}>
        <Paper d="M-120 960 V780 H1720 V960Z" fill="#4a2440" />
        {[[450, 0, -40], [540, 2, -96], [630, 3, -30]].map(([x, i, front]) => (
          <At key={x} x={x} y={800 + (i % 2) * 6} s={1.22}>
            <g className="u-men"><Person {...MEN[i]} angry front={front} frontItem={i === 0 ? <g transform="rotate(40)"><Scroll /></g> : null} /></g>
          </At>
        ))}
        <At x={980} y={806} s={1.36} flip><g className="u-king"><g className="sl-pace"><Darius back={165} front={-165} /></g></g></At>
      </Layer>
      <Layer depth={30}><Paper d="M-120 960 V900 C300 884 560 898 820 898 S1360 884 1720 900 V960Z" fill="#26122a" /></Layer>
    </Frame>
  );
};

/* 5 ----------------------------------------------------------------------- */
/* Scenes 5 and 7 cut the ground open to show the den: a pit with its mouth at the top. */
const GROUND = 430;
const MOUTH = [744, 856];
const HOLLOW = `C520 492 452 572 452 700 C452 806 488 866 600 866 H1000 C1112 866 1148 806 1148 700 C1148 572 1080 492 ${MOUTH[1]} 492`;
const EARTH = `M-120 ${GROUND} H${MOUTH[0]} V492 ${HOLLOW} V${GROUND} H1720 V960 H-120Z`;
const DEN = `M${MOUTH[0]} ${GROUND} V492 ${HOLLOW} V${GROUND}Z`;
const ROCKS = [[180, 560, 46], [300, 770, 38], [90, 880, 52], [1360, 600, 44], [1480, 790, 50], [1250, 900, 36], [620, 920, 30], [980, 924, 34]];

const Den = ({ id, inside, glow, children }) => (
  <>
    <defs><linearGradient id={`${id}-den`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={inside[0]} /><stop offset="1" stopColor={inside[1]} /></linearGradient></defs>
    <path d={DEN} fill={`url(#${id}-den)`} />
    {glow}
    {children}
    <path d={EARTH} fill="#000" opacity="0.25" transform="translate(0 -9)" />
    <path d={EARTH} fill="#4a3226" />
    <path d={`M-120 ${GROUND + 70} H${MOUTH[0] - 300} M1720 ${GROUND + 80} H${MOUTH[1] + 320} M-120 ${GROUND + 300} H420 M1180 ${GROUND + 260} H1720`} stroke="#3b271d" strokeWidth="8" />
    {ROCKS.map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.62} fill="#5e4434" />)}
    <path d={`M-120 ${GROUND + 14} V${GROUND - 6} H${MOUTH[0]} V${GROUND + 14}Z M1720 ${GROUND + 14} V${GROUND - 6} H${MOUTH[1]} V${GROUND + 14}Z`} fill="#3f5a3c" />
  </>
);

/** The stone that covers the den's mouth. */
const Boulder = () => (
  <g>
    <path d="M-104 0 C-116-60-66-118 0-118 C66-118 116-60 104 0Z" fill="#000" opacity="0.2" transform="translate(0 -8)" />
    <path d="M-104 0 C-116-60-66-118 0-118 C66-118 116-60 104 0Z" fill="#8f8aa0" />
    <path d="M10-118 C66-114 116-60 104 0 H40 C70-40 60-90 10-118Z" fill="#6f6a84" />
  </g>
);

const EYES = [[540, 800], [1060, 790], [620, 700], [990, 690]];
export const Sealed = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.fromTo('.q-daniel', { y: -330, opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.3)
      .to('.q-daniel', { y: 0, duration: 0.9, ease: 'power2.in' }, 0.5)
      .from('.q-eyes', { opacity: 0, duration: 0.8 }, 1.4)
      .from('.q-stone', { x: 320, rotation: 40, transformOrigin: '50% 100%', duration: 1, ease: 'power2.out' }, 1.6)
      .from('.q-king', { x: 160, opacity: 0, duration: 0.8, ease: 'power2.out' }, 1.8)
      .from('.q-seal', { scale: 3, opacity: 0, transformOrigin: '50% 50%', duration: 0.35, ease: 'power2.in' }, 2.7);
    shake(tl, 3.05, 12);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="q-sky" stops={[[0, '#070c26'], [0.5, '#1c2658'], [1, '#3f4f8a']]} />
      <Stars />
      <path d="M1250 150 a48 48 0 1 1-42-72 a36 36 0 1 0 42 72Z" fill="#fff0c9" />
      <Layer depth={4}>
        <Paper d="M-80 440 V360 H80 V320 H160 V270 H240 V320 H320 V360 H460 V330 H520 V360 H1080 V330 H1140 V360 H1300 V300 H1380 V250 H1460 V300 H1540 V360 H1700 V440Z" fill="#1d2550" />
      </Layer>
      <Den id="q" inside={['#140c1a', '#24182e']}>
        <g className="q-eyes" fill="#ffd34d">
          {EYES.map(([x, y], i) => <g key={x} className="sl-twinkle" style={{ animationDelay: `${-i * 0.9}s` }}><circle cx={x} cy={y} r="5" /><circle cx={x + 18} cy={y} r="5" /></g>)}
        </g>
        <At x={800} y={862} s={1.1}><g className="q-daniel"><g className="sl-breathe"><Daniel back={8} front={-14} /></g></g></At>
      </Den>
      <At x={800} y={GROUND}>
        <g className="q-stone"><Boulder /></g>
        <g className="q-seal"><circle cx="0" cy="-58" r="22" fill="#b23a3a" /><circle cx="0" cy="-58" r="13" fill="none" stroke="#7d222b" strokeWidth="3.5" /></g>
      </At>
      <At x={1010} y={GROUND} s={1.12} flip><g className="q-king"><Darius back={10} front={-58} /></g></At>
      {[[1120, 0], [1200, 3]].map(([x, i]) => <At key={x} x={x} y={GROUND} s={1} flip><g className="q-king"><Person {...MEN[i]} /></g></At>)}
    </Frame>
  );
};

/* 6 ----------------------------------------------------------------------- */
const LIONS = [
  { x: 590, y: 826, s: 1.2 },
  { x: 1010, y: 826, s: 1.2, flip: true },
  { x: 420, y: 876, s: 1.45 },
  { x: 1180, y: 876, s: 1.45, flip: true },
];

/** Inside the den. With `calm`, God's light has already come and the lions are lying down. */
export const LionsArt = ({ id = 'l', calm = false, picked = [], onPick }) => (
  <>
    <Sky id={`${id}-sky`} stops={[[0, '#0b0818'], [0.6, '#1c1434'], [1, '#2a1d3e']]} />
    <path d="M700 -60 V40 H900 V-60Z" fill="#8f8aa0" /><path d="M700 40 H900" stroke="#fff6d8" strokeWidth="3" opacity="0.5" />
    <g className={`${id}-light`} opacity={calm ? 1 : 0}>
      <Glow id={`${id}-glow`} x={800} y={600} r={620} color="#ffe2a0" opacity={0.6} />
      <Beam id={`${id}-beam`} x={800} y={900} top={110} bottom={360} />
    </g>
    <Layer depth={6}>
      <Paper d="M-120-60 H700 V40 C560 60 430 160 380 320 C340 460 300 620 280 960 H-120Z" fill="#231a3a" lift={0} />
      <Paper d="M1720-60 H900 V40 C1040 60 1170 160 1220 320 C1260 460 1300 620 1320 960 H1720Z" fill="#231a3a" lift={0} />
    </Layer>
    <Layer depth={12}>
      <Paper d="M-120 960 V820 C200 790 500 800 800 800 S1400 790 1720 820 V960Z" fill="#33284a" />
      {[[620, 836, 18], [980, 840, 14], [1300, 830, 20], [300, 836, 16]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.6} fill="#463a60" />)}
      <At x={800} y={844} s={1.36}><g className={`${id}-daniel`}><g className="sl-breathe"><Daniel back={10} front={-24} /></g></g></At>
    </Layer>
    <Layer depth={20}>
      {LIONS.map(({ x, y, s, flip }, i) => {
        const done = calm || picked.includes(i);
        const tap = onPick ? tapProps(`Lion ${i + 1}`, done, () => onPick(i)) : {};
        return (
          <At key={x} x={x} y={y} s={s} flip={flip}>
            <g className={`${id}-lion-${i} ${onPick ? 'sl-tap' : ''}`} {...tap}>
              <rect x="-90" y="-130" width="210" height="150" fill="transparent" />
              {onPick && !done && <ellipse className="sl-ring" style={{ animationDelay: `${i * 0.3}s` }} cx="10" cy="2" rx="78" ry="14" fill="none" stroke="#fff6d6" strokeWidth="4" />}
              <g className={`${id}-spark-${i}`} opacity="0"><Glow id={`${id}-spark-${i}`} x={20} y={-60} r={140} color="#fff6d8" opacity={0.9} /></g>
              <g className={`${id}-roar-${i}`} opacity={done ? 0 : 1}><g className="sl-breathe" style={{ animationDelay: `${-i * 0.8}s` }}><Lion roar mane={i % 2 === 0} /></g></g>
              <g className={`${id}-rest-${i}`} opacity={done ? 1 : 0}><LionRest mane={i % 2 === 0} /></g>
            </g>
          </At>
        );
      })}
    </Layer>
  </>
);

export const LionsCover = ({ id }) => <LionsArt id={id} calm />;

export const Lions = ({ label, onDone, onProgress }) => {
  const [picked, pick] = usePicks(onProgress);
  const [ref, run] = useScene((tl) => {
    tl.from('.l-daniel', { y: 60, opacity: 0, duration: 0.8, ease: 'power2.out' }, 0.2);
    LIONS.forEach(({ flip }, i) => tl.from(`.l-lion-${i}`, { x: flip ? 420 : -420, duration: 1.2, ease: 'power2.out' }, 0.4 + i * 0.12));
  });
  const hush = (i) => pick(i, (n) => {
    run((tl) => {
      tl.fromTo(`.l-spark-${i}`, { opacity: 0 }, { opacity: 1, duration: 0.3, yoyo: true, repeat: 1 }, 0)
        .to(`.l-roar-${i}`, { opacity: 0, duration: 0.4 }, 0.25)
        .fromTo(`.l-rest-${i}`, { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.5, ease: 'bounce.out' }, 0.25)
        .to('.l-light', { opacity: n / LIONS.length, duration: 0.8 }, 0.2);
      if (n === LIONS.length) tl.call(onDone, null, 1.3);
    });
  });
  return (
    <Frame ref={ref} label={label}>
      <LionsArt picked={picked} onPick={hush} />
    </Frame>
  );
};

/* 7 ----------------------------------------------------------------------- */
const HANDS = 640; // where Daniel's hands hold the rope
const BAR = 160;
const RISE = 866 - GROUND;
export const Morning = ({ label, phase, onDone }) => {
  const [ref, run] = useScene((tl) => {
    tl.from('.m-sun', { y: 220, duration: 2, ease: 'power2.out' }, 0)
      .from('.m-king', { x: 300, opacity: 0, duration: 1, ease: 'power2.out' }, 0.3)
      .from('.m-pull', { x: -300, opacity: 0, duration: 1, stagger: 0.1, ease: 'power2.out' }, 0.5)
      .from('.m-frame', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.7, ease: 'back.out(1.6)' }, 0.9)
      .from('.m-rope', { attr: { height: 0 }, duration: 0.8, ease: 'power2.out' }, 1.5);
  });
  useEffect(() => {
    if (phase !== 'acting') return;
    run((tl) => {
      tl.to('.m-pull', { x: -36, rotation: -8, svgOrigin: '0 0', duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0)
        .to('.m-daniel', { y: -RISE, duration: 2, ease: 'power1.inOut' }, 0)
        .to('.m-rope', { attr: { height: HANDS - RISE - BAR }, duration: 2, ease: 'power1.inOut' }, 0)
        .to('.m-joy', { opacity: 1, duration: 0.8 }, 1.8)
        .to('.m-king', { y: -30, duration: 0.25, yoyo: true, repeat: 3, ease: 'power2.out' }, 2)
        .call(onDone, null, 2.6);
    });
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Frame ref={ref} label={label}>
      <Sky id="m-sky" stops={[[0, '#4a62a8'], [0.3, '#c9a7b8'], [0.42, '#ffd58a']]} />
      <g className="m-sun"><Glow id="m-sun" x={1300} y={400} r={400} color="#fff0c9" opacity={0.95} /><circle cx="1300" cy="400" r="70" fill="#fffaf0" /></g>
      <At x={420} y={160} s={0.9}><Birds /></At>
      <At x={980} y={150} s={0.8}><g className="sl-drift"><Cloud fill="#f6e4e4" shade="#4a62a8" /></g></At>
      <Layer depth={4}>
        <Paper d="M-80 440 V360 H80 V320 H160 V270 H240 V320 H320 V360 H460 V330 H520 V360 H1080 V330 H1140 V360 H1300 V300 H1380 V250 H1460 V300 H1540 V360 H1700 V440Z" fill="#b98a8a" />
      </Layer>
      <g className="m-joy" opacity="0"><Glow id="m-joy" x={800} y={GROUND - 150} r={260} color="#fff6d8" opacity={0.8} /></g>
      <Den id="m" inside={['#2a2038', '#3a2c48']} glow={<Glow id="m-den" x={800} y={760} r={340} color="#ffe2a0" opacity={0.35} />}>
        <At x={560} y={866} s={1.05}><LionRest /></At>
        <At x={1040} y={866} s={1.05} flip><LionRest mane={false} /></At>
        <At x={800} y={866} s={1.1}><g className="m-daniel"><Daniel back={174} front={-174} /></g></At>
      </Den>
      <g className="m-frame">
        <path d={`M716 ${GROUND} L740 ${BAR - 10} M884 ${GROUND} L860 ${BAR - 10}`} stroke="#6d3b22" strokeWidth="14" strokeLinecap="round" />
        <path d={`M720 ${BAR} H880`} stroke="#8a4b2d" strokeWidth="16" strokeLinecap="round" />
      </g>
      <rect className="m-rope" x="796" y={BAR} width="8" height={HANDS - BAR} fill="#d6b884" />
      <path d={`M800 ${BAR} L660 ${GROUND - 120}`} stroke="#d6b884" strokeWidth="8" />
      {[[600, 1], [670, 2]].map(([x, i]) => (
        <At key={x} x={x} y={GROUND} s={1.02}><g className="m-pull"><Person {...MEN[i]} front={-110} back={-100} /></g></At>
      ))}
      <At x={1180} y={GROUND}><Boulder /></At>
      <At x={990} y={GROUND} s={1.12} flip><g className="m-king"><Darius back={-40} front={-70} /></g></At>
    </Frame>
  );
};

/* 8 ----------------------------------------------------------------------- */
const RUNNERS = [[440, 0, true], [530, 2, true], [1070, 1, false], [1160, 3, false]];
export const Decree = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.y-rays', { opacity: 0, duration: 1.8 }, 0.3)
      .from('.y-sun', { y: 300, duration: 2, ease: 'power3.out' }, 0)
      .from('.y-pair', { y: 120, opacity: 0, duration: 0.9, ease: 'back.out(1.5)' }, 0.5)
      .from('.y-runner-l', { x: 380, opacity: 0, duration: 1.3, stagger: 0.15, ease: 'power2.out' }, 1)
      .from('.y-runner-r', { x: -380, opacity: 0, duration: 1.3, stagger: 0.15, ease: 'power2.out' }, 1)
      .from('.y-man', { y: 140, opacity: 0, duration: 0.6, stagger: 0.05, ease: 'back.out(2)' }, 1.2);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="y-sky" stops={[[0, '#3f6fc4'], [0.35, '#f2a6a0'], [0.65, '#ffd58a'], [1, '#fff0c9']]} />
      <g className="y-sun">
        <g className="y-rays"><g className="sl-spin" fill="#fff6d8" opacity="0.32">
          {Array.from({ length: 16 }, (_, i) => <path key={i} d="M800 470 L752 -620 H848Z" transform={`rotate(${i * 22.5} 800 470)`} />)}
        </g></g>
        <Glow id="y-glow" x={800} y={470} r={430} color="#fffbe8" /><circle cx="800" cy="470" r="150" fill="#fffdf2" />
      </g>
      <At x={360} y={220}><Birds /></At><At x={1080} y={180} s={0.8}><Birds /></At>
      <Layer depth={5}>
        <Paper d="M-80 660 V580 H120 V520 H200 V460 H280 V520 H360 V580 H520 V540 H600 V580 H1000 V540 H1100 V580 H1240 V510 H1320 V440 H1400 V510 H1480 V580 H1700 V660Z" fill="#d79a8a" />
      </Layer>
      <Layer depth={12}>
        {[150, 330, 1270, 1450].map((x) => <At key={x} x={x} y={700} s={0.86}><Column /></At>)}
        <Paper d="M-120 960 V700 H1720 V960Z" fill={STONE[1]} />
        <Paper d="M560 700 V660 H1040 V700Z M600 660 V620 H1000 V660Z" fill={STONE[0]} lift={6} />
        <g className="y-pair">
          <At x={720} y={622} s={1.3}><g className="sl-breathe"><Daniel back={150} front={-160} /></g></At>
          <At x={890} y={622} s={1.3} flip><g className="sl-breathe"><Darius back={12} front={-150} frontItem={<g transform="rotate(150)"><Scroll /></g>} /></g></At>
        </g>
        {RUNNERS.map(([x, i, left]) => (
          <At key={x} x={x} y={708 + (i % 2) * 8} s={0.86} flip={left}>
            <g className={left ? 'y-runner-l' : 'y-runner-r'}><Person {...MEN[i]} back={40} front={-150} frontItem={<g transform="rotate(150)"><Scroll /></g>} /></g>
          </At>
        ))}
      </Layer>
      <Layer depth={22}>
        <Paper d="M-120 960 V880 C200 850 560 880 800 884 S1400 850 1720 880 V960Z" fill="#8a5a6a" />
        {[60, 170, 280, 390, 500, 610, 990, 1100, 1210, 1320, 1430, 1540].map((x, i) => (
          <At key={x} x={x} y={914 - (i % 3) * 8} s={0.9} flip={x > 800}>
            <g className="y-man"><g className="sl-cheer" style={{ animationDelay: `${-(i % 5) * 0.17}s` }}><Person {...MEN[i % 4]} back={150} front={-160} /></g></g>
          </At>
        ))}
      </Layer>
    </Frame>
  );
};
