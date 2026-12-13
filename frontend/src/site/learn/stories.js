/** Story list for /learn. Light enough to load without the artwork. */
export const DAVID = {
  slug: 'david-and-goliath',
  title: 'David and Goliath',
  ref: '1 Samuel 17',
  blurb: 'A shepherd boy, a giant, and a God who is bigger than both. Pick the stones, swing the sling, and see who really wins the battle.',
  scenes: [
    {
      art: 'Valley', ref: '1 Samuel 17:1–3', title: 'Two armies, one valley',
      text: 'The Philistines camped on one hill. King Saul and the army of Israel camped on the other. Between them lay the Valley of Elah.',
      label: 'Two armies camped on opposite hills at sunset, with a valley between them.',
    },
    {
      art: 'Giant', ref: '1 Samuel 17:4–16', title: 'The giant',
      text: 'Out came Goliath, almost three metres tall and covered in bronze. “Send someone to fight me!” he shouted. He came every morning and every evening for forty days, and Israel was terrified.',
      label: 'Goliath in bronze armour towers over trembling soldiers.',
    },
    {
      art: 'Shepherd', ref: '1 Samuel 17:12–20', title: 'The youngest brother',
      text: 'David was the youngest of eight brothers, and he looked after the sheep. One day his father sent him to the camp with food for his brothers. There he heard Goliath shouting.',
      hint: 'Tap a sheep',
      label: 'David with his staff, watching over sheep on green hills.',
    },
    {
      art: 'Armour', ref: '1 Samuel 17:31–39', title: 'Too big for David',
      text: '“I will go and fight him,” David told King Saul. Saul gave David his own armour, but David was not used to it. He could not go like this.',
      action: 'Take off the armour',
      after: 'David took it all off. He did not need a king’s armour, because he trusted God to keep him safe.',
      verse: 'The LORD that delivered me out of the paw of the lion… he will deliver me out of the hand of this Philistine.',
      verseRef: '1 Samuel 17:37, KJV',
      label: 'David in King Saul’s tent, wobbling in armour that is too big for him.',
    },
    {
      art: 'Stones', ref: '1 Samuel 17:40', title: 'Five smooth stones',
      text: 'David went down to the stream with his staff, his sling and his shepherd’s bag. Help him choose five smooth stones.',
      hint: 'Tap the stones', count: 5,
      after: 'Five stones in the bag. It did not look like much, but David was not going alone.',
      label: 'A stream with five smooth stones to pick up.',
    },
    {
      art: 'FaceOff', ref: '1 Samuel 17:41–50', title: 'In the name of the LORD',
      text: 'Goliath looked at David and scorned him. But David was not afraid, and he ran straight towards the giant.',
      verse: 'Thou comest to me with a sword, and with a spear, and with a shield: but I come to thee in the name of the LORD of hosts.',
      verseRef: '1 Samuel 17:45, KJV',
      action: 'Swing the sling',
      after: 'One stone flew, and it struck Goliath on the forehead. The giant fell face down on the ground.',
      label: 'David with his sling faces Goliath across the valley floor.',
    },
    {
      art: 'Victory', ref: '1 Samuel 17:47–52', title: 'The battle is the LORD’s',
      text: 'The Philistines ran, and Israel shouted for joy. David won without a sword in his hand, so that everyone would know who had really saved them.',
      verse: 'The battle is the LORD’s.', verseRef: '1 Samuel 17:47, KJV',
      label: 'David lifts his staff in front of a huge rising sun while the army cheers.',
    },
  ],
  read: { label: 'Read 1 Samuel 17', href: 'https://www.bible.com/bible/111/1SA.17.NIV' },
  lessonHead: ['Facing', 'your own giants'],
  cheer: 'Giant-sized faith!',
  lessons: [
    { title: 'God is bigger than your giants', body: 'Everyone else measured Goliath against themselves. David measured Goliath against God.' },
    { title: 'You don’t have to be someone else', body: 'Saul’s armour didn’t fit. God used what David already had: a sling, a stone and a heart that trusted Him.' },
    { title: 'Remember what God has done', body: 'God had helped David with the lion and the bear. Looking back gave him courage to step forward.' },
  ],
  quiz: [
    { q: 'For how many days did Goliath challenge Israel?', options: ['7 days', '40 days', '100 days'], answer: 1, note: 'Every morning and every evening, for forty days (17:16).' },
    { q: 'How many stones did David choose from the stream?', options: ['Five', 'One', 'Twelve'], answer: 0, note: 'He picked five smooth stones, and only needed one (17:40, 49).' },
    { q: 'Who did David say the battle belonged to?', options: ['King Saul', 'His brothers', 'The LORD'], answer: 2, note: '“The battle is the LORD’s” (17:47).' },
  ],
};

