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

export const STORIES = [DAVID];

const KEY = 'lhag-stories-done';
export const doneStories = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};
export const markStoryDone = (slug) => {
  try { localStorage.setItem(KEY, JSON.stringify([...new Set([...doneStories(), slug])])); } catch { /* storage blocked */ }
};
