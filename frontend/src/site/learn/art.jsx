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

/* ------------------------------- Noah's Ark ------------------------------- */

const WOOL = '#f1f1ee';

/** Noah: teal robe, cream cloak and a long white beard. Arm angles work like David's. */
export const Noah = ({ back = 14, front = -18, backItem, frontItem, frontClass }) => (
  <g>
    <Arm x={18} y={-141} angle={front} sleeve="#1f6a68" skin={SKIN_D} className={frontClass}>{frontItem}</Arm>
    <path d="M-24-9 H0 Q4 1-2 1 H-24Z M6-9 H28 Q35 1 28 1 H6Z" fill="#5b3522" />
    <path d="M-28-150 Q0-163 28-150 C33-110 40-50 43-9 Q0 3-43-9 C-40-50-33-110-28-150Z" fill="#2f8f88" />
    <path d="M6-156 Q18-155 28-150 C33-110 40-50 43-9 Q30-4 16-3 C21-60 18-112 6-156Z" fill="#1f6a68" opacity="0.75" />
    <path d="M-42-22 Q0-10 42-22 L43-9 Q0 3-43-9Z" fill="#f0c25c" />
    <path d="M-29-151 Q-14-159 1-157 C-2-116-12-58-17-5 Q-32-5-43-9 C-40-50-33-110-29-151Z" fill="#efe1c2" />
    <path d="M-34-104 Q0-95 34-104 L35-91 Q0-82-35-91Z" fill="#8a4b2d" />
    <path d="M-8-166 H10 V-148 H-8Z" fill={SKIN_D} />
    <circle cx="2" cy="-186" r="27" fill={SKIN} />
    <path d="M-27-172 C-38-208-16-226 4-221 C24-224 37-208 30-193 C20-204 8-205-4-201 C-10-193-11-182-14-170 C-19-164-26-166-27-172Z" fill={WOOL} />
    <path d="M-15-180 C-18-142-2-116 15-114 C31-120 35-152 29-178 C25-169 19-172 13-170 C4-169-8-168-15-180Z" fill={WOOL} />
    <path d="M14-114 C31-120 35-152 29-178 C26-172 23-171 20-171 C25-150 22-128 14-114Z" fill="#cfd3da" />
    <ellipse cx="-11" cy="-185" rx="5" ry="7" fill={SKIN_D} />
    <circle cx="11" cy="-187" r="3.1" fill="#1a0f0c" /><circle cx="22" cy="-187" r="2.8" fill="#1a0f0c" />
    <path d="M6-196 L14-197 M19-197 L26-195" stroke={WOOL} strokeWidth="4" strokeLinecap="round" />
    <path d="M10-166 Q17-160 23-167" stroke="#7c3a2a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <Arm x={-20} y={-141} angle={back} sleeve="#efe1c2">{backItem}</Arm>
  </g>
);

/** Anyone else in Bible-time clothes. `scarf` gives a head covering, `beard` a short beard. */
export const Person = ({ robe = '#8a5a44', dark = '#6b4030', scarf, beard = false, angry = false, back = 14, front = -18, frontItem, frontClass }) => (
  <g>
    <Arm x={16} y={-132} angle={front} sleeve={dark} skin={SKIN_D} className={frontClass}>{frontItem}</Arm>
    <path d="M-22-8 H0 Q3 1-2 1 H-22Z M5-8 H25 Q31 1 25 1 H5Z" fill="#4b2b1a" />
    <path d="M-25-141 Q0-153 25-141 C30-100 36-46 38-9 Q0 2-38-9 C-36-46-30-100-25-141Z" fill={robe} />
    <path d="M5-147 Q16-146 25-141 C30-100 36-46 38-9 Q27-4 14-4 C19-60 16-104 5-147Z" fill={dark} opacity="0.7" />
    <path d="M-30-97 Q0-88 30-97 L31-86 Q0-77-31-86Z" fill={scarf || '#d8b27a'} />
    <path d="M-8-156 H9 V-140 H-8Z" fill={SKIN_D} />
    {scarf && <path d="M-29-176 C-34-212 34-214 30-178 C26-150 24-136 22-130 Q-6-120-34-132 C-28-146-28-160-29-176Z" fill={scarf} />}
    <circle cx="3" cy="-175" r={scarf ? 22 : 25} fill={SKIN} />
    {!scarf && <path d="M-23-166 C-34-198-12-212 5-208 C24-210 34-196 28-183 C18-192 8-192-3-188 C-9-181-10-172-13-162 C-18-158-22-160-23-166Z" fill={HAIR} />}
    {beard && <path d="M-11-170 C-12-146 4-138 14-140 C26-143 30-158 27-170 C21-161 4-160-11-170Z" fill={HAIR} />}
    <circle cx="11" cy="-177" r="2.9" fill="#1a0f0c" /><circle cx="21" cy="-177" r="2.6" fill="#1a0f0c" />
    {angry
      ? <path d="M6-187 L14-183 M18-183 L26-187 M10-162 Q16-167 22-162" stroke="#1a0f0c" strokeWidth="3" fill="none" strokeLinecap="round" />
      : <path d="M10-165 Q16-160 22-166" stroke="#5b2a1a" strokeWidth="2.6" fill="none" strokeLinecap="round" />}
    <Arm x={-18} y={-132} angle={back} sleeve={robe} />
  </g>
);

export const Hammer = () => (
  <g><path d="M-14 0H50" stroke="#c99a5c" strokeWidth="8" strokeLinecap="round" /><path d="M40-19 H60 V21 H40Z" fill="#6d7688" /><path d="M51-19 H60 V21 H51Z" fill="#4c5466" /></g>
);

/* The ark is drawn from the side, 880 wide, with the middle of its floor at 0,0. */
const HULL = 'M-440-214 C-404-192-372-184-330-182 H330 C372-184 404-192 440-214 C432-112 384-16 296 0 H-296 C-384-16-432-112-440-214Z';
const ROW = 43;
export const arkRowY = (i) => -ROW * (i + 0.5);

/** One row of hull planks; row 0 is the lowest. Must sit inside <ArkHull>. */
export const ArkRow = ({ i }) => {
  const top = -ROW * (i + 1);
  return (
    <g>
      <rect x="-450" y={top} width="900" height={ROW + 1} fill={['#74401f', '#834a28', '#7a4423', '#8c522d', '#965a33'][i]} />
      <path d={`M-450 ${top + 2} H450`} stroke="#b9794a" strokeWidth="3" opacity="0.55" />
      {[-330, -190, -60, 90, 230, 360].map((x) => <path key={x} d={`M${x + (i % 2) * 62} ${top} v${ROW}`} stroke="#4b2715" strokeWidth="3.5" opacity="0.7" />)}
    </g>
  );
};

