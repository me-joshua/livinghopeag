# Bible story style guide

How to make the next Learn Bible story look, sound and work like **David and Goliath**.
Use that story as the reference: `DavidGoliath.jsx` (scenes), `art.jsx` (characters), `stories.js` (words).
`NoahsArk.jsx`, `Abraham.jsx` and `Daniel.jsx` are more examples, with eight scenes each. `PaulSilas.jsx` is the first New Testament story: Jesus is named in the words but never drawn.

## 1. The idea

- **Paper-cut picture book.** Flat shapes stacked in layers, each with a soft shadow. No photos, 3D models or outlines.
- **Light tells the story.** The sky moves from dusk, through danger, to sunrise. This matches the site's "light out of darkness" theme.
- **You take part.** About 3 of the 7 scenes have something to tap, always a key moment in the story.
- **God is the hero.** The ending and the lessons point to what God did, not only to how brave the person was.

## 2. Rules we do not break

- **Never picture Jesus.** In New Testament stories show Him through light, the cross, the empty tomb, or the people around Him.
- **God and His angels are shown as light** (`Beam`, `Glow`), never as a figure. Daniel's angel is a beam of light in the den, and the LORD's visit to Abraham (Genesis 18) is a light under the oak.
- **The Bible leads.** Check every detail against the passage (numbers, order, who said what). Do not invent events. Goliath falls *face down* because 1 Samuel 17:49 says so.
- **No blood or gore.** Leave out violent details that the story does not need.
- **Quotes are exact.** KJV, labelled "KJV", with `…` where words are left out. Anything in our own words must not look like a Bible quote.
- The church is **Living Hope Assemblies of God**, always plural.
- A church leader reads the wording before it goes live.

## 3. Shape of a story

Seven scenes work well (6 to 8 is fine). After them come 3 lessons and a 3-question quiz.

| # | Job | David and Goliath | Mood |
|---|---|---|---|
| 1 | Set the place | Two camps, one valley | Dusk: indigo to orange |
| 2 | Show the problem | Goliath, day 1 to 40 | Dark red, heavy |
| 3 | Meet the person | David and his sheep | Blue sky, green hills |
| 4 | A wrong answer | Saul's armour (tap) | Warm lamplight |
| 5 | Get ready | Five stones (tap) | Clear morning |
| 6 | The big moment | The sling (tap) | Night blue, light behind David |
| 7 | God's victory | Sunrise, army cheering | Pink and gold, sun rays |

## 4. Writing

- Simple English for a child of about 7, or someone new to English. Short sentences.
- **Scene title:** 2 to 6 words. **Text:** 2 to 4 short sentences, about 40 words at most.
- `after` replaces the text once the tap is finished, and says what just happened.
- A Bible `verse` in 2 or 3 scenes only, where it matters most. Keep it under about 25 words.
- **Button:** the action itself, such as "Swing the sling". Not "Click here".
- **Lessons:** a short title and 1 or 2 sentences that apply to life today.
- **Quiz:** 3 options each, all answered by the scenes. Wrong answers get "Good try", and every note gives the verse.

## 5. Drawing

Canvas is `1600 x 900` (`W`, `H`).

- **Main action between x = 440 and x = 1160.** Phones crop the sides. Only scenery goes outside.
- Keep the **top right** clear (Read to me), the **top left** clear if there is a `hint`, and the **bottom middle** free of anything important if there is an `action` button.
- Draw backgrounds past the edges (about -120 to 1720), because layers shift with the mouse.
- People **face right, with their feet at 0,0**. Place them with `<At x y s flip>`.
- Faces are simple: dot eyes, small mouth, warm brown skin, dark hair.
- Give each main character one clear colour or item so they are easy to spot (David: cream tunic, red headband).
- Size shows power. Goliath is about twice David's height.

Ready-made pieces in `art.jsx`:
`Sky` `Stars` `Glow` `Paper` `Layer` `At` `Tent` `Soldier` `Sheep` `Birds` `Staff` `David` `Saul` `Goliath`
`Person` (anyone in Bible-time clothes) `Noah` `Ark` `Altar` `Beam` (light from heaven) `Cloud` `Rain` `Wave` `Elephant` `Giraffe` `Lion` (`roar` opens its mouth) `LionRest` `Tortoise` `Dove`
`Daniel` (`kneel` to pray) `Darius` (a king) `Scroll`
`Paul` `Silas` `Jailer` (each takes `pose` stand, sit or kneel, `mouth` smile, line, sing or oh, and `shut` for closed eyes) `Lamp` (a clay oil lamp)
`Abraham` `Sarah` `Isaac` (same poses as Paul; `hold={<Baby />}` puts something at the chest) `WalkingStaff` `FirePot` `Firewood` `Donkey` (`load` bags or wood) `Ram` `Thicket` `Oak`, and `Altar lit={false}`

