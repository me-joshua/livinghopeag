import React, { useEffect } from 'react';
import {
  Abraham, Altar, At, Baby, Beam, Birds, Cloud, Donkey, FirePot, Firewood, Glow, Isaac, Layer, Oak, Paper, Person, Ram, Sarah, Sheep,
  Sky, Stars, Tent, Thicket, WalkingStaff,
} from './art';
import { Frame, tapProps, usePicks, useScene } from './stage';

/* The eight scenes of Genesis 12-22. The main action stays between x=440 and x=1160,
   because phones show only the middle of the picture. God is only ever shown as light. */

const LOT = { robe: '#4f7f8f', dark: '#365d6b', beard: true };
const HELPERS = [{ robe: '#6f7f4a', dark: '#4f5c33', beard: true }, { robe: '#5e6a9a', dark: '#434d76' }];

const Hill = ({ y, fill, dip = 40, lift }) => <Paper lift={lift} d={`M-120 960 V${y} C240 ${y - dip} 520 ${y - 8} 800 ${y - 8} S1360 ${y - dip} 1720 ${y} V960Z`} fill={fill} />;

/* 1 ----------------------------------------------------------------------- */
const HOMES = [[150, 190, 150], [330, 150, 220], [500, 190, 160], [1130, 180, 180], [1310, 160, 240], [1480, 200, 160]];
const Home = ({ w, h, i }) => (
  <g>
    <path d={`M${-w / 2} 6 V${-h} H${w / 2} V6Z`} fill={['#7a5a78', '#6a4d70', '#86647c'][i % 3]} />
    <path d={`M${w * 0.18} 6 V${-h} H${w / 2} V6Z`} fill="#3f2d55" opacity="0.6" />
    <path d={`M${-w / 2 - 8} ${-h} h${w + 16} v-14 h${-w - 16}Z`} fill="#4b3763" />
    <path d={`M${-w * 0.28} 6 v-62 q18-20 36 0 v62Z`} fill="#241838" />
    <path d={`M${w * 0.02} ${-h + 30} h30 v32 h-30Z`} fill="#ffcf7a" />
  </g>
);
export const Call = ({ label, phase, onDone }) => {
  const [ref, run] = useScene((tl) => {
    tl.set('.b-land', { x: 1900 }, 0)
      .set('.b-kin', { x: -1300 }, 0)
      .from('.b-home', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.7, stagger: 0.07, ease: 'back.out(1.6)' }, 0.1)
      .from('.b-abram', { y: 60, opacity: 0, duration: 0.8, ease: 'back.out(1.6)' }, 0.7)
      .from('.b-beam', { opacity: 0, duration: 1.4, ease: 'power1.inOut' }, 1.2);
  });
  useEffect(() => {
    if (phase !== 'acting') return;
    run((tl) => {
      tl.to('.b-beam', { opacity: 0, duration: 0.8 }, 0)
        .to('.b-dawn', { opacity: 1, duration: 2, ease: 'power1.inOut' }, 0.2)
        .to('.b-town', { x: -1900, duration: 3.2, ease: 'power1.inOut' }, 0.2)
        .to('.b-land', { x: 0, duration: 3.2, ease: 'power1.inOut' }, 0.2)
        .to('.b-abram', { x: 185, duration: 3.2, ease: 'power1.inOut' }, 0.2)
        .to('.b-kin', { x: 0, duration: 3.2, ease: 'power1.out' }, 0.2)
        .to('.b-step', { y: -10, duration: 0.2, stagger: 0.03, yoyo: true, repeat: 13, ease: 'sine.inOut' }, 0.3)
        .call(onDone, null, 3.6);
    });
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Frame ref={ref} label={label}>
      <Sky id="b-sky" stops={[[0, '#0a1238'], [0.5, '#2c2f78'], [0.85, '#6b5a9c']]} />
      <Stars />
      <g className="b-dawn" opacity="0">
        <Sky id="b-morning" stops={[[0, '#5f86c4'], [0.4, '#c9d3e2'], [0.66, '#ffe2a0']]} />
        <Glow id="b-sun" x={1080} y={430} r={420} color="#fffbe8" opacity={0.95} /><circle cx="1080" cy="430" r="56" fill="#fffaf0" />
        <At x={560} y={240}><Birds /></At>
      </g>
      <g className="b-land">
        <Layer depth={5}><Paper d="M-120 640 C140 500 340 580 560 540 S940 470 1180 550 S1520 500 1720 580 V960 H-120Z" fill="#b99a6c" /></Layer>
        <Layer depth={10}>
          <Hill y={690} fill="#8f9a5e" />
          {[[260, 1], [1230, 1.15], [1400, 0.9]].map(([x, s]) => <At key={x} x={x} y={676} s={s * 0.62}><Oak /></At>)}
        </Layer>
      </g>
      <g className="b-town">
        <Layer depth={5}><Paper d="M-120 640 C140 520 340 590 560 560 S940 520 1180 570 S1520 530 1720 600 V960 H-120Z" fill="#33306f" /></Layer>
        <Layer depth={10}>
          <Hill y={690} fill="#3d3468" />
          {HOMES.map(([x, w, h], i) => <At key={x} x={x} y={690} s={1.25}><g className="b-home"><Home w={w} h={h} i={i} /></g></At>)}
        </Layer>
      </g>
      <Beam id="b-ray" className="b-beam" x={800} y={800} top={70} bottom={230} />
      <Layer depth={20}>
        <Hill y={780} fill="#2a2a58" />
        <g className="b-dawn" opacity="0"><Hill y={780} fill="#7a8a4c" lift={0} /></g>
        <Glow id="b-pool" className="b-beam" x={800} y={806} r={240} color="#ffe2a0" opacity={0.55} />
        <g className="b-kin">
          <At x={300} y={800} s={1}><g className="b-step"><Sheep /></g></At>
          <At x={400} y={826} s={1.05}><g className="b-step"><Sheep /></g></At>
          <At x={565} y={812} s={1.2}><g className="b-step"><Donkey load="bags" /></g></At>
          <At x={735} y={806} s={1.25}><g className="b-step"><Person {...LOT} front={-34} /></g></At>
          <At x={855} y={816} s={1.3}><g className="b-step"><Sarah back={12} front={-26} /></g></At>
        </g>
        <At x={800} y={822} s={1.45}>
          <g className="b-abram"><g className="b-step"><Abraham back={18} front={-50} frontItem={<WalkingStaff arm={-50} />} /></g></g>
        </At>
      </Layer>
      <Layer depth={32}>
        <Hill y={890} fill="#15183c" />
        <g className="b-dawn" opacity="0"><Hill y={890} fill="#4c6238" lift={0} /></g>
      </Layer>
    </Frame>
  );
};