export const ArkHull = ({ id, children }) => (
  <g>
    <defs><clipPath id={`${id}-hull`}><path d={HULL} /></clipPath></defs>
    <g clipPath={`url(#${id}-hull)`}>
      <path d={HULL} fill="#3a2016" />
      {[-360, -270, -180, -90, 0, 90, 180, 270, 360].map((x) => <path key={x} d={`M${x} -220 Q${x * 0.98} -60 ${x * 0.72} 10`} stroke="#a0683c" strokeWidth="13" fill="none" />)}
      {children}
      <path d="M-450-30 C-200-4 200-4 450-30 V20 H-450Z" fill="#1d0f0a" opacity="0.35" />
    </g>
    <path d="M-440-214 C-404-192-372-184-330-182 H330 C372-184 404-192 440-214" fill="none" stroke="#5b3522" strokeWidth="13" strokeLinecap="round" />
  </g>
);

export const ArkHouse = () => (
  <g>
    <path d="M-286-290 H286 V-184 H-286Z" fill="#b0713f" />
    <path d="M-286-290 H286 V-268 H-286Z" fill="#3a2016" opacity="0.45" />
    {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${-264 + i * 44} -290 V-184`} stroke="#7d4a27" strokeWidth="3" opacity="0.7" />)}
    {[-242, -154, -66, 22, 110, 198].map((x) => (
      <g key={x}><rect x={x - 6} y="-260" width="56" height="46" rx="4" fill="#4b2715" /><rect x={x} y="-254" width="44" height="34" rx="2" fill="#ffd58a" /><path d={`M${x + 22} -254 v34`} stroke="#4b2715" strokeWidth="4" /></g>
    ))}
    <path d="M-330-284 L-272-344 H272 L330-284Z" fill="#000" opacity="0.2" transform="translate(0 10)" />
    <path d="M-330-284 L-272-344 H272 L330-284Z" fill="#6d3b22" />
    <path d="M-308-306 H308 M-290-325 H290" stroke="#4b2715" strokeWidth="3" opacity="0.8" />
  </g>
);

export const ArkDoorway = ({ children }) => (
  <g>
    <path d="M-66-166 H66 V-12 H-66Z" fill="#4b2715" /><path d="M-56-156 H56 V-12 H-56Z" fill="#ffcf7a" /><path d="M-56-156 H56 L30-120 H-30Z" fill="#c98a3f" />
    {children}
  </g>
);
export const ArkDoor = () => (
  <g>
    <path d="M-58-158 H58 V-12 H-58Z" fill="#a0602f" />
    <path d="M-29-158 V-12 M0-158 V-12 M29-158 V-12" stroke="#6d3b22" strokeWidth="3" />
    <path d="M-58-134 H58 V-118 H-58Z M-58-52 H58 V-36 H-58Z" fill="#6d3b22" />
  </g>
);
export const ArkRamp = () => (
  <g>
    <path d="M-56-12 H56 L94 74 H-94Z" fill="#000" opacity="0.2" transform="translate(0 8)" />
    <path d="M-56-12 H56 L94 74 H-94Z" fill="#b0713f" />
    <path d="M-62 4 H62 M-70 22 H70 M-79 42 H79 M-88 62 H88" stroke="#6d3b22" strokeWidth="5" />
  </g>
);

/** The finished ark. */
export const Ark = ({ id, door = <ArkDoor /> }) => (
  <g>
    <ArkHouse />
    <ArkHull id={id}>{[0, 1, 2, 3, 4].map((i) => <ArkRow key={i} i={i} />)}</ArkHull>
    {door}
  </g>
);

export const Elephant = ({ tusks = true }) => (
  <g>
    <path d="M-74-104 Q-90-80-84-56" stroke="#6d7a92" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M-40-60 H-16 V0 H-40Z M34-60 H58 V0 H34Z" fill="#6d7a92" />
    <path d="M-76-92 C-78-142-30-150 0-148 C40-148 66-130 64-84 C62-50 40-44 0-44 C-50-44-74-50-76-92Z" fill="#94a1b8" />
    <path d="M-68-66 H-42 V0 H-68Z M6-60 H32 V0 H6Z" fill="#94a1b8" />
    <path d="M-68-8 H-42 V0 H-68Z M6-8 H32 V0 H6Z M-40-8 H-16 V0 H-40Z M34-8 H58 V0 H34Z" fill="#dfe4ee" opacity="0.7" />
    <path d="M86-116 C112-92 110-58 102-34 Q98-16 116-18" stroke="#94a1b8" strokeWidth="19" fill="none" strokeLinecap="round" />
    <circle cx="68" cy="-122" r="36" fill="#94a1b8" />
    {tusks && <path d="M84-92 Q98-76 116-88" stroke="#fff8e6" strokeWidth="8" fill="none" strokeLinecap="round" />}
    <path d="M56-152 C22-160 12-128 22-98 C30-76 56-86 60-108 C62-124 62-140 56-152Z" fill="#7b88a1" />
    <circle cx="82" cy="-128" r="3.6" fill="#1a1620" />
  </g>
);

export const Giraffe = () => (
  <g>
    <path d="M-50-134 Q-66-108-60-82" stroke="#b56f28" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M-24-104 L-22 0 M26-104 L24 0" stroke="#c98a35" strokeWidth="11" />
    <path d="M-42-110 L-45 0 M42-112 L45 0" stroke="#efb54c" strokeWidth="12" />
    <path d="M-55-128 C-54-158-6-152 18-166 C36-190 46-222 54-256 L80-250 C76-204 70-152 54-110 C44-88-50-84-55-128Z" fill="#efb54c" />
    <path d="M-42-134 l16-8 12 12-8 16-18-2Z M-8-144 l18-6 8 16-14 14-14-8Z M-18-110 l18-4 6 12-20 4Z M26-136 l14-12 10 14-10 18-14-6Z M38-176 l12-12 10 12-8 16-12-2Z M50-214 l10-10 10 10-6 16-12-2Z M18-110 l14 0 4 10-16 4Z" fill="#b56f28" />
    <path d="M66-262 V-284 M78-262 V-284" stroke="#b56f28" strokeWidth="5" /><circle cx="66" cy="-286" r="5" fill="#6d3b22" /><circle cx="78" cy="-286" r="5" fill="#6d3b22" />
    <path d="M56-262 L38-270 L52-252Z" fill="#c98a35" />
    <path d="M52-250 C50-272 78-272 92-262 C110-256 118-250 116-240 C112-230 92-232 78-234 C62-234 54-240 52-250Z" fill="#efb54c" />
    <path d="M100-257 C112-254 118-248 116-240 C113-232 104-232 98-233Z" fill="#d99a4a" />
    <circle cx="80" cy="-255" r="3.4" fill="#1a0f0c" />
  </g>
);

/** A standing lion. `roar` opens its mouth. */
export const Lion = ({ mane = true, roar = false }) => (
  <g>
    <path d="M-46-50 C-72-56-74-80-66-92" stroke="#d99a4a" strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="-65" cy="-94" r="8" fill="#8a4b2d" />
    <path d="M-30-30 V-4 M20-30 V-4" stroke="#b97c36" strokeWidth="13" strokeLinecap="round" />
    <path d="M-50-46 C-50-72-10-72 20-70 C44-66 44-30 24-26 C0-22-50-18-50-46Z" fill="#e0a552" />
    <path d="M-42-34 V-4 M32-34 V-4" stroke="#e0a552" strokeWidth="14" strokeLinecap="round" />
    {mane && <path d="M40-112 C60-116 74-104 76-90 C84-74 74-56 60-50 C44-40 22-46 14-60 C6-76 10-92 20-102 C26-110 34-112 40-112Z" fill="#9c4f24" />}
    <circle cx="30" cy="-98" r="7" fill="#c98a35" /><circle cx="55" cy="-101" r="7" fill="#c98a35" />
    <circle cx="45" cy="-80" r="23" fill="#e9b565" />
    <ellipse cx="54" cy="-71" rx="12" ry="9" fill="#f7dcab" />
    {roar && (
      <g>
        <path d="M42-70 Q56-63 70-70 C68-49 46-48 42-70Z" fill="#5b1a1a" />
        <path d="M46-68 L49-61 L52-67Z M60-67 L63-61 L66-68Z" fill="#fff" />
        <path d="M37-92 L47-88 M55-88 L65-92" stroke="#5b2a1a" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    )}
    <path d="M50-78 H62 L56-71Z" fill="#5b2a1a" />
    <circle cx="43" cy="-85" r="2.8" fill="#1a0f0c" /><circle cx="60" cy="-85" r="2.6" fill="#1a0f0c" />
  </g>
);

/** A lion lying down, head on its paws, eyes shut. */
export const LionRest = ({ mane = true }) => (
  <g>
    <path d="M-52-10 C-84-8-92 0-74 0" stroke="#d99a4a" strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="-76" cy="-2" r="8" fill="#8a4b2d" />
    <path d="M-62 0 C-68-34-38-50 0-48 C36-48 52-30 54 0Z" fill="#e0a552" />
    <path d="M-58 0 C-62-28-32-36-18-20 C-12-10-18 0-24 0Z" fill="#c98a35" />
    <path d="M26-14 H92 Q100-14 100-7 Q100 0 92 0 H26Z" fill="#e9b565" /><path d="M80-14 V0 M88-14 V0" stroke="#c98a35" strokeWidth="2.4" />
    {mane && <path d="M68-90 C96-92 110-68 108-46 C106-22 90-12 68-12 C44-12 30-26 30-48 C30-70 44-88 68-90Z" fill="#9c4f24" />}
    <circle cx="53" cy="-68" r="7" fill="#c98a35" /><circle cx="81" cy="-70" r="7" fill="#c98a35" />
    <circle cx="68" cy="-48" r="23" fill="#e9b565" />
    <ellipse cx="78" cy="-38" rx="12" ry="9" fill="#f7dcab" /><path d="M74-45 H86 L80-38Z" fill="#5b2a1a" />
    <path d="M59-53 q5 5 10 0 M74-54 q5 5 10 0" stroke="#1a0f0c" strokeWidth="2.8" fill="none" strokeLinecap="round" />
  </g>
);

/* ---------------------------------- Daniel --------------------------------- */

const GREY = '#d3cdc3';
const SCARLET = '#b8323a';
const SCARLET_D = '#8a2230';

/** A bent arm for praying: shoulder, elbow and hand as [x, y]. */
const PrayArm = ({ from, elbow, hand, sleeve, skin }) => (
  <g fill="none" strokeLinecap="round">
    <path d={`M${elbow[0]} ${elbow[1]} L${hand[0]} ${hand[1]}`} stroke={skin} strokeWidth="13" />
    <path d={`M${from[0]} ${from[1]} L${elbow[0]} ${elbow[1]} L${(elbow[0] * 2 + hand[0]) / 3} ${(elbow[1] * 2 + hand[1]) / 3}`} stroke={sleeve} strokeWidth="20" strokeLinejoin="round" />
  </g>
);

/** Daniel's body above the waist. `long` lets the robe fall to the ground; `pray` joins his hands and shuts his eyes. */
const DanielTop = ({ back, front, backItem, frontItem, long, pray }) => (
  <g>
    {pray
      ? <PrayArm from={[16, -140]} elbow={[40, -104]} hand={[52, -150]} sleeve={SCARLET_D} skin={SKIN_D} />
      : <Arm x={18} y={-141} angle={front} sleeve={SCARLET_D} skin={SKIN_D}>{frontItem}</Arm>}
    {long
      ? <path d="M-28-150 Q0-163 28-150 C33-110 40-50 43-9 Q0 3-43-9 C-40-50-33-110-28-150Z" fill={SCARLET} />
      : <path d="M-28-150 Q0-163 28-150 C31-128 33-108 35-84 Q0-74-35-84 C-33-108-31-128-28-150Z" fill={SCARLET} />}
    {long
      ? <path d="M6-156 Q18-155 28-150 C33-110 40-50 43-9 Q30-4 16-3 C21-60 18-112 6-156Z" fill={SCARLET_D} opacity="0.75" />
      : <path d="M6-156 Q18-155 28-150 C31-128 33-108 35-84 Q26-78 16-77 C19-110 16-130 6-156Z" fill={SCARLET_D} opacity="0.75" />}
    <path d="M-34-104 Q0-95 34-104 L35-91 Q0-82-35-91Z" fill="#efe1c2" />
    <path d="M-14-152 Q2-118 20-152" stroke="#f0c25c" strokeWidth="4" fill="none" /><circle cx="3" cy="-133" r="7" fill="#f0c25c" />
    <path d="M-8-166 H10 V-148 H-8Z" fill={SKIN_D} />
    <circle cx="2" cy="-186" r="27" fill={SKIN} />
    <path d="M-27-172 C-38-208-16-226 4-221 C24-224 37-208 30-193 C20-204 8-205-4-201 C-10-193-11-182-14-170 C-19-164-26-166-27-172Z" fill={GREY} />
    <path d="M-14-178 C-16-152-2-140 13-140 C27-143 32-160 29-178 C23-170 13-170 7-170 C-1-170-9-172-14-178Z" fill={GREY} />
    <ellipse cx="-11" cy="-185" rx="5" ry="7" fill={SKIN_D} />
    {pray
      ? <path d="M7-186 q4 4 8 0 M18-186 q4 4 8 0" stroke="#1a0f0c" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      : <g fill="#1a0f0c"><circle cx="11" cy="-187" r="3.1" /><circle cx="22" cy="-187" r="2.8" /></g>}
    <path d="M6-196 L14-197 M19-197 L26-195" stroke={GREY} strokeWidth="4" strokeLinecap="round" />
    <path d="M10-163 Q17-157 23-164" stroke="#7c3a2a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    {pray
      ? (
        <g>
          <PrayArm from={[-16, -140]} elbow={[18, -100]} hand={[48, -146]} sleeve={SCARLET} skin={SKIN} />
          <ellipse cx="52" cy="-156" rx="7" ry="14" fill={SKIN} transform="rotate(12 52 -156)" />
        </g>
      )
      : <Arm x={-20} y={-141} angle={back} sleeve={SCARLET}>{backItem}</Arm>}
  </g>
);

/** Daniel, now an old man: grey hair and beard, scarlet robe and the gold chain of Daniel 5:29.
    `kneel` puts him on his knees with his hands joined in prayer. Arm angles work like David's. */
export const Daniel = ({ back = 14, front = -18, backItem, frontItem, kneel = false }) => (kneel ? (
  <g>
    <path d="M-78 1 Q-76-12-60-14 L-50 1Z" fill="#5b3522" />
    <path d="M-34-50 Q-6-58 22-50 C50-48 74-38 80-18 C84-5 78 1 68 1 H-50 C-62 1-64-10-58-22 C-52-36-44-46-34-50Z" fill={SCARLET} />
    <path d="M4-48 C34-48 62-40 72-22 C64-30 40-34 14-32Z" fill={SCARLET_D} opacity="0.5" />
    <path d="M-50 1 C-60 1-64-10-58-22 C-52-34-44-42-36-46 C-46-30-48-14-40 1Z" fill={SCARLET_D} opacity="0.5" />
    <g transform="translate(0 50)"><DanielTop pray /></g>
  </g>
) : (
  <g>
    <path d="M-24-9 H0 Q4 1-2 1 H-24Z M6-9 H28 Q35 1 28 1 H6Z" fill="#5b3522" />
    <DanielTop long back={back} front={front} backItem={backItem} frontItem={frontItem} />
  </g>
));

/** King Darius the Mede: blue and gold robe, tall crown, long curled beard. */
export const Darius = ({ back = 14, front = -18, backItem, frontItem }) => (
  <g>
    <Arm x={18} y={-141} angle={front} sleeve="#22397a" skin={SKIN_D}>{frontItem}</Arm>
    <path d="M-24-9 H0 Q4 1-2 1 H-24Z M6-9 H28 Q35 1 28 1 H6Z" fill="#3d2318" />
    <path d="M-30-150 Q0-164 30-150 C36-104 44-48 48-6 Q0 6-48-6 C-44-48-36-104-30-150Z" fill="#2f55b0" />
    <path d="M6-157 Q20-156 30-150 C36-104 44-48 48-6 Q34 0 18 1 C22-58 18-112 6-157Z" fill="#22397a" opacity="0.75" />
    <path d="M-5-156 H7 L9 2 H-7Z" fill="#f0c25c" />
    <path d="M-47-20 Q0-8 47-20 L48-6 Q0 6-48-6Z" fill="#f0c25c" />
    <path d="M-35-104 Q0-95 35-104 L36-90 Q0-81-36-90Z" fill="#c8453c" />
    <path d="M-8-166 H10 V-148 H-8Z" fill={SKIN_D} />
    <path d="M-31-198 C-40-170-35-146-20-138 C-10-148-6-166-4-182Z" fill={HAIR} />
    <circle cx="2" cy="-186" r="27" fill={SKIN} />
    <path d="M-16-180 C-18-150-10-124 7-120 C23-120 31-136 31-152 C31-164 31-172 29-180 C23-171 13-171 7-171 C-3-171-11-173-16-180Z" fill={HAIR} />
    <path d="M-8-150 H24 M-6-136 H22" stroke="#4a3028" strokeWidth="3" />
    <ellipse cx="-11" cy="-185" rx="5" ry="7" fill={SKIN_D} />
    <circle cx="11" cy="-189" r="3.1" fill="#1a0f0c" /><circle cx="22" cy="-189" r="2.8" fill="#1a0f0c" />
    <path d="M6-198 L15-199 M19-199 L27-197" stroke={HAIR} strokeWidth="4" strokeLinecap="round" />
    <path d="M10-166 Q17-161 23-166" stroke="#d98a62" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <path d="M-25-204 L-28-250 L-18-240 L-8-254 L2-240 L12-254 L22-240 L32-250 L29-204 Q2-212-25-204Z" fill="#f0c25c" />
    <path d="M-26-220 Q2-228 30-220 L30-210 Q2-218-26-210Z" fill="#c2934a" /><circle cx="2" cy="-234" r="5" fill="#c8453c" />
    <Arm x={-20} y={-141} angle={back} sleeve="#2f55b0">{backItem}</Arm>
  </g>
);

/* ------------------------------ Paul and Silas ----------------------------- */

const LONG_ROBE = 'M-28-150 Q0-163 28-150 C33-110 40-50 43-9 Q0 3-43-9 C-40-50-33-110-28-150Z';
const LONG_SHADE = 'M6-156 Q18-155 28-150 C33-110 40-50 43-9 Q30-4 16-3 C21-60 18-112 6-156Z';
const SHORT_ROBE = 'M-28-150 Q0-163 28-150 C31-128 33-108 35-84 Q0-74-35-84 C-33-108-31-128-28-150Z';
const SHORT_SHADE = 'M6-156 Q18-155 28-150 C31-128 33-108 35-84 Q26-78 16-77 C19-110 16-130 6-156Z';
const FULL_HAIR = 'M-27-172 C-38-208-16-226 4-221 C24-224 37-208 30-193 C20-204 8-205-4-201 C-10-193-11-182-14-170 C-19-164-26-166-27-172Z';
const BEARD = 'M-14-178 C-16-152-2-140 13-140 C27-143 32-160 29-178 C23-170 13-170 7-170 C-1-170-9-172-14-178Z';

/** Everything above the waist. `hold` is carried at the chest, under the near arm. `mouth` is smile, line, sing (wide open) or oh (surprised); `shut` closes the eyes. */
const Top = ({ look, long, back, front, backItem, frontItem, hold, mouth = 'smile', shut = false }) => (
  <g>
    <Arm x={18} y={-141} angle={front} sleeve={look.dark} skin={SKIN_D}>{frontItem}</Arm>
    <path d={long ? LONG_ROBE : SHORT_ROBE} fill={look.robe} />
    <path d={long ? LONG_SHADE : SHORT_SHADE} fill={look.dark} opacity="0.75" />
    <path d="M-34-104 Q0-95 34-104 L35-91 Q0-82-35-91Z" fill={look.sash} />
    {look.belt}
    <path d="M-8-166 H10 V-148 H-8Z" fill={SKIN_D} />
    <circle cx="2" cy="-186" r="27" fill={SKIN} />
    {look.hair}
    {!look.covered && <ellipse cx="-11" cy="-185" rx="5" ry="7" fill={SKIN_D} />}
    {shut
      ? <path d="M7-187 q4 4 8 0 M18-187 q4 4 8 0" stroke="#1a0f0c" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      : <g fill="#1a0f0c"><circle cx="11" cy="-187" r="3.1" /><circle cx="22" cy="-187" r="2.8" /></g>}
    <path d="M6-196 L14-197 M19-197 L26-195" stroke={look.brow} strokeWidth="4" strokeLinecap="round" />
    {mouth === 'sing' && <ellipse cx="17" cy="-163" rx="6" ry="7.5" fill="#5b1a1a" />}
    {mouth === 'oh' && <ellipse cx="17" cy="-164" rx="4" ry="5" fill="#5b1a1a" />}
    {mouth === 'line' && <path d="M11-163 H23" stroke="#7c3a2a" strokeWidth="2.6" strokeLinecap="round" />}
    {mouth === 'smile' && <path d="M10-164 Q17-158 23-165" stroke="#7c3a2a" strokeWidth="2.6" fill="none" strokeLinecap="round" />}
    {hold}
    <Arm x={-20} y={-141} angle={back} sleeve={look.robe}>{backItem}</Arm>
  </g>
);

/** One body, three poses. `stand` has its feet at 0,0; `sit` sits on the floor at 0,0 with the legs straight out,
    ankles at about 118,-16; `kneel` kneels with the knee at about 70,0. */
const Figure = ({ look, pose = 'stand', ...top }) => {
  if (pose === 'sit') {
    return (
      <g>
        <path d="M74-22 L120-18 M70-12 L118-10" stroke={SKIN_D} strokeWidth="13" strokeLinecap="round" />
        <path d="M116-30 Q128-36 132-22 L132-4 Q122 0 114-6Z" fill="#5b3522" />
        <path d="M-38 0 C-42-26-34-44-16-48 Q24-52 66-42 C82-38 86-16 78 0Z" fill={look.robe} />
        <path d="M-38 0 C-40-10-38-18-34-24 Q20-14 82-10 C82-4 80-2 78 0Z" fill={look.dark} opacity="0.6" />
        <g transform="translate(0 74)"><Top look={look} {...top} /></g>
      </g>
    );
  }
  if (pose === 'kneel') {
    return (
      <g>
        <path d="M-78 1 Q-76-12-60-14 L-50 1Z" fill="#5b3522" />
        <path d="M-34-50 Q-6-58 22-50 C50-48 74-38 80-18 C84-5 78 1 68 1 H-50 C-62 1-64-10-58-22 C-52-36-44-46-34-50Z" fill={look.robe} />
        <path d="M4-48 C34-48 62-40 72-22 C64-30 40-34 14-32Z" fill={look.dark} opacity="0.5" />
        <g transform="translate(0 50)"><Top look={look} {...top} /></g>
      </g>
    );
  }
  return (
    <g>
      <path d="M-24-9 H0 Q4 1-2 1 H-24Z M6-9 H28 Q35 1 28 1 H6Z" fill="#5b3522" />
      <Top look={look} long {...top} />
    </g>
  );
};

const PAUL_LOOK = {
  robe: '#c9862f', dark: '#9a6020', sash: '#2f5a48', brow: '#3b2a22',
  hair: (
    <g fill="#3b2a22">
      <path d="M-27-174 C-32-192-24-204-12-209 C-13-198-11-188-8-180 C-12-172-18-166-22-164 C-25-166-27-169-27-174Z" />
      <path d={BEARD} />
    </g>
  ),
};
const SILAS_LOOK = {
  robe: '#3f72b8', dark: '#2a5290', sash: '#efe1c2', brow: HAIR,
  hair: <path d={FULL_HAIR} fill={HAIR} />,
};
const JAILER_LOOK = {
  robe: '#8f2f3d', dark: '#6a1f2c', sash: '#4b2b1a', brow: HAIR,
  hair: <g fill={HAIR}><path d="M-27-176 C-36-206-12-220 6-216 C24-218 34-206 30-194 C20-200 8-201-4-198 C-10-190-12-182-15-174 C-20-170-26-170-27-176Z" /><path d="M-12-176 C-12-154 2-146 13-146 C25-148 30-162 28-176 C22-168 6-166-12-176Z" opacity="0.85" /></g>,
  belt: (
    <g fill="none" stroke="#c2934a" strokeWidth="4">
      <circle cx="24" cy="-80" r="10" />
      <path d="M18-72 V-50 M18-56 H25 M18-50 H24 M30-72 V-54 M30-58 H36" strokeLinecap="round" />
    </g>
  ),
};

/** Paul: mustard robe, green sash, bald on top with a dark beard. Arm angles work like David's. */
export const Paul = (props) => <Figure look={PAUL_LOOK} {...props} />;
/** Silas: blue robe, cream sash, thick dark hair. */
export const Silas = (props) => <Figure look={SILAS_LOOK} {...props} />;
/** The Philippian jailer: dark red robe, short beard and a ring of keys on his belt. */
export const Jailer = (props) => <Figure look={JAILER_LOOK} {...props} />;

/* --------------------------- Abraham and his family ------------------------- */

const ABRAHAM_LOOK = {
  robe: '#c4622d', dark: '#94451d', sash: '#efe1c2', brow: WOOL, covered: true,
  hair: (
    <g>
      <path d="M-12-178 C-15-146-2-124 14-123 C30-129 34-156 29-178 C25-169 19-172 13-170 C4-169-6-168-12-178Z" fill={WOOL} />
      <path d="M-32-138 C-42-206-20-228 4-224 C28-226 38-210 32-195 C20-204 6-205-4-200 C-11-188-11-168-7-140 C-14-128-28-128-32-138Z" fill="#efe1c2" />
      <path d="M-32-138 C-36-168-34-190-28-204 C-22-180-20-156-18-131 C-24-129-30-132-32-138Z" fill="#cdbb98" />
      <path d="M-31-198 Q0-216 34-203 L33-194 Q2-206-32-187Z" fill="#33508f" />
    </g>
  ),
};
const SARAH_LOOK = {
  robe: '#a8506a', dark: '#7d364c', sash: '#f0c25c', brow: '#d3cdc3', covered: true,
  hair: (
    <g>
      <path d="M-6-196 C4-208 22-208 29-192 C20-199 8-201-6-190Z" fill="#d3cdc3" />
      <path d="M-34-136 C-42-206-20-226 4-222 C26-224 36-210 31-198 C20-207 4-206-6-196 C-13-184-12-166-4-146 C-4-134-26-126-34-136Z" fill="#f4dfb4" />
      <path d="M-34-136 C-38-166-36-190-29-203 C-23-180-21-156-18-131 C-24-129-31-131-34-136Z" fill="#d3b67f" />
    </g>
  ),
};
const ISAAC_LOOK = {
  robe: '#e3b23c', dark: '#b5852a', sash: '#3f72b8', brow: HAIR,
  hair: <path d={FULL_HAIR} fill={HAIR} />,
};

/** Abraham: terracotta robe, cream head cloth with a blue band, white beard. Poses and arms work like Paul's. */
export const Abraham = (props) => <Figure look={ABRAHAM_LOOK} {...props} />;
/** Sarah: rose robe and a pale gold scarf. */
export const Sarah = (props) => <Figure look={SARAH_LOOK} {...props} />;
/** Isaac as a boy: yellow robe, blue sash. Draw him at about 0.75 of his father's size. */
export const Isaac = (props) => <Figure look={ISAAC_LOOK} {...props} />;

/** A baby wrapped in a blanket, asleep. For `hold`. */
export const Baby = () => (
  <g transform="translate(26 -118) rotate(-14)">
    <path d="M-40 4 C-40-16-14-22 12-20 C34-20 42-8 40 4 C36 20 4 24-18 20 C-32 18-40 14-40 4Z" fill="#f4efe4" />
    <path d="M-30 14 C-14 4 0-6 6-20 M-12 20 C2 10 14 4 20-4" stroke="#cfc5b4" strokeWidth="3" fill="none" strokeLinecap="round" />
    <circle cx="26" cy="-8" r="15" fill={SKIN} />
    <path d="M12-6 C10-26 38-30 41-12 C34-20 24-20 12-6Z" fill={HAIR} />
    <path d="M22-7 q3 3 6 0 M31-8 q3 3 6 0 M25 0 q4 4 8-1" stroke="#1a0f0c" strokeWidth="2" fill="none" strokeLinecap="round" />
  </g>
);

/** A long walking staff that stays upright. Give it the angle of the arm that holds it, about -50. */
export const WalkingStaff = ({ arm }) => (
  <g transform={`rotate(${-arm})`}><path d="M0 100V-96 Q0-128 24-126 Q42-124 38-102" stroke="#6d3b22" strokeWidth="8" fill="none" strokeLinecap="round" /></g>
);

/** Split logs tied with rope, about 130 wide, middle at 0,0. */
export const Firewood = () => (
  <g>
    {[[-4, 14, '#7d4a27'], [6, 0, '#94572f'], [-6, -14, '#7d4a27'], [4, -27, '#a0683c']].map(([x, y, c]) => (
      <g key={y}><path d={`M${x - 56} ${y}H${x + 56}`} stroke={c} strokeWidth="15" strokeLinecap="round" /><circle cx={x + 57} cy={y} r="5.5" fill="#d8ab72" /></g>
    ))}
    <path d="M-28-36 V23 M28-36 V23" stroke="#e6cf9e" strokeWidth="5" />
  </g>
);

/** A clay pot of hot coals on a cord, hung from the hand. */
export const FirePot = ({ arm }) => (
  <g transform={`rotate(${-arm})`}>
    <path d="M0 0 L-15 34 M0 0 L15 34" stroke="#3a2016" strokeWidth="3" />
    <g className="sl-flame"><path d="M0 36 C-16 26-8 12 0 2 C8 14 16 26 0 36Z" fill="#f7a24a" /><path d="M0 36 C-8 28-3 20 0 14 C4 22 8 28 0 36Z" fill="#fff0b8" /></g>
    <path d="M-20 32 H20 C24 52 12 62 0 62 C-12 62-24 52-20 32Z" fill="#a4603a" /><path d="M-22 30 H22 V37 H-22Z" fill="#7d4627" />
  </g>
);

/** A donkey. `load` is "bags" or "wood". */
export const Donkey = ({ load }) => (
  <g>
    <path d="M-62-94 Q-82-80-76-52" stroke="#7b6a62" strokeWidth="6" fill="none" strokeLinecap="round" /><ellipse cx="-76" cy="-46" rx="5" ry="11" fill="#3f322f" />
    <path d="M-34-56 V-3 M34-56 V-3" stroke="#6d5d56" strokeWidth="13" strokeLinecap="round" />
    <path d="M82-168 C76-196 80-212 90-218 C97-204 98-188 95-170Z" fill="#6d5d56" />
    <path d="M-65-90 C-66-118-30-117 0-113 C26-111 42-122 54-138 C62-150 68-160 76-166 L106-150 C98-124 86-86 62-66 C40-50-30-48-50-56 C-62-62-65-76-65-90Z" fill="#94827a" />
    <path d="M-40-54 C-14-44 34-46 58-64 C44-70-20-66-40-54Z" fill="#d9cdc2" opacity="0.8" />
    <path d="M-50-70 V-3 M50-74 V-3" stroke="#94827a" strokeWidth="14" strokeLinecap="round" />
    <path d="M-57-8 H-43 V2 H-57Z M43-8 H57 V2 H43Z M-41-6 H-27 V2 H-41Z M27-6 H41 V2 H27Z" fill="#3f322f" />
    <path d="M72-164 C80-180 102-180 112-166 L138-130 C142-118 130-108 118-114 L92-130 C76-138 68-150 72-164Z" fill="#94827a" />
    <path d="M122-152 L138-130 C142-118 130-108 118-114 L108-121 C116-128 122-138 122-152Z" fill="#e4dad0" />
    <path d="M74-168 C64-194 66-212 74-220 C84-208 88-190 87-170Z" fill="#94827a" /><path d="M76-174 C71-192 72-204 75-210 C80-200 82-188 82-174Z" fill="#d9a99a" />
    <path d="M70-166 C56-150 46-132 30-120" stroke="#3f322f" strokeWidth="8" fill="none" strokeLinecap="round" />
    <circle cx="103" cy="-153" r="3.6" fill="#1a0f0c" /><circle cx="130" cy="-124" r="2.4" fill="#3f322f" />
    {load && <path d="M-38-120 Q-4-112 28-119 L32-74 Q-4-66-42-74Z" fill="#3f72b8" />}
    {load && <path d="M-42-82 Q-4-74 32-82 L32-74 Q-4-66-42-74Z" fill="#f0c25c" />}
    {load === 'bags' && (
      <g>
        <path d="M-46-124 C-50-160-20-166-6-158 C12-168 38-156 34-124 Q-6-112-46-124Z" fill="#c9a066" /><path d="M-6-158 C-2-146-2-130-6-117" stroke="#94703c" strokeWidth="4" fill="none" />
        <path d="M-30-112 H16 C24-90 20-68 8-66 H-22 C-36-70-36-92-30-112Z" fill="#8a4b2d" /><path d="M-31-108 H17 L13-92 Q-6-84-29-92Z" fill="#a4603a" />
      </g>
    )}
    {load === 'wood' && <g transform="translate(-6 -136)"><Firewood /></g>}
  </g>
);

/** The ram of Genesis 22:13: like the sheep, but bigger in the shoulder and with curled horns. */
export const Ram = () => (
  <g>
    <Sheep />
    <g fill="none" strokeLinecap="round">
      <path d="M44-72 C22-92 2-70 14-52 C22-40 38-46 34-58" stroke="#8a6a3c" strokeWidth="13" /><path d="M44-72 C22-92 2-70 14-52 C22-40 38-46 34-58" stroke="#d8b679" strokeWidth="8" />
      <path d="M52-72 C64-88 82-78 80-64" stroke="#8a6a3c" strokeWidth="11" /><path d="M52-72 C64-88 82-78 80-64" stroke="#d8b679" strokeWidth="6.5" />
    </g>
  </g>
);

/** A thorny bush, about 260 wide. */
export const Thicket = ({ fill = '#3f6b45', dark = '#2a4d33' }) => (
  <g>
    <path d="M-130 4 C-150-40-110-74-84-62 C-78-104-30-112-10-86 C14-116 66-104 70-66 C104-78 144-40 128 4Z" fill={dark} />
    <path d="M-118 4 C-130-28-96-52-76-40 C-66-72-24-76-8-54 C12-80 54-72 60-42 C90-50 122-24 114 4Z" fill={fill} />
    <path d="M-92 0 L-58-66 L-70-92 M-58-66 L-34-84 M-14 0 L4-70 L-8-104 M4-70 L30-96 M62 0 L76-50 L66-82 M76-50 L104-68" stroke="#5b3a22" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** A big spreading oak, about 420 wide and 430 tall. */
export const Oak = () => (
  <g>
    <path d="M-34 4 C-18-70-20-130-30-190 L-92-262 L-70-272 L-12-214 L-4-300 H18 L20-212 L84-276 L102-262 L36-178 C28-120 26-60 44 4Z" fill="#6d4a30" />
    <path d="M10 4 C14-70 14-130 20-212 L84-276 L102-262 L36-178 C28-120 26-60 44 4Z" fill="#4b3020" opacity="0.6" />
    <g className="sl-sway">
      <path d="M-210-232 C-240-300-180-350-130-336 C-120-404-20-436 30-396 C90-430 176-388 170-326 C226-316 240-244 190-222 C130-196 80-226 40-214 C-20-196-60-222-110-210 C-160-200-196-204-210-232Z" fill="#33573a" />
      <path d="M-180-262 C-196-308-150-336-112-318 C-100-372-20-394 22-360 C76-388 140-356 136-306 C170-300 184-262 158-246 C110-228 60-252 20-240 C-40-226-80-250-120-238 C-150-232-172-240-180-262Z" fill="#4c7a48" />
      <path d="M-90-320 C-70-356-20-362 4-338 M50-346 C80-360 112-344 114-318 M-150-280 C-140-298-118-300-104-290" stroke="#6f9a5c" strokeWidth="8" fill="none" strokeLinecap="round" />
    </g>
  </g>
);

/** A clay oil lamp, held at its handle. The flame sits at about 30,-22. */
export const Lamp = ({ lit = true }) => (
  <g>
    <path d="M-20-4 C-24-18 18-22 30-14 L36-18 Q38-12 30-8 C20 0-16 4-20-4Z" fill="#b5703c" />
    <path d="M-20-4 C-16 2 20 0 30-8 Q20-4-18-2Z" fill="#8a4b2d" />
    <circle cx="0" cy="-14" r="4" fill="#5b3522" />
    <path d="M-20-8 Q-32-12-28-2" stroke="#8a4b2d" strokeWidth="5" fill="none" strokeLinecap="round" />
    {lit && <g className="sl-flame"><path d="M34-18 C24-28 30-42 34-52 C38-42 44-28 34-18Z" fill="#f7b267" /><path d="M34-20 C30-26 32-34 34-40 C36-34 38-26 34-20Z" fill="#fff0b8" /></g>}
  </g>
);

/** A rolled scroll, held upright in the hand. */
export const Scroll = () => (
  <g><rect x="-9" y="-30" width="18" height="60" rx="7" fill="#f1e3c0" /><rect x="-12" y="-34" width="24" height="9" rx="4" fill="#8a4b2d" /><rect x="-12" y="25" width="24" height="9" rx="4" fill="#8a4b2d" /></g>
);

export const Tortoise = () => (
  <g>
    <path d="M-26-10 V-2 M18-10 V-2" stroke="#7f9a52" strokeWidth="13" strokeLinecap="round" />
    <path d="M28-18 C40-22 42-36 54-36 C66-36 68-20 58-16 C50-12 40-8 28-8Z" fill="#9db866" /><circle cx="57" cy="-28" r="2.6" fill="#1a0f0c" />
    <path d="M-40-10 C-42-56 34-58 36-10Z" fill="#5d7a3a" /><path d="M-42-14 H38 V-6 H-42Z" fill="#c9b36a" />
    <path d="M-14-42 L8-42 L16-26 L4-14 H-12 L-22-26Z" fill="#7f9a52" />
  </g>
);

/** The dove. Shows her folded wing when resting; `dove-fly` and `dove-rest` are swapped by the scene. */
export const Dove = ({ flying = true, leaf = false }) => (
  <g>
    <path d="M-34-8 L-72-20 L-64-4 L-74 10 L-32 8Z" fill="#dfe6f2" />
    <path d="M-42 0 C-30-22 8-26 24-20 C30-34 54-34 54-16 C54 10 20 24-6 20 C-24 18-36 12-42 0Z" fill="#fff" />
    <path d="M53-19 L68-13 L52-9Z" fill="#e59a3c" /><circle cx="43" cy="-18" r="2.8" fill="#1a0f0c" />
    <g className="dove-leaf" opacity={leaf ? 1 : 0}>
      <path d="M60-12 C70-4 78 10 80 26" stroke="#4b6b2a" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M68-2 C86-18 104-12 108-2 C94 8 80 8 68-2Z M75 8 C56 8 48 20 48 30 C62 32 74 24 75 8Z M79 22 C92 12 106 20 108 32 C96 38 84 34 79 22Z" fill="#6f9a3c" />
    </g>
    <g className="dove-rest" opacity={flying ? 0 : 1}><path d="M-50 6 C-30-18 2-20 14-8 C8 10-16 16-50 6Z" fill="#cfd9ea" /></g>
    <g className="dove-fly" opacity={flying ? 1 : 0}><g className="sl-flap"><path d="M-18-8 C-40-44-34-78-14-92 C2-70 18-40 14-8Z" fill="#cfd9ea" /></g></g>
  </g>
);

export const Altar = ({ lit = true }) => (
  <g>
    {lit && <g className="sl-flame"><path d="M0-84 C-34-104-20-132-4-164 C6-142 36-120 0-84Z" fill="#f09a5c" /><path d="M0-84 C-16-98-10-112 0-132 C8-114 18-102 0-84Z" fill="#fff0b8" /></g>}
    <path d="M-44-90 L40-78 M-40-78 L44-90" stroke="#5b3522" strokeWidth="11" strokeLinecap="round" />
    <path d="M-62-76 H62 V-50 H-62Z" fill="#c3b8a8" /><path d="M-56-50 H56 V0 H-56Z" fill="#a89c8c" />
    <path d="M-20-76 V-50 M26-76 V-50 M-34-50 V-26 M4-50 V-26 M36-50 V-26 M-56-26 H56 M-14-26 V0 M22-26 V0 M-62-50 H62" stroke="#7d7264" strokeWidth="4" />
  </g>
);

/** A wavy paper sheet of water, wide enough to drift sideways. */
export const Wave = ({ y, amp = 26, len = 200, fill, foam, className, delay = 0 }) => {
  const line = `M-400 ${y} q${len / 2} ${-amp * 2} ${len} 0 ${Array.from({ length: Math.ceil(2400 / len) }, () => `t${len} 0`).join(' ')}`;
  return (
    <g className={className} style={{ animationDelay: `${delay}s` }}>
      <path d={`${line} V1000 H-400Z`} fill="#000" opacity="0.2" transform="translate(0 -9)" />
      <path d={`${line} V1000 H-400Z`} fill={fill} />
      {foam && <path d={line} fill="none" stroke={foam} strokeWidth="5" opacity="0.5" transform="translate(0 12)" />}
    </g>
  );
};

/* Two copies of the same drops, one above the other, so the loop has no seam. */
const DROPS = Array.from({ length: 84 }, (_, i) => `M${(i * 733 + i * i * 61) % 1800 - 60} ${(i * 421 + i * i * 137) % 900} l${-4 - (i % 3)} ${40 + (i % 3) * 10}`).join(' ');
export const Rain = ({ opacity = 0.5 }) => (
  <g opacity={opacity} stroke="#bcd6f5" strokeWidth="3.5" strokeLinecap="round">
    <g className="sl-rain"><path d={DROPS} /><path d={DROPS} transform="translate(90 -900)" /></g>
  </g>
);

/** Light from heaven. It stands for God speaking or acting; God Himself is never drawn. */
export const Beam = ({ id, x, y, top = 90, bottom = 260, className }) => (
  <g className={className}>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6d8" stopOpacity="0.95" /><stop offset="1" stopColor="#ffe2a0" stopOpacity="0.08" /></linearGradient>
    </defs>
    <path className="sl-flicker" d={`M${x - top} -120 H${x + top} L${x + bottom} ${y} H${x - bottom}Z`} fill={`url(#${id})`} />
  </g>
);

export const Cloud = ({ fill = '#fff', shade = '#000' }) => (
  <g>
    <path d="M-150 0 C-176-46-120-76-90-62 C-80-112-6-118 14-74 C44-104 104-84 98-44 C142-50 160-18 146 0Z" fill={shade} opacity="0.2" transform="translate(0 9)" />
    <path d="M-150 0 C-176-46-120-76-90-62 C-80-112-6-118 14-74 C44-104 104-84 98-44 C142-50 160-18 146 0Z" fill={fill} />
  </g>
);
