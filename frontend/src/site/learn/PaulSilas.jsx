import React, { useEffect } from 'react';
import {
  At, Beam, Birds, Cloud, Glow, Jailer, Lamp, Layer, Paper, Paul, Person, Silas, Sky, Stars,
} from './art';
import { Frame, shake, tapProps, usePicks, useScene } from './stage';

/* The seven scenes of Acts 16. The main action stays between x=440 and x=1160,
   because phones show only the middle of the picture. Jesus is named, never drawn;
   God's presence is shown only as light. */

/** Lydia, a seller of purple (16:14), and the women at the place of prayer. */
const WOMEN = [
  { robe: '#6b2f8a', dark: '#4d1f66', scarf: '#e9d4a8' },
  { robe: '#c77a6a', dark: '#9c584b', scarf: '#f4efe4' },
  { robe: '#5f8a6a', dark: '#456a50', scarf: '#f2c9b0' },
];
/** The girl's owners and the crowd. */
const CROWD = [
  { robe: '#6b5a8c', dark: '#4d3f68', beard: true },
  { robe: '#a0662f', dark: '#7a4a1f', beard: true },
  { robe: '#2f7a6a', dark: '#215a4e' },
  { robe: '#5a6a8a', dark: '#414e68', beard: true },
];
/** The jailer's household. */
const FAMILY = {
  wife: { robe: '#2f7a8a', dark: '#215a68', scarf: '#f4efe4' },
  son: { robe: '#d9a24a', dark: '#b07d2e' },
  girl: { robe: '#c77a9a', dark: '#9c5878', scarf: '#ffe2a0' },
};

/** Quick side-to-side shaking, for the earthquake. */
const quake = (tl, at, amount = 16, times = 13) => tl
  .fromTo('.sl-cam', { x: -amount }, { x: amount, duration: 0.05, repeat: times, yoyo: true, ease: 'sine.inOut', immediateRender: false }, at)
  .to('.sl-cam', { x: 0, duration: 0.1 });