/* 2 ----------------------------------------------------------------------- */
const SPARK = 'M0-30 L6-7 L30 0 L6 7 L0 30 L-6 7 L-30 0 L-6-7Z';
const BIG = [[462, 350], [610, 226], [800, 300], [985, 232], [1135, 352]];
const BURST = Array.from({ length: 11 }, (_, i) => {
  const a = i * 2.4;
  const r = 44 + (i % 4) * 22;
  return [Math.cos(a) * r, Math.sin(a) * r, 0.2 + (i % 3) * 0.09];
});
const MANY = Array.from({ length: 240 }, (_, i) => [((i * 617 + i * i * 29) % 1720) - 60, ((i * 283 + i * i * 13) % 600) - 20, 1.4 + (i % 5) * 0.7]);
/** Abram under the stars. With `all`, the whole sky is already full. Also the story's cover. */
export const StarsArt = ({ id = 'n', all = false, picked = [], onPick }) => (
  <>
    <Sky id={`${id}-sky`} stops={[[0, '#070d2c'], [0.45, '#1a2262'], [0.8, '#4a4691'], [1, '#7d6ab0']]} />
    <Stars opacity={0.7} />
    <g className={`${id}-more`} opacity={all ? 1 : 0}>
      <path d="M-80 420 C260 300 520 330 800 200 S1340 60 1700 -40 V170 C1380 230 1120 330 860 400 S260 520 -80 640Z" fill="#b9ccff" opacity="0.13" />
      <g fill="#fff6d8">{MANY.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>
    </g>
    {BIG.map(([x, y], i) => {
      const lit = picked.includes(i);
      return (
        <At key={x} x={x} y={y}>
          <g fill="#fff0c9">
            {BURST.map(([bx, by, s], n) => <At key={n} x={bx} y={by} s={s}><path className={`${id}-burst-${i}`} opacity={all ? 1 : 0} d={SPARK} /></At>)}
          </g>
          <g className={`${id}-star`}>
            <g className={onPick ? 'sl-tap' : undefined} {...(onPick && tapProps(`Star ${i + 1}`, lit, () => onPick(i)))}>
              <circle r="64" fill="transparent" />
              <Glow id={`${id}-glow-${i}`} x={0} y={0} r={74} color="#ffe2a0" opacity={0.6} />
              <path d={SPARK} fill="#fffaf0" />
              {onPick && !lit && <circle className="sl-ring" style={{ animationDelay: `${i * 0.3}s` }} r="48" fill="none" stroke="#fff6d6" strokeWidth="4" />}
            </g>
          </g>
        </At>
      );
    })}
    <Layer depth={6}><Paper d="M-120 700 C140 580 340 640 560 610 S940 560 1180 630 S1520 580 1720 650 V960 H-120Z" fill="#26307a" /></Layer>
    <Layer depth={13}>
      <Hill y={740} fill="#1d3264" />
      <Glow id={`${id}-fire`} className="sl-flicker" x={1170} y={726} r={190} color="#ffcf7a" opacity={0.55} />
      <At x={1170} y={746} s={2}><Tent color="#a86a45" dark="#74432a" /></At>
    </Layer>
    <Layer depth={20}>
      <Hill y={806} fill="#142550" />
      {[[330, 820, 0.95], [440, 846, 1.05]].map(([x, y, s], i) => <At key={x} x={x} y={y} s={s}><g className="sl-graze" style={{ animationDelay: `${-i * 1.7}s` }}><Sheep /></g></At>)}
      <At x={780} y={838} s={1.45}><g className={`${id}-abram`}><g className="sl-breathe"><Abraham back={20} front={-142} /></g></g></At>
    </Layer>
    <Layer depth={32}><Hill y={900} fill="#0a1533" /></Layer>
  </>
);
export const StarsCover = ({ id }) => <StarsArt id={id} all />;

export const CountStars = ({ label, onDone, onProgress }) => {
  const [picked, pick] = usePicks(onProgress);
  const [ref, run] = useScene((tl) => {
    tl.from('.n-abram', { x: 260, opacity: 0, duration: 1.1, ease: 'power2.out' }, 0.2)
      .from('.n-star', { scale: 0, transformOrigin: '50% 50%', duration: 0.6, stagger: 0.12, ease: 'back.out(2)' }, 0.8);
  });
  const count = (i) => pick(i, (n) => {
    run((tl) => {
      tl.fromTo(`.n-burst-${i}`, { scale: 0, opacity: 1, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.6, stagger: 0.03, ease: 'back.out(2.4)' }, 0);
      if (n === BIG.length) tl.to('.n-more', { opacity: 1, duration: 1.4, ease: 'power1.inOut' }, 0.6).call(onDone, null, 1.8);
    });
  });
  return <Frame ref={ref} label={label}><StarsArt picked={picked} onPick={count} /></Frame>;
};

/* 3 ----------------------------------------------------------------------- */
const Bowl = ({ fill = '#b5703c' }) => <g><path d="M-24-20 H24 C22-4 10 0 0 0 C-10 0-22-4-24-20Z" fill={fill} /><ellipse cy="-20" rx="24" ry="6" fill="#f4efe4" /></g>;
/** The visitors of Genesis 18 are not drawn: the light under the tree stands for the LORD's visit. */
export const OakOfMamre = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.o-oak', { scale: 0, transformOrigin: '50% 100%', duration: 1.1, ease: 'back.out(1.3)' }, 0)
      .from('.o-tent', { x: 500, duration: 1, ease: 'power3.out' }, 0.2)
      .from('.o-light', { opacity: 0, duration: 1.4, ease: 'power1.inOut' }, 0.9)
      .from('.o-abraham', { x: 200, opacity: 0, duration: 0.9, ease: 'power2.out' }, 1.1)
      .from('.o-food', { scale: 0, transformOrigin: '50% 100%', duration: 0.5, stagger: 0.08, ease: 'back.out(2)' }, 1.5)
      .from('.o-sarah', { x: 90, opacity: 0, duration: 0.7, ease: 'back.out(1.6)' }, 2);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="o-sky" stops={[[0, '#4f8fd0'], [0.4, '#a9d0ea'], [0.68, '#fff0c9']]} />
      <Glow id="o-sun" x={1010} y={190} r={280} color="#fffbe8" opacity={0.9} /><circle cx="1010" cy="190" r="46" fill="#fffaf0" />
      <At x={1330} y={210} s={0.9}><g className="sl-drift"><Cloud fill="#fff" shade="#4f8fd0" /></g></At>
      <Layer depth={5}><Paper d="M-120 600 C140 470 340 550 560 500 S940 440 1180 520 S1520 470 1720 550 V960 H-120Z" fill="#c9b27a" /></Layer>
      <Layer depth={9}><Hill y={650} fill="#a3a864" />{[[150, 654], [250, 672]].map(([x, y], i) => <At key={x} x={x} y={y} s={0.8}><g className="sl-graze" style={{ animationDelay: `${-i * 2}s` }}><Sheep /></g></At>)}</Layer>
      <Layer depth={14}>
        <Hill y={720} fill="#7f9a5c" />
        <g className="o-tent">
          {/* The near side of the tent, with its door open */}
          <path d="M930 760 L1050 350 H1700 V780 H930Z" fill="#000" opacity="0.18" transform="translate(-8 -6)" />
          <path d="M930 760 L1050 350 H1700 V780 H930Z" fill="#a8623c" />
          <path d="M1010 764 L1090 420 H1210 L1268 764Z" fill="#3a1d18" />
          <Glow id="o-inside" x={1140} y={640} r={130} color="#ffcf7a" opacity={0.35} />
          <path d="M1210 420 L1268 764 H1330 L1250 420Z" fill="#d9a066" />
          <path d="M1050 350 H1700 V384 H1040Z" fill="#7d4627" />
          <path d="M1420 384 V778 M1560 384 V778" stroke="#7d4627" strokeWidth="7" opacity="0.7" />
          <path d="M1050 350 L870 790" stroke="#e6cf9e" strokeWidth="4" />
        </g>
      </Layer>
      <At x={560} y={764} s={1.5}><g className="o-oak"><Oak /></g></At>
      <Beam id="o-ray" className="o-light" x={560} y={810} top={60} bottom={170} />
      <Glow id="o-glow" className="o-light" x={560} y={690} r={250} color="#fff6d8" opacity={0.95} />
      <Layer depth={16}>
        <Hill y={800} fill="#5f8249" lift={5} />
        <path d="M596 806 H810 L836 846 H580Z" fill="#c8453c" /><path d="M590 822 H822 M584 836 H830" stroke="#f0c25c" strokeWidth="4" />
        {[[640, 824], [702, 832], [764, 824]].map(([x, y], i) => <At key={x} x={x} y={y}><g className="o-food">{i === 1 ? <path d="M-30 0 C-34-22-14-28 0-26 C16-28 34-20 30 0Z M-22-14 L-12-8 M-4-18 L4-10 M14-16 L22-9" fill="#e0a552" stroke="#a8702e" strokeWidth="3" /> : <Bowl />}</g></At>)}
        <At x={905} y={850} s={1.35} flip><g className="o-abraham"><g className="sl-breathe"><Abraham pose="kneel" back={-46} front={-62} /></g></g></At>
        <At x={1136} y={790} s={1.36} flip><g className="o-sarah"><g className="sl-breathe"><Sarah back={8} front={-150} mouth="sing" shut /></g></g></At>
      </Layer>
      <Layer depth={32}><Hill y={892} fill="#3b5a35" /></Layer>
    </Frame>
  );
};

