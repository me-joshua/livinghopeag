import React from 'react';

/* Paper-cut building blocks for the Bible stories. Every figure is drawn facing right with its feet at 0,0.
   <At> positions a figure; GSAP only ever animates the groups inside it, so the two never fight. */

export const W = 1600;
export const H = 900;

const SKIN = '#b9764a';
const SKIN_D = '#9c5f3a';
const HAIR = '#2b1a14';

export const At = ({ x = 0, y = 0, s = 1, flip = false, children, ...rest }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} {...rest}>{children}</g>
);

/** A group that drifts with the pointer. Higher depth = closer to the viewer. */
export const Layer = ({ depth = 0, children }) => (
  <g className="sl-layer" style={{ '--depth': depth }}>{children}</g>
);

/** A cut-paper shape: its soft shadow falls on whatever sits behind it. */
export const Paper = ({ d, fill, lift = 9, className }) => (
  <g className={className}>
    <path d={d} fill="#000" opacity="0.2" transform={`translate(0 ${-lift})`} />
    <path d={d} fill={fill} />
  </g>
);

export const Sky = ({ id, stops }) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        {stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
      </linearGradient>
    </defs>
    <rect x="-60" y="-60" width={W + 120} height={H + 120} fill={`url(#${id})`} />
  </>
);