/* 1 ----------------------------------------------------------------------- */
const Temple = () => (
  <g>
    <path d="M-80 0 V-12 H80 V0Z M-70-12 V-20 H70 V-12Z" fill="#c08a5c" />
    {[-56, -28, 0, 28, 56].map((x) => <path key={x} d={`M${x - 7}-20 V-96 H${x + 7} V-20Z`} fill="#ecd2a8" />)}
    <path d="M-76-96 H76 V-108 H-76Z" fill="#d9b382" /><path d="M-80-108 L0-146 L80-108Z" fill="#ecd2a8" /><path d="M-56-112 L0-138 L56-112Z" fill="#c08a5c" />
  </g>
);
export const River = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.r-hill', { y: 260, duration: 1.1, ease: 'power3.out' }, 0)
      .from('.r-town', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.7, stagger: 0.06, ease: 'back.out(1.6)' }, 0.4)
      .from('.r-water', { opacity: 0, duration: 0.8 }, 0.6)
      .from('.r-friends', { x: -320, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'power2.out' }, 1)
      .from('.r-woman', { y: 60, opacity: 0, duration: 0.5, stagger: 0.08, ease: 'back.out(2)' }, 1.2)
      .from('.r-heart', { opacity: 0, duration: 1 }, 2.1);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="r-sky" stops={[[0, '#5f86c4'], [0.5, '#e9b27a'], [0.8, '#ffd58a']]} />
      <Glow id="r-sun" x={1180} y={330} r={420} color="#fff0c9" opacity={0.8} />
      <At x={420} y={170} s={0.9}><Birds /></At>
      <At x={760} y={140} s={0.7}><g className="sl-drift"><Cloud fill="#fbe6cf" shade="#5f86c4" /></g></At>
      <Layer depth={4}><g className="r-hill"><Paper d="M-80 600 C180 470 420 520 640 450 S1100 420 1320 480 S1600 500 1700 540 V960 H-80Z" fill="#c7a06e" /></g></Layer>
      <Layer depth={7}>
        {[[300, 520, 90, 70], [380, 506, 70, 96], [460, 514, 90, 60], [940, 470, 80, 80], [1020, 480, 90, 56], [1100, 490, 70, 74], [1360, 520, 100, 64]].map(([x, y, w, h]) => (
          <At key={x} x={x} y={y}><g className="r-town"><path d={`M${-w / 2} 0 V${-h} H${w / 2} V0Z`} fill="#e3bf8c" /><path d={`M${w * 0.15} 0 V${-h} H${w / 2} V0Z`} fill="#c99c68" /><path d={`M${-w / 2 - 6} ${-h} h${w + 12} v-10 h${-w - 12}Z`} fill="#a8723f" /></g></At>
        ))}
        <At x={720} y={470} s={1.1}><g className="r-town"><Temple /></g></At>
        <g className="r-hill"><Paper d="M-120 960 V560 C240 530 560 552 800 548 S1360 530 1720 560 V960Z" fill="#8aa06a" /></g>
      </Layer>
      <Layer depth={11}>
        <g className="r-water">
          <Paper d="M-120 960 V600 C300 588 560 598 800 596 S1360 586 1720 600 V960Z" fill="#2f74b4" lift={4} />
          <g className="sl-flow" stroke="#b9dcf7" strokeWidth="4" fill="none" opacity="0.55"><path d="M-120 626 H1720" /><path d="M-120 656 H1720" /><path d="M-120 684 H1720" /></g>
        </g>
      </Layer>
      <Layer depth={16}>
        <Paper d="M-120 960 V706 C260 690 560 712 800 708 S1360 688 1720 706 V960Z" fill="#7f9a6a" />
        <g stroke="#567a4c" strokeWidth="6" strokeLinecap="round">
          {[200, 222, 244, 1300, 1324, 1350, 1376].map((x, i) => <path key={x} d={`M${x} 716 q${i % 2 ? 8 : -8}-40 ${i % 2 ? 4 : -2}-74`} fill="none" />)}
        </g>
        <At x={260} y={830} s={1.1}>
          <path d="M-12 0 V-180 H12 V0Z" fill="#6d3b22" />
          <Paper d="M-120-170 C-150-250-60-330 0-310 C70-350 160-270 120-180 C140-120 60-100 0-130 C-60-100-150-120-120-170Z" fill="#567a4c" />
        </At>
        <g className="r-heart"><Glow id="r-heart" x={920} y={640} r={200} color="#fff0c9" opacity={0.85} /></g>
        <At x={520} y={800} s={1.24}><g className="r-friends"><g className="sl-breathe"><Silas back={12} front={-24} /></g></g></At>
        <At x={650} y={812} s={1.3}><g className="r-friends"><g className="sl-breathe"><Paul back={10} front={-64} /></g></g></At>
        {[[920, 812, 1.24], [1040, 802, 1.16], [1140, 796, 1.1]].map(([x, y, s], i) => (
          <At key={x} x={x} y={y} s={s} flip><g className="r-woman"><g className="sl-breathe" style={{ animationDelay: `${-i * 0.7}s` }}><Person {...WOMEN[i]} front={i ? -18 : -40} /></g></g></At>
        ))}
      </Layer>
      <Layer depth={30}><Paper d="M-120 960 V902 C300 884 560 898 820 898 S1360 884 1720 902 V960Z" fill="#4f6a3e" /></Layer>
    </Frame>
  );
};