/* 4 ----------------------------------------------------------------------- */
export const Born = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.j-drape-l', { x: -500, duration: 1.2, ease: 'power3.out' }, 0)
      .from('.j-drape-r', { x: 500, duration: 1.2, ease: 'power3.out' }, 0)
      .from('.j-warm', { opacity: 0, duration: 1.4 }, 0.5)
      .from('.j-sarah', { y: 60, opacity: 0, duration: 0.8, ease: 'back.out(1.6)' }, 0.7)
      .from('.j-abraham', { x: 260, opacity: 0, duration: 0.9, ease: 'back.out(1.3)' }, 1)
      .from('.j-lamb', { x: -200, opacity: 0, duration: 0.8, ease: 'back.out(1.6)' }, 1.5);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="j-sky" stops={[[0, '#5b3a2c'], [0.6, '#8f5636'], [1, '#6d3b22']]} />
      <path d={[120, 300, 480, 1120, 1300, 1480].map((x) => `M800 -160 L${x} 760`).join(' ')} stroke="#4b2715" strokeWidth="6" opacity="0.55" />
      {/* The open door, with morning outside */}
      <path d="M620 700 L700 210 H900 L980 700Z" fill="#4b2715" /><path d="M638 700 L712 224 H888 L962 700Z" fill="#ffd58a" />
      <path d="M646 650 C740 580 860 620 956 570 L962 700 H638Z" fill="#b9a25e" /><circle cx="800" cy="400" r="50" fill="#fffaf0" />
      <Glow id="j-sun" className="j-warm" x={800} y={420} r={460} color="#fff0c9" opacity={0.85} />
      <g className="j-drape-l"><Paper d="M-120 -60 H560 C520 160 420 420 180 640 C120 700 20 730 -120 740Z" fill="#a34a3c" /><path d="M430 -60 C400 140 300 380 90 590 M260 -60 C240 120 160 320 -40 500" stroke="#7a3029" strokeWidth="9" fill="none" /></g>
      <g className="j-drape-r"><Paper d="M1720 -60 H1040 C1080 160 1180 420 1420 640 C1480 700 1580 730 1720 740Z" fill="#a34a3c" /><path d="M1170 -60 C1200 140 1300 380 1510 590 M1340 -60 C1360 120 1440 320 1640 500" stroke="#7a3029" strokeWidth="9" fill="none" /></g>
      <Layer depth={10}>
        <Paper d="M-120 960 V690 H1720 V960Z" fill="#7d4a2c" />
        <path d="M300 724 H1300 L1420 890 H180Z" fill="#8f2f3d" /><path d="M284 748 H1316 M240 806 H1362 M196 868 H1406" stroke="#f0c25c" strokeWidth="7" strokeDasharray="34 16" />
      </Layer>
      <Layer depth={16}>
        <path d="M480 836 C452 776 520 744 640 748 C776 744 850 770 832 836Z" fill="#33508f" /><path d="M480 836 C470 810 480 790 500 778 C600 806 740 806 818 780 C836 796 838 816 832 836Z" fill="#4468b8" />
        <Glow id="j-joy" className="j-warm" x={690} y={600} r={270} color="#ffe2a0" opacity={0.6} />
        <At x={632} y={806} s={1.65}><g className="j-sarah"><g className="sl-breathe"><Sarah pose="sit" back={-64} front={-58} hold={<Baby />} /></g></g></At>
        <At x={985} y={846} s={1.6} flip><g className="j-abraham"><g className="sl-breathe"><Abraham back={136} front={-134} mouth="sing" /></g></g></At>
        <At x={396} y={826} s={1.1}><g className="j-lamb"><g className="sl-graze"><Sheep /></g></g></At>
      </Layer>
    </Frame>
  );
};