Depth: `<Layer depth={n}>` runs from about 4 (far mountains) to 34 (closest foreground).

### Main colours

| Use | Colour |
|---|---|
| Night sky | `#0a1238` `#101a4a` `#2c2f78` |
| Dusk and danger | `#5a3b7c` `#a4506e` `#b23a3a` `#d9705a` |
| Dawn and God's light | `#f7b267` `#ffd58a` `#ffe2a0` `#fff0c9` |
| Israel | `#4468b8` `#324a8f` `#1c2c63` trim `#b9ccff` |
| Enemy | `#c8453c` `#8f2f3d` `#5a1a28` trim `#f7b267` |
| Hills | `#7f9a6a` `#567a4c` `#33573a` `#17301f` |
| Water | `#2f74b4` `#2560a0` `#1c4c88` |
| Skin / hair | `#b9764a` `#9c5f3a` / `#2b1a14` |
| Bronze | `#c2934a` `#9c6f31` `#70491c` |

## 6. Movement

- **Entrance:** GSAP in `useScene`, finished in about 2 to 3 seconds. Ground first, then buildings, then people.
- **Feel:** `back.out` for things popping up, `bounce.out` for things landing, `power3` for big movements. Use `shake()` only for something heavy.
- **Always alive:** small CSS loops from `learn.css`: `sl-breathe`, `sl-graze`, `sl-flag`, `sl-flicker`, `sl-flow`, `sl-cheer`, `sl-drift`, `sl-rock`, `sl-rain`, `sl-pace`.
- **Tap scenes:** run the animation when `phase === 'acting'`, then call `onDone()` at the end. Keep it under about 4 seconds.

Mistakes already made once:

- Never put a GSAP animation and a CSS loop on the **same** element. Use one `<g>` inside another.
- Put position on `<At>`, and animate the group **inside** it.
- Endless loops belong in CSS, not in the `useScene` timeline, which must be able to finish.
- For SVG rotation set `svgOrigin: '0 0'` (pivot at the feet) or `transformOrigin: '50% 50%'` (spin in place). Without one, things land in the wrong spot.
- Set `svgOrigin` only once on each element. Repeating it after the element has been scaled makes it drift away. For something that grows from nothing, use `transformOrigin` instead.
- Inside a `flip`, left and right are swapped.
- Give every gradient and pattern `id` a prefix of its own for each scene, such as `v-sky`.

## 7. Adding a story

1. **Words:** in `stories.js`, copy the shape of `DAVID`, change everything, and add it to `STORIES`, which is in Bible order.

   ```js
   {
     art: 'Valley',            // name of the scene component
     ref: '1 Samuel 17:1–3',
     title: 'Two armies, one valley',
     text: '...',
     label: '...',             // describes the picture for screen readers
     // optional:
     action: 'Swing the sling', after: '...',   // one button
     hint: 'Tap the stones', count: 5,          // several things to tap
     verse: '...', verseRef: '1 Samuel 17:45, KJV',
   }
   ```

   Also fill in `read` (button label and a link to our own Bible page, such as `/bible/1-samuel/17`), `lessonHead` (heading above the lessons) and `cheer` (shown for a perfect quiz score).

2. **Scenes:** make a new file, such as `NoahsArk.jsx`, with one exported component for each `art` name. Each receives `label`, `phase`, `onDone` and `onProgress`. The shared helpers (`useScene`, `Frame`, `shake`, and `usePicks` and `tapProps` for things to tap) are in `stage.jsx`.
3. **Characters:** add new people and animals to `art.jsx`.
4. **Player:** add the scene file to `ART` in `pages/Story.jsx`, under the story's `slug`.
5. **Cover:** add the story to `COVERS` in `pages/Learn.jsx`. Use a still of the big moment, simple enough to read as a small picture: on phones it is only 116 px wide.

The page address `/learn/<slug>` is made automatically from `STORIES`.

## 8. Check before it goes live

- [ ] Every fact and quote checked against the passage
- [ ] No image of Jesus, no gore
- [ ] Played start to finish on a computer and on a phone (390 px wide)
- [ ] Nothing important hidden by the buttons or cropped on the phone
- [ ] Tap moments also work with the keyboard (Tab, then Enter)
- [ ] Pressing Next or Back in the middle of an animation is safe
- [ ] Works with "reduce motion" turned on
- [ ] "Read to me" sounds right on a real phone
- [ ] `npm run build` passes, and the artwork still loads only on Learn Bible pages
- [ ] A church leader has approved the wording

## 9. Ideas for next

Creation, the Red Sea, Jonah, the fiery furnace.