/* 2 ----------------------------------------------------------------------- */
const Key = () => (
  <g fill="#e0b35c"><circle cx="0" cy="-28" r="11" fill="none" stroke="#e0b35c" strokeWidth="6" /><path d="M-3-18 H3 V30 H-3Z M3 22 H15 V29 H3Z M3 10 H12 V16 H3Z" /></g>
);
const STONE = ['#6a5468', '#56435a', '#433247'];
export const Locked = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.k-prison', { y: 300, duration: 1, ease: 'power3.out' }, 0)
      .from('.k-crowd', { x: -320, opacity: 0, duration: 1, stagger: 0.1, ease: 'power2.out' }, 0.4)
      .from('.k-jailer', { x: 260, opacity: 0, duration: 0.9, ease: 'power2.out' }, 0.6)
      .from('.k-pair', { opacity: 0, duration: 0.6 }, 0.8)
      .fromTo('.k-door', { scaleX: 0.04, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.6, ease: 'power2.in' }, 1.9);
    shake(tl, 2.5, 14);
    tl.from('.k-bar', { x: 170, opacity: 0, duration: 0.4, ease: 'power2.out' }, 2.8);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="k-sky" stops={[[0, '#24101f'], [0.55, '#5a1f2e'], [0.85, '#b23a3a'], [1, '#d9705a']]} />
      <Glow id="k-sun" x={260} y={640} r={420} color="#f7b267" opacity={0.55} />
      <Layer depth={5}><Paper d="M-80 700 V600 H90 V540 H170 V500 H250 V540 H330 V600 H1260 V530 H1340 V470 H1420 V530 H1500 V600 H1700 V700Z" fill="#4a1c2a" /></Layer>
      <Layer depth={12}>
        <g className="k-prison">
          <Paper d="M600 790 V360 H1000 V790Z" fill={STONE[0]} />
          <path d={Array.from({ length: 6 }, (_, r) => `M600 ${400 + r * 66} H1000`).join(' ')} stroke={STONE[2]} strokeWidth="4" opacity="0.7" />
          <path d="M840 360 H1000 V790 H860Z" fill={STONE[1]} opacity="0.6" />
          <path d={Array.from({ length: 6 }, (_, i) => `M${604 + i * 70} 360 v-34 h42 v34`).join(' ')} fill={STONE[0]} />
          {[668, 932].map((x) => <g key={x}><rect x={x - 26} y="430" width="52" height="64" rx="6" fill="#140810" /><path d={`M${x - 10} 430 v64 M${x + 10} 430 v64`} stroke="#8a8fa3" strokeWidth="5" /></g>)}
          <path d="M716 790 V580 Q800 520 884 580 V790Z" fill="#43303f" />
          <path d="M730 790 V588 Q800 536 870 588 V790Z" fill="#0d0610" />
        </g>
        <g className="k-pair">
          <At x={772} y={790} s={0.88} flip><Silas back={10} front={-14} mouth="line" /></At>
          <At x={828} y={796} s={0.9} flip><Paul back={10} front={-14} mouth="line" /></At>
        </g>
        <g className="k-door">
          <path d="M730 790 V588 Q800 536 870 588 V790Z" fill="#5a3a2a" />
          <path d="M754 790 V570 M778 790 V556 M802 790 V552 M826 790 V556 M850 790 V572" stroke="#3d2418" strokeWidth="4" />
          <path d="M730 640 H870 V656 H730Z M730 730 H870 V746 H730Z" fill="#2e2a36" />
        </g>
        <path className="k-bar" d="M714 694 H886 V710 H714Z" fill="#8a8fa3" />
      </Layer>
      <Layer depth={18}>
        <Paper d="M-120 960 V790 H1720 V960Z" fill="#2a0f1c" />
        {[[400, 0, -40], [490, 1, -110], [575, 3, -30]].map(([x, i, front]) => (
          <At key={x} x={x} y={812 + (i % 2) * 8} s={1.2}>
            <g className="k-crowd"><g className="sl-quarrel" style={{ animationDelay: `${-i * 0.4}s` }}><Person {...CROWD[i]} angry front={front} /></g></g>
          </At>
        ))}
        <At x={1010} y={816} s={1.26} flip><g className="k-jailer"><g className="sl-breathe"><Jailer back={10} front={-80} mouth="line" frontItem={<g transform="rotate(80)"><Key /></g>} /></g></g></At>
      </Layer>
      <Layer depth={30}><Paper d="M-120 960 V902 C300 884 560 898 820 898 S1360 884 1720 902 V960Z" fill="#150812" /></Layer>
    </Frame>
  );
};

/* 3, 4 and 5: the inner prison ------------------------------------------- */
const FLOOR = 770;
const BLOCKS = Array.from({ length: 12 }, (_, r) => {
  const y = r * 70;
  const joints = Array.from({ length: 13 }, (__, k) => `M${-120 + (r % 2) * 80 + k * 160} ${y} v70`).join(' ');
  return `M-120 ${y} H1720 ${joints}`;
}).join(' ');
const DOOR = 'M726 770 V500 Q800 456 874 500 V770Z';

/** The cell: stone walls, a barred window with moonlight, and the cell door in the middle.
    `open` draws the door already swung open; `doorClass` lets a scene swing it. */
const Cell = ({ id, open = false, doorClass, children }) => (
  <>
    <Sky id={`${id}-wall`} stops={[[0, '#10153a'], [0.7, '#1c2352'], [1, '#262e62']]} />
    <path d={BLOCKS} stroke="#0b0f2c" strokeWidth="5" fill="none" opacity="0.75" />
    <g>
      <rect x="500" y="180" width="120" height="96" rx="10" fill="#0a1238" />
      <circle cx="590" cy="210" r="16" fill="#fff0c9" />
      <circle cx="530" cy="200" r="2" fill="#fff" /><circle cx="556" cy="250" r="1.6" fill="#fff" />
      <path d="M530 180 v96 M560 180 v96 M590 180 v96" stroke="#3a3f5c" strokeWidth="8" />
      <path d="M500 180 h120 v96 h-120Z" fill="none" stroke="#0b0f2c" strokeWidth="10" />
      <path d="M502 276 H618 L790 770 H566Z" fill="#cfe0ff" opacity="0.07" />
    </g>
    <path d="M708 770 V494 Q800 432 892 494 V770Z" fill="#0b0f2c" />
    <path d={DOOR} fill="#1d1018" />
    <Glow id={`${id}-torch`} x={800} y={600} r={130} color="#f7b267" opacity={open ? 0.7 : 0} />
    <g transform={open ? 'translate(726 0) scale(0.16 1) translate(-726 0)' : undefined}>
      <g className={doorClass}>
        <path d={DOOR} fill="#4a3226" />
        <path d="M751 770 V478 M776 770 V466 M800 770 V462 M824 770 V466 M849 770 V478" stroke="#2e1d16" strokeWidth="4" />
        <path d="M726 560 H874 V576 H726Z M726 690 H874 V706 H726Z" fill="#3a3f5c" />
        <rect x="770" y="506" width="60" height="40" rx="4" fill="#0b0f2c" /><path d="M790 506 v40 M810 506 v40" stroke="#3a3f5c" strokeWidth="5" />
      </g>
    </g>
    <Paper d="M-120 960 V770 H1720 V960Z" fill="#141a40" lift={0} />
    <path d="M-120 772 H1720" stroke="#2c3468" strokeWidth="4" />
    {children}
  </>
);