/* 5 ----------------------------------------------------------------------- */
const MORIAH = 'M820 640 L930 500 L985 520 L1075 380 L1150 470 L1200 440 L1360 640Z';
export const SetOut = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.q-hill', { y: 260, duration: 1.2, ease: 'power3.out' }, 0)
      .from('.q-walk', { x: -900, duration: 2.4, stagger: 0.1, ease: 'power1.out' }, 0.2)
      .to('.q-step', { y: -9, duration: 0.2, stagger: 0.04, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 0.2)
      .from('.q-far', { opacity: 0, duration: 1.4 }, 1.4);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="q-sky" stops={[[0, '#141a4a'], [0.4, '#4a4a8c'], [0.62, '#b9708a'], [0.8, '#f2ac7c']]} />
      <Stars opacity={0.45} />
      <Glow id="q-dawn" x={1080} y={560} r={470} color="#ffd58a" opacity={0.7} />
      <Layer depth={4}><Paper d={MORIAH} fill="#6d5a94" /><Glow id="q-top" className="q-far" x={1075} y={390} r={150} color="#fff6d8" opacity={0.85} /></Layer>
      <Layer depth={7}><g className="q-hill"><Paper d="M-120 660 C140 540 340 610 560 580 S940 600 1180 600 S1520 550 1720 620 V960 H-120Z" fill="#574a80" /></g></Layer>
      <Layer depth={11}>
        <g className="q-hill"><Hill y={710} fill="#43406e" /></g>
        {[[190, 716, 2], [345, 704, 1.5]].map(([x, y, s]) => <At key={x} x={x} y={y} s={s}><Tent color="#a86a45" dark="#74432a" /></At>)}
      </Layer>
      <Layer depth={20}>
        <g className="q-hill"><Hill y={800} fill="#2d2f56" /></g>
        {HELPERS.map((look, i) => <At key={look.robe} x={350 + i * 105} y={812 + i * 14} s={1.25}><g className="q-walk"><g className="q-step"><Person {...look} front={-30} /></g></g></At>)}
        <At x={655} y={822} s={1.3}><g className="q-walk"><g className="q-step"><Donkey load="wood" /></g></g></At>
        <At x={870} y={826} s={1.08}><g className="q-walk"><g className="q-step"><Isaac back={16} front={-30} /></g></g></At>
        <At x={1010} y={830} s={1.45}><g className="q-walk"><g className="q-step"><Abraham back={14} front={-50} frontItem={<WalkingStaff arm={-50} />} mouth="line" /></g></g></At>
      </Layer>
      <Layer depth={32}><Hill y={892} fill="#171a38" /></Layer>
    </Frame>
  );
};

