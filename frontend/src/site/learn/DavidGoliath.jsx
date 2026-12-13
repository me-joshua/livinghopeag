import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  At, Birds, David, Glow, Goliath, H, Layer, Paper, Saul, Sheep, Sky, Soldier, Staff, Stars, Tent, W,
} from './art';

/* The seven scenes of 1 Samuel 17. The main action stays between x=440 and x=1160,
   because phones show only the middle of the picture. */

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Plays `build` on mount; `run` plays a follow-up once the visitor does something. */
const useScene = (build) => {
  const ref = useRef(null);
  const ctx = useRef(null);
  const intro = useRef(null);
  const play = (fn) => {
    const tl = gsap.timeline();
    fn(tl);
    if (reduced()) tl.progress(1);
    return tl;
  };
  useLayoutEffect(() => {
    ctx.current = gsap.context(() => { intro.current = play(build); }, ref);
    return () => ctx.current.revert();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const run = useCallback((fn) => {
    intro.current?.progress(1);
    ctx.current?.add(() => { play(fn); });
  }, []);
  return [ref, run];
};

const Frame = React.forwardRef(({ label, children }, ref) => (
  <svg ref={ref} className="sl-art" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role="group" aria-label={label}>
    <g className="sl-cam">{children}</g>
  </svg>
));

const shake = (tl, at, amount = 12) => tl.fromTo('.sl-cam', { y: amount }, { y: 0, duration: 0.7, ease: 'elastic.out(1.4, 0.2)' }, at);

/* 1 ----------------------------------------------------------------------- */
const LEFT_CAMP = [[470, 560, 0.8], [575, 590, 1], [330, 545, 0.9], [180, 560, 1.05]];
const RIGHT_CAMP = [[1130, 560, 0.8], [1020, 592, 1], [1275, 545, 0.9], [1430, 560, 1.05]];
export const Valley = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.v-left', { x: -700, duration: 1.4, ease: 'power3.out' }, 0)
      .from('.v-right', { x: 700, duration: 1.4, ease: 'power3.out' }, 0)
      .from('.v-tent', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.7, stagger: 0.07, ease: 'back.out(2)' }, 0.9)
      .from('.v-man', { y: 60, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'back.out(2)' }, 1.4);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="v-sky" stops={[[0, '#101a4a'], [0.42, '#5a3b7c'], [0.66, '#d9705a'], [0.8, '#f7b267']]} />
      <Stars opacity={0.6} />
      <Glow id="v-sun" x={800} y={585} r={420} color="#ffd890" opacity={0.95} />
      <circle cx="800" cy="560" r="62" fill="#fff0c9" />
      <Layer depth={5}><Paper d="M-80 620 L150 470 L330 560 L540 430 L760 600 L960 450 L1180 560 L1380 440 L1700 610 V960 H-80Z" fill="#6a3f72" /></Layer>
      <Layer depth={11}>
        <g className="v-left">
          <Paper d="M-120 960 V560 C120 500 420 520 600 590 C720 640 780 720 840 960Z" fill="#324a8f" />
          {LEFT_CAMP.map(([x, y, s], i) => <At key={x} x={x} y={y} s={s}><g className="v-tent"><Tent flag={i % 2 ? '#b9ccff' : null} /></g></At>)}
        </g>
        <g className="v-right">
          <Paper d="M1720 960 V560 C1480 500 1180 520 1000 590 C880 640 820 720 760 960Z" fill="#8f2f3d" />
          {RIGHT_CAMP.map(([x, y, s], i) => <At key={x} x={x} y={y} s={s}><g className="v-tent"><Tent color="#c8453c" dark="#7d222b" flag={i % 2 ? '#f7b267' : null} /></g></At>)}
        </g>
      </Layer>
      <Layer depth={20}>
        <g className="v-left">
          <Paper d="M-120 960 V700 C140 650 420 680 560 740 C660 790 700 850 720 960Z" fill="#1c2c63" />
          {[90, 180, 270, 360, 450, 535].map((x, i) => <At key={x} x={x} y={[694, 684, 684, 694, 712, 740][i]}><g className="v-man"><Soldier /></g></At>)}
        </g>
        <g className="v-right">
          <Paper d="M1720 960 V700 C1460 650 1180 680 1040 740 C940 790 900 850 880 960Z" fill="#5a1a28" />
          {[1510, 1420, 1330, 1240, 1150, 1065].map((x, i) => <At key={x} x={x} y={[694, 684, 684, 694, 712, 740][i]} flip><g className="v-man"><Soldier color="#c8453c" trim="#f7b267" /></g></At>)}
        </g>
      </Layer>
      <Layer depth={30}><Paper d="M-120 960 V880 C300 820 600 870 800 870 S1300 820 1720 880 V960Z" fill="#150f2c" /></Layer>
    </Frame>
  );
};