/** The two other prisoners, chained by the wrist to rings in the wall. */
const PRISONERS = [
  { x: 500, look: { robe: '#6b6458', dark: '#4e4840', beard: true } },
  { x: 1100, look: { robe: '#7a5a4a', dark: '#5a4034' }, flip: true },
];
const Lock = ({ ring }) => (
  <g>
    <path d="M-8-10 V-18 A8 8 0 0 1 8-18 V-10" stroke="#9aa0b8" strokeWidth="4" fill="none" />
    <rect x="-11" y="-11" width="22" height="18" rx="3" fill="#d0a04d" /><circle cx="0" cy="-3" r="2.6" fill="#5b3522" />
    {ring && <circle className="sl-ring" r="30" fill="none" stroke="#fff6d6" strokeWidth="4" />}
  </g>
);
const Prisoner = ({ id, i, free = false, lock }) => {
  const { x, look, flip } = PRISONERS[i];
  return (
    <At x={x} y={FLOOR + 20} s={1.05} flip={flip}>
      <circle cx="-74" cy="-120" r="9" fill="none" stroke="#6d7688" strokeWidth="5" />
      <g className={`${id}-hop-${i}`}><g className="sl-breathe" style={{ animationDelay: `${-i * 1.1}s` }}><Person {...look} back={14} front={-12} /></g></g>
      {!free && (
        <g className={`${id}-chain-${i}`}>
          <path d="M-34-80 Q-64-64-74-112" stroke="#8a8fa3" strokeWidth="7" strokeDasharray="9 5" fill="none" />
          <rect x="-43" y="-84" width="22" height="12" rx="3" fill="#6d7688" transform="rotate(14 -32 -78)" />
        </g>
      )}
      {lock}
    </At>
  );
};

/** Paul and Silas facing each other, feet fast in the stocks. */
const Stocks = ({ id, open = false, lock }) => (
  <g>
    <path d="M704 772 H896 V804 H704Z" fill="#000" opacity="0.25" transform="translate(0 -6)" />
    <path d="M704 772 H896 V804 H704Z" fill="#6d3b22" />
    {!open && (
      <g className={`${id}-top`}>
        <path d="M704 740 H896 V774 H704Z" fill="#8a4b2d" />
        <path d="M704 773 H896" stroke="#3d2418" strokeWidth="4" />
        <circle cx="736" cy="773" r="9" fill="#3d2418" /><circle cx="864" cy="773" r="9" fill="#3d2418" />
      </g>
    )}
    {lock}
  </g>
);
const PAIR = { paul: [600, 800], silas: [1000, 800] };
const Sitting = ({ id, mouth, shut }) => (
  <g className={`${id}-pair`}>
    <At x={PAIR.paul[0]} y={PAIR.paul[1]} s={1.15}><g className="sl-breathe"><Paul pose="sit" back={8} front={-58} mouth={mouth} shut={shut} /></g></At>
    <At x={PAIR.silas[0]} y={PAIR.silas[1]} s={1.15} flip><g className="sl-breathe" style={{ animationDelay: '-1.4s' }}><Silas pose="sit" back={8} front={-58} mouth={mouth} shut={shut} /></g></At>
  </g>
);

const Note = () => (
  <g fill="#ffd58a">
    <ellipse cx="0" cy="0" rx="16" ry="12" transform="rotate(-22)" />
    <path d="M11-5 V-66 H17 V-5Z" /><path d="M17-66 Q40-56 38-30 Q32-48 17-50Z" />
  </g>
);
const NOTES = [[700, 560], [800, 500], [900, 560]];