/* 6 ----------------------------------------------------------------------- */
export const Climb = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.k-mount', { y: 420, duration: 1.3, ease: 'power3.out' }, 0)
      .from('.k-wait', { opacity: 0, y: 30, duration: 0.6, stagger: 0.1 }, 0.9)
      .from('.k-climb', { x: -300, y: 132, duration: 2.2, ease: 'power1.out' }, 0.8)
      .to('.k-step', { y: -9, duration: 0.2, stagger: 0.06, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 0.8)
      .from('.k-top', { opacity: 0, duration: 1.4 }, 1.6);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="k-sky" stops={[[0, '#3a2a62'], [0.35, '#8a4a78'], [0.65, '#e08a62'], [0.9, '#ffc98a']]} />
      <Glow id="k-light" className="k-top" x={1240} y={250} r={430} color="#fff0c9" opacity={0.85} />
      <At x={620} y={220} s={0.95}><g className="sl-drift"><Cloud fill="#a8607c" shade="#3a2a62" /></g></At>
      <Layer depth={5}><Paper d="M-120 700 L90 540 L220 610 L400 470 L560 600 L700 540 L900 700 V960 H-120Z" fill="#8a5a7c" /></Layer>
      <Layer depth={9}><Paper d="M-120 780 C100 720 300 750 520 730 S900 720 1000 760 V960 H-120Z" fill="#6f4a6c" /></Layer>
      <Layer depth={14}>
        <g className="k-mount">
          <Paper d="M150 960 L420 800 L560 742 L700 690 L860 612 L1000 560 L1110 470 L1220 420 L1300 330 L1420 318 L1720 420 V960Z" fill="#7a5248" />
          <path d="M860 612 L1000 560 L1110 470 L1220 420 L1300 330 L1420 318 L1360 460 L1180 560 L1040 680 L900 720Z" fill="#96685a" opacity="0.55" />
          <path d="M1180 700 l70-40 60 30 M1380 560 l60-30 50 24 M900 850 l70-34 64 22" stroke="#5a3a36" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <g className="k-climb">
          <At x={720} y={694} s={1.4}><g className="k-step"><Abraham back={-8} front={-44} frontItem={<FirePot arm={-44} />} mouth="line" /></g></At>
          <At x={925} y={604} s={1.06}>
            <g className="k-step"><g transform="translate(-40 -118) rotate(-24)"><Firewood /></g><Isaac back={-28} front={-34} mouth="oh" /></g>
          </At>
        </g>
        <path d="M640 730 q14-34 26-2 q12-38 28-6 M800 660 q12-30 24-2 q12-30 24-6 M1010 572 q10-28 22-4 q12-28 22-8" stroke="#5f6f3c" strokeWidth="8" fill="none" strokeLinecap="round" />
      </Layer>
      <Layer depth={20}>
        <Paper d="M-120 960 V826 C100 800 300 820 480 850 C620 872 760 900 900 960Z" fill="#4a3048" />
        <At x={475} y={862} s={0.92} flip><g className="k-wait"><Donkey /></g></At>
        {HELPERS.map((look, i) => <At key={look.robe} x={270 + i * 82} y={846 + i * 8} s={0.95}><g className="k-wait"><Person {...look} /></g></At>)}
      </Layer>
    </Frame>
  );
};