export const NOAH = {
  slug: 'noahs-ark',
  title: 'Noah’s Ark',
  ref: 'Genesis 6–9',
  blurb: 'A world gone wrong, a man who trusted God, and one enormous boat. Build the ark, bring in the animals, and see how God keeps His promise.',
  scenes: [
    {
      art: 'World', ref: 'Genesis 6:5–7, 11–12', title: 'A world gone wrong',
      text: 'Long ago, people became very wicked. They thought about doing wrong all the time, and they hurt one another. God saw it all, and it filled His heart with sadness.',
      label: 'People quarrelling in a town under a dark red evening sky.',
    },
    {
      art: 'Called', ref: 'Genesis 6:8–18', title: 'Noah walked with God',
      text: 'But Noah was different. He was a good man, and he walked with God. God told him that a great flood was coming. He told Noah to build an ark, a huge wooden boat, to keep his family safe.',
      label: 'Noah looks up into a beam of light from the night sky, with his family beside their tent.',
    },
    {
      art: 'Build', ref: 'Genesis 6:14–22', title: 'Build the ark',
      text: 'The ark was longer than a football pitch. It had three floors, many rooms and a door in its side. Help Noah put the planks in place.',
      hint: 'Tap the planks', count: 5,
      after: 'The ark was finished! Noah covered it with pitch, inside and out, to keep the water out.',
      verse: 'Thus did Noah; according to all that God commanded him, so did he.',
      verseRef: 'Genesis 6:22, KJV',
      label: 'Noah and his son building the ark, with five planks lying on the grass.',
    },
    {
      art: 'Animals', ref: 'Genesis 7:1–9', title: 'Two by two',
      text: 'Then the animals came to Noah. There were big ones and small ones, fast ones and slow ones, male and female. Help them into the ark.',
      hint: 'Tap the animals', count: 5,
      after: 'All the animals were inside. Noah went in too, with his wife, his three sons and their wives. That made eight people.',
      label: 'Pairs of giraffes, elephants, lions, sheep and tortoises waiting in front of the ark.',
    },
    {
      art: 'Shut', ref: 'Genesis 7:10–16', title: 'God shut the door',
      text: 'Seven days later, the rain began to fall. But it was not Noah who closed the great door. The LORD Himself shut it, and everyone inside was safe.',
      label: 'The door of the ark closes in a beam of light as dark rain begins to fall.',
    },
    {
      art: 'Flood', ref: 'Genesis 7:17–24', title: 'The great flood',
      text: 'It rained for forty days and forty nights. The water rose until it covered even the highest mountains. But the ark floated on top of the water, and God kept everyone in it safe.',
      label: 'The ark, with light in its windows, floats on huge waves in the storm.',
    },
    {
      art: 'DoveFlight', ref: 'Genesis 8:1–12', title: 'The dove and the leaf',
      text: 'The water went down, and the ark came to rest on the mountains of Ararat. Noah sent out a dove, but she found nowhere to land and came back. He waited seven more days.',
      action: 'Send out the dove',
      after: 'In the evening the dove came back with a fresh olive leaf in her beak. Now Noah knew that the water had gone down.',
      verse: 'And God remembered Noah, and every living thing, and all the cattle that was with him in the ark.',
      verseRef: 'Genesis 8:1, KJV',
      label: 'Noah at the window of the ark with a dove on his hand, looking out over the water.',
    },
    {
      art: 'Rainbow', ref: 'Genesis 8:15–9:17', title: 'God’s promise',
      text: 'Everyone came out onto dry ground, and Noah built an altar to worship God. God promised never again to cover the whole earth with a flood. The rainbow is the sign of His promise.',
      verse: 'I do set my bow in the cloud, and it shall be for a token of a covenant between me and the earth.',
      verseRef: 'Genesis 9:13, KJV',
      label: 'A great rainbow over the ark, with Noah, his family and the animals giving thanks around an altar.',
    },
  ],
  read: { label: 'Read from Genesis 6', href: 'https://www.bible.com/bible/111/GEN.6.NIV' },
  lessonHead: ['Trusting', 'God’s promises'],
  cheer: 'Rainbow-bright faith!',
  lessons: [
    { title: 'Do what is right, even alone', body: 'Everyone around Noah was doing wrong, but he still walked with God. You can do what is right too, even when others do not.' },
    { title: 'Trust God before you see it', body: 'Noah built the ark before the flood came. He believed what God said, and he did it one plank at a time.' },
    { title: 'God keeps His promises', body: 'God kept Noah safe, just as He said He would. When you see a rainbow, remember that God keeps His word.' },
  ],
  quiz: [
    { q: 'For how long did the rain fall?', options: ['Seven days and nights', 'Forty days and nights', 'One hundred days and nights'], answer: 1, note: 'It rained for forty days and forty nights (7:12).' },
    { q: 'Who shut the door of the ark?', options: ['Noah', 'Noah’s sons', 'The LORD'], answer: 2, note: 'The LORD shut Noah in and kept him safe (7:16).' },
    { q: 'What did the dove bring back to Noah?', options: ['An olive leaf', 'A flower', 'A fish'], answer: 0, note: 'A fresh olive leaf, so Noah knew the water had gone down (8:11).' },
  ],
};

export const STORIES = [DAVID, NOAH];

const KEY = 'lhag-stories-done';
export const doneStories = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};
export const markStoryDone = (slug) => {
  try { localStorage.setItem(KEY, JSON.stringify([...new Set([...doneStories(), slug])])); } catch { /* storage blocked */ }
};