/* 3 ----------------------------------------------------------------------- */
/** Midnight in the cell. With `sung`, the songs already fill the prison. Also the story's cover. */
export const MidnightArt = ({ id = 'm', sung = false, picked = [], onPick }) => (
  <Cell id={id}>
    <g className={`${id}-warm`} opacity={sung ? 1 : 0}><Glow id={`${id}-warm`} x={800} y={640} r={560} color="#ffb45a" opacity={0.5} /></g>
    {[0, 1].map((i) => <g key={i} className={`${id}-hear-${i}`} opacity={sung ? 1 : 0}><Glow id={`${id}-hear-${i}`} x={PRISONERS[i].x} y={600} r={130} color="#fff0c9" opacity={0.5} /></g>)}
    {[0, 1].map((i) => <Prisoner key={i} id={id} i={i} />)}
    <Sitting id={id} mouth="sing" shut />
    <Stocks id={id} />
    <g className={`${id}-more`} opacity={sung ? 1 : 0}>
      {[[690, 600, 0.7], [800, 520, 0.85], [910, 600, 0.7], [760, 440, 0.6], [850, 420, 0.55]].map(([x, y, s], i) => (
        <At key={x} x={x} y={y} s={s}><g className="sl-smoke" style={{ animationDelay: `${-i * 1.1}s` }}><Note /></g></At>
      ))}
    </g>
    {onPick && NOTES.map(([x, y], i) => {
      const done = picked.includes(i);
      return (
        <At key={x} x={x} y={y}>
          <g className={`${id}-note ${id}-note-${i}`}>
            <g className="sl-tap" {...tapProps(`Music note ${i + 1}: sing with Paul and Silas`, done, () => onPick(i))}>
              <circle cy="-24" r="54" fill="transparent" />
              <Glow id={`${id}-note-${i}`} x={8} y={-26} r={70} color="#ffe2a0" opacity={0.55} />
              <Note />
              {!done && <circle className="sl-ring" style={{ animationDelay: `${i * 0.3}s` }} cy="-24" r="50" fill="none" stroke="#fff6d6" strokeWidth="4" />}
            </g>
          </g>
        </At>
      );
    })}
  </Cell>
);

export const MidnightCover = ({ id }) => <MidnightArt id={id} sung />;

export const Midnight = ({ label, onDone, onProgress }) => {
  const [picked, pick] = usePicks(onProgress);
  const [ref, run] = useScene((tl) => {
    tl.from('.m-pair', { opacity: 0, y: 40, duration: 0.9, ease: 'power2.out' }, 0.2)
      .from('.m-hop-0, .m-hop-1', { opacity: 0, duration: 0.8 }, 0.5)
      .from('.m-note', { scale: 0, transformOrigin: '50% 50%', duration: 0.5, stagger: 0.15, ease: 'back.out(2)' }, 1.2);
  });
  const sing = (i) => pick(i, (n) => {
    run((tl) => {
      tl.to(`.m-note-${i}`, { y: -520, x: (i - 1) * 140, rotation: (i - 1) * 20, opacity: 0, duration: 1.4, ease: 'power1.in' }, 0)
        .to('.m-warm', { opacity: n / NOTES.length, duration: 0.8 }, 0.1)
        .to('.m-hear-0, .m-hear-1', { opacity: n / NOTES.length, duration: 0.8 }, 0.4);
      if (n === NOTES.length) tl.to('.m-more', { opacity: 1, duration: 0.8 }, 0.8).call(onDone, null, 1.5);
    });
  });
  return (
    <Frame ref={ref} label={label}>
      <MidnightArt picked={picked} onPick={sing} />
    </Frame>
  );
};