/* 2 ----------------------------------------------------------------------- */
export const Giant = ({ label }) => {
  const [ref] = useScene((tl) => {
    const day = { n: 1 };
    const text = ref.current.querySelector('.g-day');
    tl.from('.g-giant', { y: 620, duration: 1.5, ease: 'power3.out' }, 0.2);
    shake(tl, 1.5, 20);
    tl.from('.g-man', { x: -140, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'power2.out' }, 0.4)
      .from('.g-count', { opacity: 0, y: -30, duration: 0.5 }, 1.8)
      .to(day, { n: 40, duration: 2.6, ease: 'power1.inOut', onUpdate: () => { text.textContent = `Day ${Math.round(day.n)}`; } }, 2);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="g-sky" stops={[[0, '#14081f'], [0.45, '#571a35'], [0.75, '#b23a3a'], [1, '#e07a4a']]} />
      <Glow id="g-glow" x={930} y={430} r={520} color="#ff8a5a" opacity={0.65} />
      <Layer depth={5}><Paper d="M-80 680 L200 560 L420 640 L640 520 L860 660 L1100 530 L1340 640 L1700 540 V960 H-80Z" fill="#4b1730" /></Layer>
      <Layer depth={14}>
        <At x={935} y={830} s={1.34} flip><g className="g-giant"><g className="sl-breathe"><Goliath id="g-gol" /></g></g></At>
      </Layer>
      <Layer depth={22}>
        <Paper d="M-120 960 V800 C200 750 520 770 760 810 S1300 850 1720 780 V960Z" fill="#1d0c20" />
        {[110, 200, 290, 380, 470, 555, 640].map((x, i) => (
          <At key={x} x={x} y={[786, 778, 774, 774, 778, 786, 796][i]} s={0.95}>
            <g className="g-man"><g className="sl-tremble" style={{ animationDelay: `${-i * 0.13}s` }}><Soldier /></g></g>
          </At>
        ))}
      </Layer>
      <g className="g-count">
        <rect x="472" y="150" width="196" height="76" rx="38" fill="#0b0614" opacity="0.6" />
        <text className="g-day sl-text" x="570" y="201" textAnchor="middle">Day 40</text>
      </g>
    </Frame>
  );
};

/* 3 ----------------------------------------------------------------------- */
const FLOCK = [[1010, 735, 1.05], [1130, 790, 1.25], [905, 815, 1.2], [1290, 750, 1], [520, 800, 1.15], [330, 770, 1], [1440, 800, 1.2]];
export const Shepherd = ({ label }) => {
  const [ref, run] = useScene((tl) => {
    tl.from('.s-sun', { y: 260, duration: 2, ease: 'power2.out' }, 0)
      .from('.s-david', { x: -260, opacity: 0, duration: 1.2, ease: 'power2.out' }, 0.3)
      .from('.s-sheep', { scale: 0, transformOrigin: '50% 100%', duration: 0.6, stagger: 0.12, ease: 'back.out(2)' }, 0.6);
  });
  const hop = (e) => {
    const el = e.currentTarget;
    run((tl) => tl.to(el, { y: -60, duration: 0.22, ease: 'power2.out' }).to(el, { y: 0, duration: 0.5, ease: 'bounce.out' }));
  };
  return (
    <Frame ref={ref} label={label}>
      <Sky id="s-sky" stops={[[0, '#2b4a9b'], [0.4, '#7da2e0'], [0.7, '#ffdca3'], [1, '#ffc27a']]} />
      <g className="s-sun"><Glow id="s-glow" x={1060} y={330} r={380} color="#fff1c2" opacity={0.95} /><circle cx="1060" cy="330" r="60" fill="#fffaf0" /></g>
      <At x={560} y={210}><Birds /></At>
      <Layer depth={5}><Paper d="M-80 560 C160 430 380 520 600 470 S1000 400 1200 480 S1540 430 1700 500 V960 H-80Z" fill="#7f9a6a" /></Layer>
      <Layer depth={11}>
        <Paper d="M-80 660 C200 560 480 600 760 610 S1300 540 1700 640 V960 H-80Z" fill="#567a4c" />
        {[[700, 606], [752, 608], [1240, 586], [160, 592]].map(([x, y], i) => (
          <At key={x} x={x} y={y} s={[0.9, 0.7, 1, 1.1][i]}><path d="M0 0V-44" stroke="#4b2b1a" strokeWidth="10" /><path d="M-40-40 C-52-84-18-104 0-104 C24-108 54-80 40-42 C18-32-20-32-40-40Z" fill="#3c5c3a" /></At>
        ))}
      </Layer>
      <Layer depth={20}>
        <Paper d="M-80 760 C260 660 560 700 840 710 S1400 680 1700 740 V960 H-80Z" fill="#33573a" />
        <At x={700} y={806} s={1.6}><g className="s-david"><g className="sl-breathe"><David back={16} front={-62} frontItem={<g transform="rotate(62)"><Staff /></g>} /></g></g></At>
        {FLOCK.map(([x, y, s], i) => (
          <At key={x} x={x} y={y} s={s} flip={i % 3 === 0}>
            <g className="s-sheep sl-tap" onClick={hop}><g className="sl-graze" style={{ animationDelay: `${-i * 0.8}s` }}><Sheep /></g></g>
          </At>
        ))}
      </Layer>
      <Layer depth={32}><Paper d="M-120 960 V890 C300 840 560 880 820 880 S1360 840 1720 880 V960Z" fill="#17301f" /></Layer>
    </Frame>
  );
};

/* 4 ----------------------------------------------------------------------- */
export const Armour = ({ label, phase, onDone }) => {
  const [ref, run] = useScene((tl) => {
    tl.from('.a-saul', { x: -220, opacity: 0, duration: 1, ease: 'power2.out' }, 0.2)
      .from('.a-david', { x: 220, opacity: 0, duration: 1, ease: 'power2.out' }, 0.4)
      .from('.david-armour', { y: -420, opacity: 0, duration: 0.6, ease: 'bounce.out' }, 1.3)
      .from('.david-helmet', { y: -420, opacity: 0, duration: 0.7, ease: 'bounce.out' }, 1.8)
      .to('.a-david', { rotation: 6, svgOrigin: '0 0', duration: 0.35, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 2.4);
  });
  useEffect(() => {
    if (phase !== 'acting') return;
    run((tl) => {
      tl.to('.david-helmet', { x: -112, y: 182, rotation: -24, transformOrigin: '50% 50%', duration: 0.8, ease: 'bounce.out' }, 0)
        .to('.david-armour', { x: -92, y: 72, rotation: -82, transformOrigin: '50% 50%', duration: 0.8, ease: 'bounce.out' }, 0.35)
        .to('.a-david', { y: -34, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out' }, 1.1)
        .to('.a-glow', { opacity: 1, duration: 0.8 }, 1)
        .call(onDone, null, 1.5);
    });
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Frame ref={ref} label={label}>
      <Sky id="a-sky" stops={[[0, '#2a1226'], [0.6, '#7a3a2c'], [1, '#a8552f']]} />
      <Layer depth={4}>
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M800 -120 L${-420 + i * 270} 760 H${-285 + i * 270}Z`} fill={i % 2 ? '#b3623a' : '#8d4730'} opacity="0.55" />
        ))}
        <path d="M800 260 L960 760 H640Z" fill="#131c48" /><circle cx="800" cy="470" r="5" fill="#fff" /><circle cx="765" cy="590" r="4" fill="#fff" /><circle cx="838" cy="560" r="4" fill="#fff" />
      </Layer>
      <Layer depth={12}>
        <path d="M800-60V190" stroke="#3a1a14" strokeWidth="6" />
        <Glow id="a-lamp" className="sl-flicker" x={800} y={225} r={430} color="#ffcf7a" opacity={0.85} />
        <path d="M766 206 H834 L818 244 H782Z" fill="#3a1a14" /><path className="sl-flame" d="M800 208 C782 190 796 176 800 160 C806 178 818 190 800 208Z" fill="#fff0b8" />
      </Layer>
      <Layer depth={18}>
        <Paper d="M-120 960 V760 C300 740 1300 740 1720 760 V960Z" fill="#4b1f1c" />
        <path d="M430 800 H1170 L1240 880 H360Z" fill="#8d2c32" /><path d="M462 812 H1138 L1184 868 H416Z" fill="none" stroke="#f0c25c" strokeWidth="5" strokeDasharray="18 12" />
        <At x={610} y={822} s={1.55}><g className="a-saul"><g className="sl-breathe"><Saul /></g></g></At>
        <Glow id="a-glow" className="a-glow" x={950} y={660} r={300} color="#fff1c2" opacity={0.6} />
        <At x={940} y={822} s={1.62} flip><g className="a-david"><David armour back={20} front={-24} /></g></At>
      </Layer>
      <Layer depth={34}>
        <Paper d="M-120-60 H230 C170 260 60 520 60 960 H-120Z" fill="#2a1018" lift={0} /><Paper d="M1720-60 H1370 C1430 260 1540 520 1540 960 H1720Z" fill="#2a1018" lift={0} />
      </Layer>
    </Frame>
  );
};

/* 5 ----------------------------------------------------------------------- */
const STONES = [
  [520, 620, 44, 30, -8, '#d9dfea'], [690, 735, 50, 34, 6, '#c3b8a8'], [815, 600, 42, 30, 10, '#e8d9c0'],
  [905, 770, 48, 32, -6, '#b9c6d8'], [1010, 650, 45, 31, 4, '#d8c4b6'],
];
const BAG = [1090, 446];
export const Stones = ({ label, onDone, onProgress }) => {
  const [picked, setPicked] = useState([]);
  const pickedRef = useRef([]);
  const [ref, run] = useScene((tl) => {
    tl.from('.b-david', { x: -240, opacity: 0, duration: 1, ease: 'power2.out' }, 0.1)
      .from('.b-bag', { scale: 0, transformOrigin: '50% 50%', duration: 0.7, ease: 'back.out(2)' }, 0.7)
      .from('.b-stone', { scale: 0, transformOrigin: '50% 50%', duration: 0.6, stagger: 0.1, ease: 'back.out(2.4)' }, 0.8);
  });
  const pick = (i) => {
    if (pickedRef.current.includes(i)) return;
    pickedRef.current = [...pickedRef.current, i];
    const n = pickedRef.current.length;
    setPicked(pickedRef.current);
    onProgress(n);
    const [x, y] = STONES[i];
    run((tl) => {
      const el = `.b-stone-${i}`;
      tl.to(el, { x: BAG[0] - x, duration: 0.7, ease: 'power1.in' }, 0)
        .to(el, { y: Math.min(330, y - 250) - y, duration: 0.35, ease: 'power2.out' }, 0)
        .to(el, { y: BAG[1] - y, duration: 0.35, ease: 'power2.in' }, 0.35)
        .to(el, { scale: 0.3, opacity: 0, transformOrigin: '50% 50%', duration: 0.15 }, 0.6)
        .fromTo('.b-bag', { scale: 1.14, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'elastic.out(1.2, 0.4)' }, 0.7);
      if (n === STONES.length) tl.call(onDone, null, 1);
    });
  };
  return (
    <Frame ref={ref} label={label}>
      <Sky id="b-sky" stops={[[0, '#35599f'], [0.35, '#9fc0e6'], [0.5, '#ffe3b5']]} />
      <Layer depth={5}><Paper d="M-80 400 C160 250 420 330 660 300 S1160 230 1700 360 V960 H-80Z" fill="#8a9c78" /></Layer>
      <Layer depth={10}>
        <Paper d="M-80 480 C260 400 560 440 840 430 S1380 400 1700 470 V960 H-80Z" fill="#55754f" />
        <At x={590} y={520} s={1.35}><g className="b-david"><g className="sl-breathe"><David back={10} front={-40} /></g></g></At>
      </Layer>
      <Paper d="M-80 560 C240 500 520 530 820 516 S1400 500 1700 550 V960 H-80Z" fill="#2f74b4" />
      <path d="M-80 640 C280 590 560 640 840 620 S1400 600 1700 650 V960 H-80Z" fill="#2560a0" />
      <path d="M-80 760 C280 710 560 770 840 740 S1400 720 1700 780 V960 H-80Z" fill="#1c4c88" />
      <g className="sl-flow" fill="none" stroke="#d6ecff" strokeWidth="5" strokeLinecap="round" opacity="0.55">
        <path d="M-80 600 C240 560 520 590 820 575 S1400 560 1700 605" /><path d="M-80 690 C280 650 560 695 840 675 S1400 660 1700 705" /><path d="M-80 820 C280 780 560 830 840 805 S1400 780 1700 840" />
      </g>
      {STONES.map(([x, y, rx, ry, rot, fill], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <g
            className={`b-stone b-stone-${i} sl-tap`}
            role="button"
            aria-label={`Smooth stone ${i + 1}`}
            aria-disabled={picked.includes(i)}
            tabIndex={picked.includes(i) ? -1 : 0}
            onClick={() => pick(i)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); } }}
          >
            <circle r="74" fill="transparent" />
            {!picked.includes(i) && <ellipse className="sl-ring" style={{ animationDelay: `${i * 0.3}s` }} rx={rx + 10} ry={ry + 10} fill="none" stroke="#fff6d6" strokeWidth="5" />}
            <g transform={`rotate(${rot})`}><ellipse cy="9" rx={rx} ry={ry} fill="#0d2c55" opacity="0.5" /><ellipse rx={rx} ry={ry} fill={fill} /><ellipse cx={-rx * 0.28} cy={-ry * 0.34} rx={rx * 0.42} ry={ry * 0.26} fill="#fff" opacity="0.55" /></g>
          </g>
        </g>
      ))}
      <At x={BAG[0]} y={BAG[1]}>
        <g className="b-bag">
          <path d="M-50-52 C-56-130 56-130 50-52" fill="none" stroke="#6d3b22" strokeWidth="11" />
          <path d="M-72-58 H72 C88 20 66 66 46 72 H-46 C-66 66-88 20-72-58Z" fill="#7d4627" /><path d="M-74-60 H74 L58-8 Q0 22-58-8Z" fill="#a0602f" />
          <text className="sl-text" y="52" textAnchor="middle" style={{ fontSize: 40 }}>{picked.length}/5</text>
        </g>
      </At>
      <Layer depth={30}>
        {[-20, 60, 130, 1450, 1520, 1600, 470, 1150].map((x, i) => <path key={x} className="sl-sway" style={{ animationDelay: `${-i * 0.7}s` }} d={`M${x} 960 C${x - 8} 880 ${x - 20} 840 ${x - 34} ${800 - (i % 3) * 22} C${x + 6} 830 ${x + 18} 890 ${x + 22} 960Z`} fill="#16351f" />)}
      </Layer>
    </Frame>
  );
};

/* 6 ----------------------------------------------------------------------- */
const DAVID_AT = [486, 770];
const HAND = [DAVID_AT[0] + 24, DAVID_AT[1] - 236];
const FOREHEAD = [1030, 322];

/** The moment before the throw. Also used, frozen, as the story's cover. */
export const FaceOffArt = ({ id = 'f' }) => (
  <>
    <Sky id={`${id}-sky`} stops={[[0, '#0a1238'], [0.4, '#2c2f78'], [0.68, '#a4506e'], [0.85, '#f09a5c']]} />
    <Glow id={`${id}-light`} x={540} y={560} r={430} color="#ffe2a0" opacity={0.75} />
    <Layer depth={4}><Paper d="M-80 660 L160 520 L360 620 L560 500 L800 640 L1040 490 L1260 610 L1460 510 L1700 620 V960 H-80Z" fill="#3d2a66" /></Layer>
    <Layer depth={9}>
      <Paper d="M-120 960 V640 C100 610 280 640 400 780 V960Z" fill="#26397c" />
      <Paper d="M1720 960 V640 C1500 610 1320 640 1200 780 V960Z" fill="#6d2236" />
      {[40, 120, 200, 280].map((x, i) => <At key={x} x={x} y={[640, 640, 650, 674][i]} s={0.7}><Soldier /></At>)}
      {[1560, 1480, 1400, 1320].map((x, i) => <At key={x} x={x} y={[640, 640, 650, 674][i]} s={0.7} flip><Soldier color="#c8453c" trim="#f7b267" /></At>)}
    </Layer>
    <Paper d="M-120 960 V770 C300 740 1300 740 1720 770 V960Z" fill="#1b1440" />
    <At x={1080} y={782} flip><g className="f-giant"><g className="sl-breathe"><Goliath id={`${id}-gol`} /></g></g></At>
    <At x={DAVID_AT[0]} y={DAVID_AT[1]} s={1.16}>
      <g className="f-david"><David back={-18} front={-172} /></g>
    </At>
  </>
);

export const FaceOff = ({ label, phase, onDone }) => {
  const [ref, run] = useScene((tl) => {
    tl.from('.f-giant', { x: -520, duration: 1.6, ease: 'steps(5)' }, 0.1)
      .from('.f-david', { x: -260, duration: 0.9, ease: 'power2.out' }, 0.9)
      .from('.f-sling', { opacity: 0, duration: 0.3 }, 1.7);
  });
  useEffect(() => {
    if (phase !== 'acting') return;
    run((tl) => {
      tl.to('.f-spin', { rotation: 1800, svgOrigin: '0 0', duration: 1.7, ease: 'power2.in' }, 0)
        .set('.f-sling-stone', { opacity: 0 }, 1.7)
        .set('.f-stone', { opacity: 1 }, 1.7)
        .fromTo('.f-stone', { x: HAND[0] + 40, y: HAND[1] - 60 }, { x: FOREHEAD[0], y: FOREHEAD[1], duration: 0.42, ease: 'none' }, 1.7)
        .set('.f-stone', { opacity: 0 }, 2.12)
        .fromTo('.f-flash', { scale: 0, opacity: 1, svgOrigin: '0 0' }, { scale: 1.5, opacity: 0, duration: 0.6, ease: 'power2.out' }, 2.1)
        .to('.f-giant', { rotation: -7, svgOrigin: '0 0', duration: 0.4, ease: 'power2.out' }, 2.12)
        .to('.f-giant', { rotation: 90, svgOrigin: '0 0', y: -84, duration: 0.95, ease: 'power3.in' }, 2.6);
      shake(tl, 3.55, 30);
      tl.fromTo('.f-dust circle', { scale: 0, opacity: 0.75, transformOrigin: '50% 50%' }, { scale: 1.7, opacity: 0, y: -50, duration: 1.3, stagger: 0.03, ease: 'power2.out' }, 3.5)
        .to('.f-sling', { opacity: 0, duration: 0.4 }, 3.6)
        .call(onDone, null, 4);
    });
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Frame ref={ref} label={label}>
      <FaceOffArt />
      <At x={HAND[0]} y={HAND[1]}>
        <g className="f-sling"><g className="f-spin">
          <path d="M0 0 Q10-34-5-78 M0 0 Q-12-36 5-78" fill="none" stroke="#e9d4a8" strokeWidth="4" />
          <path d="M-14-80 Q0-62 14-80 Q0-92-14-80Z" fill="#7d4627" /><circle className="f-sling-stone" cy="-82" r="10" fill="#e6ebf5" />
        </g></g>
      </At>
      <g className="f-stone" opacity="0"><path d="M0 0 L-90 22" stroke="#fff" strokeWidth="8" opacity="0.5" strokeLinecap="round" /><circle r="12" fill="#fff" /></g>
      <At x={FOREHEAD[0]} y={FOREHEAD[1]}>
        <path className="f-flash" opacity="0" d="M0-90 L18-26 L78-52 L34 0 L90 30 L24 26 L0 90 L-22 28 L-88 34 L-34 0 L-74-54 L-18-26Z" fill="#fff3c4" />
      </At>
      <g className="f-dust" fill="#c9a6b4">{[600, 680, 760, 840, 920, 1000, 1080].map((x, i) => <circle key={x} cx={x} cy={780 - (i % 2) * 16} r={46 + (i % 3) * 14} opacity="0" />)}</g>
      <Layer depth={26}><Paper d="M-120 960 V870 C300 830 620 870 840 866 S1360 830 1720 870 V960Z" fill="#0b0822" /></Layer>
    </Frame>
  );
};

/* 7 ----------------------------------------------------------------------- */
export const Victory = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.w-sun', { y: 420, duration: 2.2, ease: 'power3.out' }, 0)
      .from('.w-rays', { opacity: 0, duration: 1.8 }, 0.8)
      .from('.w-david', { y: 220, opacity: 0, duration: 1.1, ease: 'back.out(1.5)' }, 0.6)
      .from('.w-man', { y: 140, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'back.out(2)' }, 1.1);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="w-sky" stops={[[0, '#3f6fc4'], [0.35, '#f2a6a0'], [0.65, '#ffd58a'], [1, '#fff0c9']]} />
      <g className="w-sun">
        <g className="w-rays"><g className="sl-spin" fill="#fff6d8" opacity="0.32">
          {Array.from({ length: 16 }, (_, i) => <path key={i} d="M800 470 L752 -620 H848Z" transform={`rotate(${i * 22.5} 800 470)`} />)}
        </g></g>
        <Glow id="w-glow" x={800} y={470} r={430} color="#fffbe8" /><circle cx="800" cy="470" r="165" fill="#fffdf2" />
      </g>
      <At x={470} y={250}><Birds /></At><At x={1030} y={200} s={0.8}><Birds /></At>
      <Layer depth={5}><Paper d="M-80 700 C200 560 420 640 640 610 S1100 560 1300 620 S1580 600 1700 660 V960 H-80Z" fill="#c9788a" /></Layer>
      <Layer depth={12}>
        <Paper d="M-120 960 V800 C300 780 560 680 800 680 S1300 780 1720 800 V960Z" fill="#6b3f78" />
        <At x={800} y={690} s={1.55}><g className="w-david"><David back={150} front={-158} frontItem={<g transform="rotate(158)"><Staff /></g>} /></g></At>
      </Layer>
      <Layer depth={22}>
        <Paper d="M-120 960 V850 C200 800 560 850 800 856 S1400 800 1720 850 V960Z" fill="#27397c" />
        {[60, 160, 260, 360, 460, 555, 650, 950, 1045, 1140, 1240, 1340, 1440, 1540].map((x, i) => (
          <At key={x} x={x} y={868 - (i % 3) * 8} s={1.12} flip={x > 800}><g className="w-man"><g className="sl-cheer" style={{ animationDelay: `${-(i % 5) * 0.17}s` }}><Soldier /></g></g></At>
        ))}
      </Layer>
    </Frame>
  );
};