/* 7 ----------------------------------------------------------------------- */
export const Provided = ({ label, phase, onDone }) => {
  const [ref, run] = useScene((tl) => {
    tl.set('.r-ram', { y: 100 }, 0)
      .from('.r-top', { y: 300, duration: 1.1, ease: 'power3.out' }, 0)
      .from('.r-altar', { scale: 0, transformOrigin: '50% 100%', duration: 0.7, ease: 'back.out(1.6)' }, 0.6)
      .from('.r-man, .r-boy', { opacity: 0, y: 40, duration: 0.7, stagger: 0.12, ease: 'back.out(1.6)' }, 0.8)
      .from('.r-beam', { opacity: 0, duration: 1.2, ease: 'power1.inOut' }, 1.5);
  });
  useEffect(() => {
    if (phase !== 'acting') return;
    run((tl) => {
      tl.to('.r-bush', { x: 9, duration: 0.09, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 0)
        .set('.r-turn', { scaleX: -1, svgOrigin: '0 0' }, 0.7)
        .to('.r-day', { opacity: 1, duration: 1.8, ease: 'power1.inOut' }, 0.7)
        .to('.r-ram', { y: 0, duration: 0.8, ease: 'back.out(1.8)' }, 0.9)
        .to('.r-glow', { opacity: 1, duration: 0.9 }, 1)
        .to('.r-boy', { y: -22, duration: 0.24, yoyo: true, repeat: 3, ease: 'sine.out' }, 1.6)
        .call(onDone, null, 2.8);
    });
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Frame ref={ref} label={label}>
      <Sky id="r-sky" stops={[[0, '#1b1a4a'], [0.45, '#5a3b7c'], [0.75, '#a4506e'], [1, '#d9705a']]} />
      <g className="r-day" opacity="0">
        <Sky id="r-dawn" stops={[[0, '#4f7cc4'], [0.4, '#f3c9b0'], [0.65, '#ffe2a0']]} />
        <Glow id="r-sun" x={800} y={520} r={560} color="#fffbe8" opacity={0.9} />
      </g>
      <At x={360} y={230} s={1.2}><g className="sl-drift"><Cloud fill="#7a5a90" shade="#1b1a4a" /></g></At>
      <At x={1330} y={270} s={1.1}><g className="sl-drift-back"><Cloud fill="#8a6296" shade="#1b1a4a" /></g></At>
      <Layer depth={5}><Paper d="M-120 700 L120 580 L260 650 L430 560 L620 660 L820 600 L1010 670 L1200 570 L1360 650 L1500 580 L1720 700 V960 H-120Z" fill="#6d5080" /></Layer>
      <Beam id="r-ray" className="r-beam" x={780} y={800} top={90} bottom={270} />
      <Layer depth={14}>
        <g className="r-top"><Paper d="M-120 960 V800 L80 770 L240 720 C480 700 1100 700 1320 716 L1480 770 L1720 800 V960Z" fill="#8a6050" /></g>
        <Glow id="r-pool" className="r-beam" x={790} y={770} r={290} color="#ffe2a0" opacity={0.6} />
        <At x={1050} y={772} s={1.35}><g className="r-altar"><Altar lit={false} /></g></At>
        <g className="r-glow" opacity="0"><Glow id="r-found" x={510} y={690} r={210} color="#fff6d8" opacity={0.9} /></g>
        <defs><clipPath id="r-hide"><rect x="-140" y="-200" width="280" height="206" /></clipPath></defs>
        <At x={490} y={752} s={1.2}><Thicket fill="#35593c" dark="#24422b" /></At>
        <At x={490} y={756} s={1.6}><g clipPath="url(#r-hide)"><g className="r-ram"><Ram /></g></g></At>
        <At x={480} y={800} s={1}><g className="r-bush"><Thicket /></g></At>
        <At x={890} y={800} s={1.06} flip><g className="r-boy"><Isaac back={18} front={-120} /></g></At>
        <At x={755} y={806} s={1.45}><g className="r-man"><g className="r-turn"><g className="sl-breathe"><Abraham back={134} front={-136} mouth="oh" /></g></g></g></At>
      </Layer>
      <Layer depth={30}><Paper d="M-120 960 V880 L160 850 L420 884 L800 868 L1180 886 L1440 850 L1720 880 V960Z" fill="#3a2438" /></Layer>
    </Frame>
  );
};

/* 8 ----------------------------------------------------------------------- */
const NATIONS = [
  ['#c9782f', '#9a5620'], ['#4468b8', '#2b4684', '#f4efe4'], ['#8fa35a', '#6b7c3e'], ['#a8506a', '#7d364c', '#f2c9b0'], ['#2f8f88', '#1f6a68'], ['#7b5a9c', '#59407a', '#e9d4a8'],
  ['#c8453c', '#8f2f3d'], ['#5f86b5', '#456690', '#d6e0c0'], ['#d9a24a', '#b07d2e'], ['#6f7f4a', '#4f5c33', '#f4dfb4'], ['#8a5a44', '#6b4030'], ['#b8567c', '#8a3a5a', '#f4efe4'],
];
const CROWD = [
  ...Array.from({ length: 12 }, (_, i) => [215 + i * 106, 716 + (i % 2) * 10, 0.62, i]),
  ...Array.from({ length: 11 }, (_, i) => [268 + i * 106, 768 + (i % 2) * 10, 0.74, i + 5]),
].filter(([x]) => x < 660 || x > 960); // room for Abraham and Isaac in front
export const Blessing = ({ label }) => {
  const [ref] = useScene((tl) => {
    tl.from('.y-sun', { y: 260, opacity: 0, duration: 1.6, ease: 'power2.out' }, 0)
      .from('.y-cross', { opacity: 0, duration: 1.2 }, 1.2)
      .from('.y-kin', { y: 70, opacity: 0, duration: 0.5, stagger: 0.035, ease: 'back.out(2)' }, 0.7)
      .from('.y-pair', { y: 160, opacity: 0, duration: 0.9, ease: 'back.out(1.4)' }, 0.5);
  });
  return (
    <Frame ref={ref} label={label}>
      <Sky id="y-sky" stops={[[0, '#1b2a6b'], [0.3, '#6a5a9c'], [0.5, '#f2ac7c'], [0.68, '#ffe2a0']]} />
      <Stars />
      <g className="y-sun">
        <g className="sl-spin" fill="#fff6d8" opacity="0.28">{Array.from({ length: 16 }, (_, i) => <path key={i} d="M800 470 L752 -620 H848Z" transform={`rotate(${i * 22.5} 800 470)`} />)}</g>
        <Glow id="y-glow" x={800} y={470} r={400} color="#fffbe8" opacity={0.95} /><circle cx="800" cy="470" r="118" fill="#fffaf0" />
      </g>
      <Layer depth={4}>
        <Paper d="M-120 640 C160 560 380 610 560 580 C680 560 740 520 800 520 C860 520 920 560 1040 580 C1220 610 1440 560 1720 640 V960 H-120Z" fill="#a9788a" />
        <path className="y-cross" d="M794 524 V424 H806 V524Z M766 448 H834 V460 H766Z" fill="#7a4a5c" />
      </Layer>
      <Layer depth={8}><Paper d="M-120 960 V640 C240 610 520 630 800 626 S1360 610 1720 640 V960Z" fill="#4c86bd" /><path d="M120 662 H420 M640 658 H980 M1160 664 H1500 M300 682 H560 M1020 682 H1260" stroke="#ffe9c0" strokeWidth="5" strokeLinecap="round" opacity="0.7" /></Layer>
      <Layer depth={13}>
        <Hill y={708} fill="#e6c78a" dip={20} />
        <g fill="#b9935a" opacity="0.7">{Array.from({ length: 70 }, (_, i) => <circle key={i} cx={(i * 331) % 1640 - 20} cy={740 + ((i * 47) % 100)} r="3" />)}</g>
        {CROWD.map(([x, y, s, n], i) => {
          const [robe, dark, scarf] = NATIONS[n % 12];
          return <At key={x} x={x} y={y} s={s} flip={x > 800}><g className="y-kin"><g className={i % 3 ? undefined : 'sl-cheer'} style={{ animationDelay: `${-i * 0.13}s` }}><Person robe={robe} dark={dark} scarf={scarf} beard={!scarf && n % 4 === 0} back={i % 2 ? 142 : 16} front={i % 2 ? -138 : -120} /></g></g></At>;
        })}
      </Layer>
      <Layer depth={22}>
        <Hill y={842} fill="#8a9a5a" />
        <g className="y-pair">
          <At x={735} y={870} s={1.45}><g className="sl-breathe"><Abraham back={16} front={-128} /></g></At>
          <At x={880} y={868} s={1.08}><g className="sl-breathe"><Isaac back={18} front={-136} /></g></At>
        </g>
      </Layer>
    </Frame>
  );
};