/* 4 ----------------------------------------------------------------------- */
const DUST = Array.from({ length: 26 }, (_, i) => [(i * 263) % 1300 + 150, 20 + ((i * 97) % 120), 3 + (i % 3) * 2]);
const CRACKS = 'M300 120 L330 190 L310 250 L350 330 M1240 90 L1210 170 L1250 240 L1220 330 M700 0 L690 70 L720 120 M1000 300 L1040 360 L1020 420';
const LOCKS = [
  { at: [PRISONERS[0].x - 32, 716], name: 'The lock on the chain of the prisoner on the left' },
  { at: [800, 742], name: 'The lock on the stocks' },
  { at: [PRISONERS[1].x + 32, 716], name: 'The lock on the chain of the prisoner on the right' },
];
export const Quake = ({ label, onDone, onProgress }) => {
  const [picked, pick] = usePicks(onProgress);
  const [ref, run] = useScene((tl) => {
    quake(tl, 0.3, 18, 15);
    tl.fromTo('.q-dust', { y: 0, opacity: 0.9 }, { y: 'random(520, 740)', opacity: 0, duration: 1.4, stagger: 0.02, ease: 'power1.in' }, 0.3)
      .from('.q-crack', { opacity: 0, duration: 0.2 }, 0.5)
      .fromTo('.q-door', { scaleX: 1, transformOrigin: '0% 50%' }, { scaleX: 0.16, duration: 0.6, ease: 'power3.in' }, 0.9)
      .from('.q-torch', { opacity: 0, duration: 0.6 }, 1.3)
      .from('.q-lock', { scale: 0, transformOrigin: '50% 50%', duration: 0.4, stagger: 0.12, ease: 'back.out(2.4)' }, 1.6);
  });
  const loose = (i) => pick(i, (n) => {
    run((tl) => {
      tl.fromTo(`.q-spark-${i}`, { opacity: 0 }, { opacity: 1, duration: 0.25, yoyo: true, repeat: 1 }, 0)
        .to(`.q-lock-${i}`, { y: 60, rotation: 50, opacity: 0, duration: 0.6, ease: 'power2.in' }, 0.2);
      if (i === 1) {
        tl.to('.q-top', { y: -70, x: 40, rotation: 14, opacity: 0, transformOrigin: '50% 50%', duration: 0.7, ease: 'power2.out' }, 0.3)
          .to('.q-pair', { y: -14, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' }, 0.5);
      } else {
        const p = i === 0 ? 0 : 1;
        tl.to(`.q-chain-${p}`, { y: 40, opacity: 0, duration: 0.6, ease: 'power2.in' }, 0.3)
          .to(`.q-hop-${p}`, { y: -18, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' }, 0.5);
      }
      if (n === LOCKS.length) tl.call(onDone, null, 1.3);
    });
  });
  return (
    <Frame ref={ref} label={label}>
      <Cell id="q" doorClass="q-door">
        <g className="q-torch"><Glow id="q-light" x={800} y={600} r={150} color="#f7b267" opacity={0.75} /></g>
        <path className="q-crack" d={CRACKS} stroke="#05081e" strokeWidth="6" fill="none" strokeLinejoin="round" />
        {[0, 1].map((i) => <Prisoner key={i} id="q" i={i} />)}
        <Sitting id="q" mouth="oh" />
        <Stocks id="q" />
        {LOCKS.map(({ at: [x, y], name }, i) => {
          const done = picked.includes(i);
          return (
            <At key={name} x={x} y={y}>
              <g className="q-lock">
                <g className={`q-spark-${i}`} opacity="0"><Glow id={`q-spark-${i}`} x={0} y={0} r={110} color="#fff6d8" opacity={0.95} /></g>
                <g className={`q-lock-${i} sl-tap`} {...tapProps(name, done, () => loose(i))}>
                  <circle r="44" fill="transparent" />
                  <Lock ring={!done} />
                </g>
              </g>
            </At>
          );
        })}
        <g fill="#8a8fb8">{DUST.map(([x, y, r]) => <circle key={x} className="q-dust" cx={x} cy={y} r={r} opacity="0" />)}</g>
      </Cell>
    </Frame>
  );
};

/* 5 ----------------------------------------------------------------------- */
export const Light = ({ label, phase, onDone }) => {
  const [ref, run] = useScene((tl) => {
    tl.set('.g-walk', { svgOrigin: '0 0' }, 0)
      .from('.g-jailer', { opacity: 0, duration: 0.8 }, 0.3)
      .from('.g-paul', { x: 60, opacity: 0, duration: 0.8, ease: 'power2.out' }, 0.8)
      .from('.g-shout', { scale: 0, transformOrigin: '50% 100%', duration: 0.5, ease: 'back.out(2)' }, 1.5);
  });
  useEffect(() => {
    if (phase !== 'acting') return;
    run((tl) => {
      tl.to('.g-lit', { opacity: 1, duration: 0.3 }, 0)
        .to('.g-glow', { opacity: 1, duration: 0.9 }, 0.1)
        .to('.g-dark', { opacity: 0, duration: 1.1 }, 0.1)
        .to('.g-shout', { opacity: 0, duration: 0.3 }, 0.2)
        .to('.g-walk', { x: -30, y: 76, scale: 1.24, duration: 0.9, ease: 'power2.inOut' }, 0.8)
        .to('.g-stand', { opacity: 0, duration: 0.25 }, 1.7)
        .fromTo('.g-kneel', { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 0.4, ease: 'bounce.out' }, 1.7)
        .call(onDone, null, 2.6);
    });
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Frame ref={ref} label={label}>
      <Cell id="g" open>
        <path d="M556 792 H700 V820 H556Z" fill="#6d3b22" />
        <path d="M574 790 l140-34 l7 28 l-140 34Z" fill="#8a4b2d" />
        <Prisoner id="g" i={0} free />
        <At x={1180} y={FLOOR + 22} s={0.98} flip><Person {...PRISONERS[1].look} front={-12} /></At>
        <At x={1090} y={818} s={1.14} flip><Silas back={10} front={-20} mouth="oh" /></At>
        <At x={980} y={832} s={1.22} flip><g className="g-paul"><Paul back={12} front={-150} mouth="sing" /></g></At>
        <rect className="g-dark" x="-120" y="-60" width="1840" height="1080" fill="#02041a" opacity="0.6" />
        <g className="g-shout">
          <path d="M880 470 Q880 440 910 440 H1060 Q1090 440 1090 470 Q1090 500 1060 500 H1000 L986 530 L978 500 H910 Q880 500 880 470Z" fill="#fff6d8" opacity="0.92" />
          <text className="sl-text" x="985" y="481" textAnchor="middle" style={{ fill: '#1c2c63', fontSize: 30 }}>All here!</text>
        </g>
        <g className="g-glow" opacity="0"><Glow id="g-glow" x={820} y={640} r={640} color="#ffd58a" opacity={0.55} /></g>
        <At x={800} y={FLOOR}>
          <g className="g-walk">
            <g className="g-jailer">
              <g className="g-stand">
                <g className="sl-tremble">
                  <Jailer back={20} front={-74} mouth="oh" frontItem={<g transform="rotate(74)"><g className="g-unlit"><Lamp lit={false} /></g><g className="g-lit" opacity="0"><Lamp /></g></g>} />
                </g>
              </g>
              <g className="g-kneel" opacity="0">
                <Jailer pose="kneel" back={-40} front={-60} shut />
                <At x={110} y={0}><Lamp /></At>
              </g>
            </g>
          </g>
        </At>
      </Cell>
    </Frame>
  );
};

/* 6 ----------------------------------------------------------------------- */
export const Saved = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.s-house', { y: 260, duration: 1, ease: 'power3.out' }, 0)
      .from('.s-pair', { x: -300, opacity: 0, duration: 1, stagger: 0.1, ease: 'power2.out' }, 0.4)
      .from('.s-family', { x: 300, opacity: 0, duration: 1, stagger: 0.1, ease: 'power2.out' }, 0.5)
      .from('.s-beam', { opacity: 0, duration: 1.4 }, 1.5);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="s-sky" stops={[[0, '#0a1238'], [0.55, '#2c2f78'], [1, '#5a4a94']]} />
      <Stars />
      <path d="M1250 150 a48 48 0 1 1-42-72 a36 36 0 1 0 42 72Z" fill="#fff0c9" />
      <Layer depth={6}>
        <g className="s-house">
          <Paper d="M-120 760 V380 H420 V760Z" fill="#2a2450" />
          <path d="M250 760 V590 Q300 540 350 590 V760Z" fill="#f7b267" opacity="0.65" />
          <Paper d="M1120 760 V460 L1320 360 L1520 460 V760Z" fill="#3a2c5a" />
          {[1220, 1320, 1420].map((x) => <rect key={x} x={x - 22} y="520" width="44" height="54" rx="4" fill="#ffd58a" />)}
        </g>
      </Layer>
      <Layer depth={12}>
        <Paper d="M-120 960 V760 H1720 V960Z" fill="#2a2a54" />
        <Beam id="s-beam" className="s-beam" x={800} y={880} top={60} bottom={330} />
        <Glow id="s-lamp" className="sl-flicker" x={800} y={600} r={300} color="#ffcf7a" opacity={0.55} />
        <At x={800} y={800}>
          <path d="M-6 0 V-190 H6 V0Z M-26 0 H26 V-10 H-26Z" fill="#4b2715" /><path d="M-30-190 H30 V-200 H-30Z" fill="#6d3b22" />
          <At x={-4} y={-200}><Lamp /></At>
        </At>
        <At x={560} y={814} s={1.24}><g className="s-pair"><g className="sl-breathe"><Silas back={10} front={-30} /></g></g></At>
        <At x={680} y={826} s={1.32}><g className="s-pair"><g className="sl-breathe"><Paul back={168} front={-70} /></g></g></At>
        <At x={940} y={828} s={1.3} flip><g className="s-family"><g className="sl-breathe"><Jailer back={-40} front={-64} mouth="oh" /></g></g></At>
        <At x={1050} y={814} s={1.18} flip><g className="s-family"><g className="sl-breathe"><Person {...FAMILY.wife} front={-30} /></g></g></At>
        <At x={1010} y={846} s={0.74} flip><g className="s-family"><Person {...FAMILY.girl} front={-20} /></g></At>
        <At x={1140} y={830} s={0.8} flip><g className="s-family"><Person {...FAMILY.son} front={-20} /></g></At>
      </Layer>
      <Layer depth={30}><Paper d="M-120 960 V902 C300 884 560 898 820 898 S1360 884 1720 902 V960Z" fill="#12153a" /></Layer>
    </Frame>
  );
};

/* 7 ----------------------------------------------------------------------- */
const Table = () => (
  <g>
    <path d="M-150-90 H150 V-74 H-150Z" fill="#000" opacity="0.2" transform="translate(0 8)" />
    <path d="M-130-74 V0 H-112 V-74Z M112-74 V0 H130 V-74Z" fill="#6d3b22" />
    <path d="M-150-90 H150 V-74 H-150Z" fill="#a0602f" />
    <ellipse cx="-80" cy="-104" rx="40" ry="16" fill="#d9a24a" /><path d="M-104-108 q12-8 24 0 M-80-112 q12-8 24 0" stroke="#b07d2e" strokeWidth="4" fill="none" />
    <path d="M-20-90 C-34-90-36-140-16-150 V-162 H4 V-150 C24-140 22-90 8-90Z" fill="#b5703c" />
    <g fill="#7b3c8f">{[[50, -100], [64, -100], [57, -112], [71, -112], [64, -124], [43, -112]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="8" />)}</g>
    <path d="M90-90 h28 l-4-26 h-20Z" fill="#c2934a" />
  </g>
);
export const Joy = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.j-rays', { opacity: 0, duration: 1.8 }, 0.3)
      .from('.j-sun', { y: 300, duration: 2, ease: 'power3.out' }, 0)
      .from('.j-wall', { y: 260, duration: 1, ease: 'power3.out' }, 0.2)
      .from('.j-table', { y: 80, opacity: 0, duration: 0.6, ease: 'back.out(1.6)' }, 0.8)
      .from('.j-man', { y: 120, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'back.out(2)' }, 1.1);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="j-sky" stops={[[0, '#3f6fc4'], [0.35, '#f2a6a0'], [0.65, '#ffd58a'], [1, '#fff0c9']]} />
      <g className="j-sun">
        <g className="j-rays"><g className="sl-spin" fill="#fff6d8" opacity="0.32">
          {Array.from({ length: 16 }, (_, i) => <path key={i} d="M800 470 L752 -620 H848Z" transform={`rotate(${i * 22.5} 800 470)`} />)}
        </g></g>
        <Glow id="j-glow" x={800} y={470} r={430} color="#fffbe8" /><circle cx="800" cy="470" r="130" fill="#fffdf2" />
      </g>
      <At x={360} y={220}><Birds /></At><At x={1080} y={180} s={0.8}><Birds /></At>
      <Layer depth={8}>
        <g className="j-wall">
          <Paper d="M-120 700 V540 H1720 V700Z" fill="#d9a878" />
          <path d="M-120 540 H1720 V556 H-120Z" fill="#a8723f" />
          {[200, 1400].map((x) => <path key={x} d={`M${x - 60} 700 V610 Q${x} 560 ${x + 60} 610 V700Z`} fill="#8a5a3a" />)}
        </g>
      </Layer>
      <Layer depth={14}>
        <Paper d="M-120 960 V700 H1720 V960Z" fill="#e3bf8c" />
        <At x={800} y={800}><g className="j-table"><Table /></g></At>
        {[
          [480, 818, 1.2, false, <Silas back={150} front={-150} />],
          [610, 832, 1.28, false, <Paul back={160} front={-120} />],
          [1000, 832, 1.3, true, <Jailer back={150} front={-160} />],
          [1110, 818, 1.18, true, <Person {...FAMILY.wife} back={150} front={-150} />],
          [930, 850, 0.74, true, <Person {...FAMILY.girl} back={160} front={-160} />],
          [1210, 836, 0.8, true, <Person {...FAMILY.son} back={150} front={-150} />],
        ].map(([x, y, s, flip, who], i) => (
          <At key={x} x={x} y={y} s={s} flip={flip}>
            <g className="j-man"><g className="sl-cheer" style={{ animationDelay: `${-(i % 4) * 0.17}s` }}>{who}</g></g>
          </At>
        ))}
      </Layer>
      <Layer depth={28}><Paper d="M-120 960 V890 C200 860 560 890 800 894 S1400 860 1720 890 V960Z" fill="#b98a5e" /></Layer>
    </Frame>
  );
};