export const Glow = ({ id, x, y, r, color, opacity = 1, className }) => (
  <g className={className}>
    <defs>
      <radialGradient id={id}>
        <stop offset="0" stopColor={color} stopOpacity={opacity} />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

const STAR_POS = Array.from({ length: 46 }, (_, i) => [(i * 397) % 1600, (i * 211) % 400, 1.2 + ((i * 7) % 5) * 0.5]);
export const Stars = ({ opacity = 1 }) => (
  <g fill="#fff" opacity={opacity}>
    {STAR_POS.map(([x, y, r], i) => (
      <circle key={i} className="sl-twinkle" style={{ animationDelay: `${-(i % 9) * 0.6}s` }} cx={x} cy={y} r={r} />
    ))}
  </g>
);

export const Tent = ({ color = '#4468b8', dark = '#2b4684', flag }) => (
  <g>
    {flag && (
      <>
        <path d="M0-92V-134" stroke="#2a1b16" strokeWidth="4" />
        <path className="sl-flag" d="M2-134 L38-125 L2-114Z" fill={flag} />
      </>
    )}
    <path d="M0-96 L74 0 H-74Z" fill={color} />
    <path d="M0-96 L74 0 H26Z" fill={dark} opacity="0.65" />
    <path d="M0-64 L18 0 H-18Z" fill="#120c14" />
  </g>
);

/** Tiny background soldier. */
export const Soldier = ({ color = '#4468b8', trim = '#b9ccff', spear = true }) => (
  <g>
    {spear && <path d="M20 2V-104 M20-104 l-6 14 h12Z" stroke="#2a1b16" strokeWidth="3.5" fill="#d8dde8" />}
    <path d="M-12-28 L-13 0 H-3 L-1-28Z M2-28 L4 0 H14 L12-28Z" fill={SKIN_D} />
    <path d="M-15-66 Q0-74 15-66 L19-24 H-19Z" fill={color} />
    <circle cx="0" cy="-82" r="12" fill={SKIN} />
    <path d="M-14-82 A14 14 0 0 1 14-82 L14-78 H-14Z" fill={trim} />
    <circle cx="-9" cy="-45" r="15" fill={trim} />
    <circle cx="-9" cy="-45" r="8" fill={color} />
  </g>
);

export const Sheep = () => (
  <g>
    <path d="M-26-22V0 M-10-18V0 M14-18V0 M28-22V0" stroke="#3a2b2b" strokeWidth="7" strokeLinecap="round" />
    <g fill="#f4efe4">
      <circle cx="-30" cy="-40" r="19" /><circle cx="-14" cy="-54" r="21" /><circle cx="10" cy="-56" r="21" />
      <circle cx="28" cy="-42" r="19" /><circle cx="10" cy="-32" r="20" /><circle cx="-14" cy="-30" r="20" />
    </g>
    <path d="M-40-30 Q-20-14 6-16 T40-30 Q28-8 0-10 T-40-30Z" fill="#cfc5b4" />
    <ellipse cx="48" cy="-54" rx="14" ry="18" fill="#3a2b2b" transform="rotate(-24 48 -54)" />
    <ellipse cx="34" cy="-62" rx="10" ry="5" fill="#3a2b2b" transform="rotate(24 34 -62)" />
    <circle cx="42" cy="-72" r="9" fill="#f4efe4" />
    <circle cx="51" cy="-58" r="2.4" fill="#fff" />
  </g>
);

const Arm = ({ x, y, angle, sleeve, skin = SKIN, className, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className={className}>
      <g transform={`rotate(${angle})`}>
        <path d="M0 0V58" stroke={skin} strokeWidth="14" strokeLinecap="round" />
        <path d="M0-2V22" stroke={sleeve} strokeWidth="21" strokeLinecap="round" />
        {children && <g transform="translate(0 60)">{children}</g>}
      </g>
    </g>
  </g>
);

/** David. `back`/`front` are arm angles: 0 hangs down, -90 points forward, 180 straight up. */
export const David = ({ back = 14, front = -18, backItem, frontItem, bag = true, armour = false }) => (
  <g>
    <Arm x={17} y={-139} angle={front} sleeve="#cdbb98" skin={SKIN_D} className="david-front">{frontItem}</Arm>
    <path d="M-17-62 L-20-6 H-5 L-2-62Z" fill={SKIN_D} />
    <path d="M4-62 L7-6 H22 L20-62Z" fill={SKIN} />
    <path d="M-23-7 H0 Q3 1-2 1 H-23Z M4-7 H26 Q32 1 26 1 H4Z" fill="#5b3522" />
    <path d="M-26-148 Q0-160 26-148 C29-118 35-84 38-54 Q0-44-38-54 C-35-84-30-118-26-148Z" fill="#efe1c2" />
    <path d="M4-153 Q16-153 26-148 C29-118 35-84 38-54 Q27-50 14-49 C16-90 14-124 4-153Z" fill="#cdbb98" opacity="0.7" />
    <path d="M-37-62 Q0-52 37-62 L38-54 Q0-44-38-54Z" fill="#c8453c" />
    <path d="M-31-106 Q0-97 31-106 L32-95 Q0-86-32-95Z" fill="#8a4b2d" />
    {bag && (
      <g>
        <path d="M18-150 L-27-92" stroke="#6d3b22" strokeWidth="5" />
        <path d="M-44-96 H-14 Q-8-66-18-60 H-40 Q-50-66-44-96Z" fill="#7d4627" />
        <path d="M-45-96 H-13 L-18-80 Q-29-74-40-80Z" fill="#94572f" />
      </g>
    )}
    <path d="M-8-164 H9 V-146 Q0-140-8-146Z" fill={SKIN_D} />
    <circle cx="2" cy="-183" r="27" fill={SKIN} />
    <path d="M-26-174 C-36-206-14-222 4-218 C24-220 36-204 29-190 C20-200 8-200-4-197 C-10-190-12-180-16-170 C-20-166-25-168-26-174Z" fill={HAIR} />
    <path d="M-27-193 Q2-207 29-195 L29-188 Q2-200-27-186Z" fill="#c8453c" />
    <ellipse cx="-11" cy="-180" rx="5" ry="7" fill={SKIN_D} />
    <circle cx="11" cy="-183" r="3.1" fill="#1a0f0c" /><circle cx="22" cy="-183" r="2.8" fill="#1a0f0c" />
    <path d="M9-170 Q17-164 23-171" stroke="#5b2a1a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <circle cx="6" cy="-175" r="4.5" fill="#d98a62" opacity="0.6" />
    {armour && (
      <g className="david-armour">
        <path d="M-38-154 Q0-168 38-154 L44-74 Q0-58-44-74Z" fill="#b98a3e" />
        <path d="M6-162 Q24-160 38-154 L44-74 Q30-68 16-66Z" fill="#8c6328" opacity="0.7" />
        <path d="M-42-128 Q0-114 41-128 M-43-102 Q0-88 43-102" stroke="#7a5420" strokeWidth="4" fill="none" />
      </g>
    )}
    <Arm x={-20} y={-139} angle={back} sleeve="#efe1c2" className="david-back">{backItem}</Arm>
    {armour && (
      <g className="david-helmet">
        <path d="M-40-178 C-44-236 48-238 44-182 L36-182 Q2-196-28-176 L-30-158 H-40Z" fill="#d0a04d" />
        <path d="M-40-184 Q2-202 44-188 L44-180 Q2-194-40-174Z" fill="#8c6328" />
        <path d="M-12-224 Q2-250 22-222Z" fill="#c8453c" />
      </g>
    )}
  </g>
);

export const Staff = () => <path d="M0 78V-118 Q0-150 24-148 Q42-146 38-124" stroke="#6d3b22" strokeWidth="8" fill="none" strokeLinecap="round" />;

export const Saul = () => (
  <g>
    <path d="M-52-192 Q0-210 52-192 L74 0 H-74Z" fill="#5a2a6b" />
    <path d="M8-201 Q36-200 52-192 L74 0 H28Z" fill="#431d52" />
    <path d="M-16-200 H16 L22 0 H-22Z" fill="#d0a04d" />
    <path d="M-10-200 H10 L14 0 H-14Z" fill="#7b3c8f" />
    <path d="M50-182 C72-160 80-132 96-122" stroke="#5a2a6b" strokeWidth="30" strokeLinecap="round" fill="none" />
    <circle cx="104" cy="-118" r="12" fill={SKIN} />
    <path d="M-50-182 C-66-150-62-112-48-96" stroke="#6b3480" strokeWidth="30" strokeLinecap="round" fill="none" />
    <circle cx="-44" cy="-88" r="12" fill={SKIN} />
    <circle cx="2" cy="-234" r="32" fill={SKIN} />
    <path d="M-30-238 C-34-190-12-174 10-176 C32-180 38-204 34-230 C26-214 14-216 4-216 C-8-214-16-226-18-244Z" fill="#4a3a36" />
    <circle cx="11" cy="-238" r="3.4" fill="#1a0f0c" /><circle cx="24" cy="-238" r="3" fill="#1a0f0c" />
    <path d="M5-248 L15-246 M21-246 L30-249" stroke="#4a3a36" strokeWidth="4" strokeLinecap="round" />
    <path d="M-33-250 L-37-288 L-18-270 L0-296 L18-270 L38-288 L35-250 Q0-262-33-250Z" fill="#f0c25c" />
    <circle cx="0" cy="-268" r="5" fill="#c8453c" />
  </g>
);

/** Goliath: bronze helmet, scale armour, greaves and a spear like a weaver's beam (1 Samuel 17:4-7). */
export const Goliath = ({ id }) => (
  <g>
    <defs>
      <pattern id={`${id}-scale`} width="22" height="18" patternUnits="userSpaceOnUse">
        <rect width="22" height="18" fill="#9c6f31" />
        <path d="M0 0 Q11 19 22 0 M-11 9 Q0 28 11 9 M11 9 Q22 28 33 9" fill="#b98a3e" stroke="#70491c" strokeWidth="1.6" />
      </pattern>
    </defs>
    <path className="goliath-cape" d="M-78-362 C-118-250-128-130-112-46 L-40-60 L40-60 L62-350Z" fill="#6f1820" />
    <g className="goliath-spear">
      <path d="M128 4V-452" stroke="#4b2b1a" strokeWidth="13" strokeLinecap="round" />
      <path d="M128-540 L150-462 Q128-444 106-462Z" fill="#aeb7c8" />
      <path d="M128-540 L150-462 Q139-452 128-451Z" fill="#78839a" />
    </g>
    <path d="M78-336 C108-312 118-284 124-262" stroke={SKIN_D} strokeWidth="38" strokeLinecap="round" fill="none" />
    <path d="M-52-176 L-58-10 H-14 L-8-176Z" fill={SKIN_D} />
    <path d="M8-176 L12-10 H58 L54-176Z" fill={SKIN} />
    <path d="M-58-96 Q-36-110-12-96 L-15-16 H-58Z" fill="#9c6f31" /><path d="M10-96 Q34-112 58-96 L58-16 H12Z" fill="#c2934a" />
    <path d="M-64-16 H-8 Q-2 1-10 1 H-64Z M6-16 H62 Q80 1 68 1 H6Z" fill="#3d2318" />
    <path d="M-70-226 H70 L80-146 H-80Z" fill="#5b2a1a" />
    <path d="M-50-224 L-56-148 M-26-224 L-29-148 M0-224V-148 M26-224 L29-148 M50-224 L56-148" stroke="#3a1a10" strokeWidth="5" />
    <path d="M-98-352 Q0-386 98-352 C96-300 82-252 72-212 Q0-194-72-212 C-82-252-96-300-98-352Z" fill={`url(#${id}-scale)`} />
    <path d="M20-370 Q66-366 98-352 C96-300 82-252 72-212 Q52-205 30-202 C48-256 44-316 20-370Z" fill="#3d2210" opacity="0.32" />
    <path d="M-74-226 Q0-206 74-226 L72-206 Q0-186-72-206Z" fill="#3d2318" />
    <path d="M-20-392 H26 V-362 Q4-350-20-362Z" fill={SKIN_D} />
    <path d="M-34-432 C-34-372 46-366 48-428Z" fill={SKIN} />
    <path d="M-34-424 C-34-358 2-334 24-340 C46-346 54-384 48-412 C38-398 26-400 14-398 C0-396-16-400-20-426Z" fill="#231410" />
    <path d="M12-389 Q24-394 37-388" stroke="#7c3a2a" strokeWidth="4" fill="none" strokeLinecap="round" />
    <circle cx="18" cy="-416" r="4" fill="#120806" /><circle cx="37" cy="-416" r="3.6" fill="#120806" />
    <path d="M8-430 L24-424 M33-424 L46-430" stroke="#231410" strokeWidth="6" strokeLinecap="round" />
    <path d="M-42-404 L-40-438 C-42-492 56-492 54-436 Q8-450-22-432 L-24-398Z" fill="#c2934a" />
    <path d="M-40-440 Q8-462 54-442 L54-432 Q8-448-40-426Z" fill="#7a5420" />
    <path d="M-52-446 C-62-516 26-540 46-478 C22-500-18-494-30-450Z" fill="#b5272d" />
    <path d="M-82-340 C-108-306-112-274-104-244" stroke={SKIN} strokeWidth="40" strokeLinecap="round" fill="none" />
    <g>
      <circle cx="-98" cy="-230" r="68" fill="#5c3a16" /><circle cx="-98" cy="-230" r="60" fill="#c2934a" />
      <circle cx="-98" cy="-230" r="42" fill="#9c6f31" /><circle cx="-98" cy="-230" r="17" fill="#e2bb6f" />
    </g>
  </g>
);

export const Birds = () => (
  <g className="sl-birds" fill="none" stroke="#3b1d33" strokeWidth="5" strokeLinecap="round">
    <path d="M0 0 q14-16 26 0 q14-16 26 0" /><path d="M70-34 q11-13 21 0 q11-13 21 0" /><path d="M96 24 q10-11 18 0 q10-11 18 0" />
  </g>
);
