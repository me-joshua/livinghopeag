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
  read: { label: 'Read 1 Samuel 17', to: '/bible/1-samuel/17' },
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
  read: { label: 'Read from Genesis 6', to: '/bible/genesis/6' },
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

export const ABRAHAM = {
  slug: 'abrahams-call-and-test',
  title: 'Abraham’s Call & Test',
  ref: 'Genesis 12–22',
  blurb: 'A long journey, a sky full of stars, and a promise that took years to come true. Set out with Abraham, count the stars, and see how God provides.',
  scenes: [
    {
      art: 'Call', ref: 'Genesis 12:1–5', title: 'God called Abram',
      text: 'Abram lived in a place called Haran. God told him to leave his home and go to a land that He would show him. God promised to bless him, and to bless every family on earth through him.',
      action: 'Set out',
      after: 'Abram was seventy-five years old. He set out with his wife Sarai, his nephew Lot and everything they had. He did not know where God would lead him, but he trusted God.',
      label: 'Abram stands outside his house in Haran at night, in a beam of light from the sky.',
    },
    {
      art: 'CountStars', ref: 'Genesis 15:1–6', title: 'Count the stars',
      text: 'Abram and Sarai were growing old, and they had no children. One night God took Abram outside. “Look up and count the stars, if you can,” God said. “That is how big your family will be.”',
      hint: 'Tap the stars', count: 5,
      after: 'There were far too many to count! Abram could not see how it would happen, but he believed God.',
      verse: 'And he believed in the LORD; and he counted it to him for righteousness.',
      verseRef: 'Genesis 15:6, KJV',
      label: 'Abram stands outside his tent at night, pointing up at five bright stars.',
    },
    {
      art: 'OakOfMamre', ref: 'Genesis 17:1–18:15', title: 'Sarah laughed',
      text: 'God gave them new names: Abraham and Sarah. One hot day, the LORD came to their tent and said that Sarah would have a son. Sarah was listening, and she laughed to herself. She was about ninety years old!',
      verse: 'Is any thing too hard for the LORD?',
      verseRef: 'Genesis 18:14, KJV',
      label: 'Abraham kneels before a bright light under a great oak tree, while Sarah laughs in the door of the tent.',
    },
    {
      art: 'Born', ref: 'Genesis 21:1–7', title: 'The promise came true',
      text: 'God did just what He had said. Sarah had a baby boy, and Abraham was one hundred years old! They named him Isaac, which means “he laughs”. Now Sarah laughed for joy.',
      label: 'Inside a bright tent, Sarah holds baby Isaac while Abraham lifts his arms for joy.',
    },
    {
      art: 'SetOut', ref: 'Genesis 22:1–4', title: 'The hardest test',
      text: 'Isaac grew, and Abraham loved him very much. Then God tested Abraham. He told him to take Isaac to a mountain and give him up as an offering. It was very hard, but early the next morning Abraham set out.',
      label: 'Before sunrise, Abraham and Isaac set out with two young men and a donkey carrying wood, towards a mountain far away.',
    },
    {
      art: 'Climb', ref: 'Genesis 22:4–8', title: 'Where is the lamb?',
      text: 'On the third day, they saw the mountain. Abraham and Isaac went up together, and Isaac carried the wood. “Father,” he asked, “where is the lamb for the offering?”',
      verse: 'My son, God will provide himself a lamb for a burnt offering.',
      verseRef: 'Genesis 22:8, KJV',
      label: 'Isaac climbs the mountain with wood on his back, and Abraham follows with a pot of fire.',
    },
    {
      art: 'Provided', ref: 'Genesis 22:9–14', title: 'The LORD will provide',
      text: 'Abraham built an altar and got ready to give up his son. But the angel of the LORD called from heaven, “Abraham, Abraham! Do not hurt the boy!” Then Abraham looked up.',
      action: 'Look in the bushes',
      after: 'Behind him was a ram, caught by its horns in a bush! Abraham offered the ram in place of his son. He named that place “The LORD will provide”.',
      label: 'On the mountain top, light shines down on Abraham and Isaac, who is safe beside a stone altar.',
    },
    {
      art: 'Blessing', ref: 'Genesis 22:15–18', title: 'A blessing for the whole world',
      text: 'God promised Abraham a family as many as the stars in the sky and the sand on the seashore. Many years later, Jesus was born into that family. Through Him, God’s blessing is for people everywhere.',
      verse: 'And in thy seed shall all the nations of the earth be blessed; because thou hast obeyed my voice.',
      verseRef: 'Genesis 22:18, KJV',
      label: 'Abraham and Isaac look out at sunrise over a shore full of cheering people, with a small cross on a far hill.',
    },
  ],
  read: { label: 'Read from Genesis 12', to: '/bible/genesis/12' },
  lessonHead: ['Trusting God', 'step by step'],
  cheer: 'Star-bright faith!',
  lessons: [
    { title: 'Take the first step', body: 'Abram did not know the whole way. He went because he trusted the One who was leading him. You can trust God with the next step too.' },
    { title: 'Nothing is too hard for God', body: 'Abraham and Sarah waited twenty-five years for Isaac. It looked impossible, but God kept His promise at just the right time.' },
    { title: 'God provides', body: 'God gave a ram in Isaac’s place. Many years later, He gave His own Son, Jesus, to save us.' },
  ],
  quiz: [
    { q: 'What did God tell Abram to count?', options: ['His sheep', 'The stars', 'The hills'], answer: 1, note: '“Look now toward heaven, and tell the stars” (15:5). To “tell” is an old way to say “count”.' },
    { q: 'How old was Abraham when Isaac was born?', options: ['One hundred', 'Seventy-five', 'Forty'], answer: 0, note: 'He was a hundred years old (21:5).' },
    { q: 'What did God provide in place of Isaac?', options: ['A dove', 'A donkey', 'A ram'], answer: 2, note: 'A ram, caught by its horns in a bush (22:13).' },
  ],
};

export const DANIEL = {
  slug: 'daniel-and-the-lions',
  title: 'Daniel and the Lions',
  ref: 'Daniel 6',
  blurb: 'A man who prayed every day, a trap set by jealous men, and a den full of hungry lions. Pray with Daniel, see what God does in the dark, and pull him out safe.',
  scenes: [
    {
      art: 'Palace', ref: 'Daniel 6:1–3', title: 'The king’s best helper',
      text: 'King Darius chose 120 princes to help him rule, and three leaders over them. Daniel was one of the three. He did his work so well that the king planned to put him over the whole kingdom.',
      label: 'King Darius in a golden palace, with Daniel in a red robe standing before him.',
    },
    {
      art: 'Trap', ref: 'Daniel 6:4–9', title: 'A trap for Daniel',
      text: 'The other leaders were jealous. They looked for something wrong in Daniel, but found nothing. So they tricked the king into a new law: for thirty days, no one may pray to anyone except the king.',
      label: 'Jealous leaders whisper by torchlight while the king seals the new law.',
    },
    {
      art: 'Window', ref: 'Daniel 6:10', title: 'Daniel kept praying',
      text: 'Daniel knew about the new law. But he went home to his room, where the windows were open towards Jerusalem. He knelt down to pray, just as he always had.',
      hint: 'Tap the sun', count: 3,
      after: 'Three times that day, Daniel prayed and gave thanks to God. He would not stop talking to God, not even for a king.',
      verse: 'He kneeled upon his knees three times a day, and prayed, and gave thanks before his God, as he did aforetime.',
      verseRef: 'Daniel 6:10, KJV',
      label: 'Daniel kneeling at an open window, praying, as the sun moves across the sky.',
    },
    {
      art: 'Caught', ref: 'Daniel 6:11–15', title: 'The king was trapped',
      text: 'The jealous men found Daniel praying, and they ran to tell the king. The king was very upset. He tried until sunset to save Daniel, but his own law could not be changed.',
      label: 'At sunset the king holds his head in his hands while the men show him the law.',
    },
    {
      art: 'Sealed', ref: 'Daniel 6:16–17', title: 'Into the lions’ den',
      text: 'So Daniel was thrown into the den of lions. A great stone was laid over the opening, and the king sealed it with his own ring. Now no one could get Daniel out.',
      verse: 'Thy God whom thou servest continually, he will deliver thee.',
      verseRef: 'Daniel 6:16, KJV',
      label: 'A cut-away view of the lions’ den at night: Daniel below, and the king beside the sealed stone above.',
    },
    {
      art: 'Lions', ref: 'Daniel 6:18–22', title: 'God shut the lions’ mouths',
      text: 'That night the king could not eat or sleep. Down in the dark den, Daniel was alone with the hungry lions. Or was he?',
      hint: 'Tap the lions', count: 4,
      after: 'God sent His angel and shut the lions’ mouths. All night long, they did not hurt Daniel at all.',
      label: 'Inside the dark den, Daniel stands calmly among four roaring lions.',
    },
    {
      art: 'Morning', ref: 'Daniel 6:19–23', title: 'Alive!',
      text: 'Very early in the morning, the king hurried to the den. “Daniel, has your God been able to save you?” he called. And from down in the den, Daniel answered!',
      verse: 'My God hath sent his angel, and hath shut the lions’ mouths, that they have not hurt me.',
      verseRef: 'Daniel 6:22, KJV',
      action: 'Pull up the rope',
      after: 'The king was so glad! Daniel was lifted out of the den, and he was not hurt at all, because he believed in his God.',
      label: 'At sunrise the king stands by the open den while men pull Daniel up on a rope, with the lions asleep below.',
    },
    {
      art: 'Decree', ref: 'Daniel 6:25–28', title: 'The living God',
      text: 'King Darius wrote to every nation in his kingdom. He told them all to honour the God of Daniel, because He is the living God who saves. And Daniel did well while Darius was king, and under the next king, Cyrus, too.',
      verse: 'He delivereth and rescueth, and he worketh signs and wonders in heaven and in earth.',
      verseRef: 'Daniel 6:27, KJV',
      label: 'Daniel and the king stand together on the palace steps at sunrise, while messengers run out with scrolls and the people cheer.',
    },
  ],
  read: { label: 'Read Daniel 6', to: '/bible/daniel/6' },
  lessonHead: ['Faithful', 'every day'],
  cheer: 'Lion-hearted faith!',
  lessons: [
    { title: 'Keep talking to God', body: 'Daniel prayed every day, when things were easy and when they were hard. Prayer is how we stay close to God.' },
    { title: 'Do what is right, even when it costs you', body: 'Daniel knew the law, and he knew about the lions. He still chose to obey God first, and he did it calmly and kindly.' },
    { title: 'God is with you in the dark', body: 'Daniel was not alone in the lions’ den. Whatever you are facing, God sees you, and He is able to save.' },
  ],
  quiz: [
    { q: 'How many times a day did Daniel pray?', options: ['Once', 'Three times', 'Seven times'], answer: 1, note: 'He knelt and prayed three times a day, just as he always had (6:10).' },
    { q: 'For how long did the new law last?', options: ['Thirty days', 'Forty days', 'Seven days'], answer: 0, note: 'For thirty days, no one could pray to anyone except the king (6:7).' },
    { q: 'Who shut the lions’ mouths?', options: ['King Darius', 'God’s angel', 'Daniel'], answer: 1, note: '“My God hath sent his angel, and hath shut the lions’ mouths” (6:22).' },
  ],
};

export const PAUL = {
  slug: 'paul-and-silas',
  title: 'Paul and Silas in Prison',
  ref: 'Acts 16',
  blurb: 'Two friends locked in the darkest cell, singing at midnight. Sing with them, feel the earthquake, and see how a prison guard found the way to be saved.',
  scenes: [
    {
      art: 'River', ref: 'Acts 16:12–15', title: 'Good news by the river',
      text: 'Paul and his friend Silas came to the city of Philippi to tell people about Jesus. Down by the river, they met a woman named Lydia. God opened her heart, and she believed.',
      label: 'Paul and Silas talking with Lydia and two other women beside a river, with the city of Philippi on the hill behind them.',
    },
    {
      art: 'Locked', ref: 'Acts 16:16–24', title: 'Thrown into prison',
      text: 'A girl in the city had an evil spirit, and her owners used her to make money. Paul set her free in the name of Jesus. Her angry owners dragged Paul and Silas to the rulers, who had them beaten and thrown into prison.',
      label: 'At a dark red sunset, angry men shake their fists while the jailer locks Paul and Silas inside the prison.',
    },
    {
      art: 'Midnight', ref: 'Acts 16:24–25', title: 'Songs at midnight',
      text: 'The jailer locked them in the inner prison, with their feet fast in wooden stocks. It was dark, and they were hurting. But at midnight, Paul and Silas prayed and sang to God.',
      hint: 'Tap the music notes', count: 3,
      after: 'Their songs filled the dark prison, and the other prisoners listened. Even here, Paul and Silas praised God.',
      verse: 'And at midnight Paul and Silas prayed, and sang praises unto God: and the prisoners heard them.',
      verseRef: 'Acts 16:25, KJV',
      label: 'Paul and Silas sit in a dark prison cell with their feet in wooden stocks, singing, while two other prisoners in chains listen.',
    },
    {
      art: 'Quake', ref: 'Acts 16:26', title: 'The great earthquake',
      text: 'Suddenly there was a great earthquake! The prison shook right down to its foundations, and every door flew open. Then something even more amazing happened.',
      hint: 'Tap the locks', count: 3,
      after: 'Everyone’s chains came loose! Only God could do that.',
      verse: '…immediately all the doors were opened, and every one’s bands were loosed.',
      verseRef: 'Acts 16:26, KJV',
      label: 'The prison shakes, the cell door swings open, and glowing locks hold the prisoners’ chains and the stocks.',
    },
    {
      art: 'Light', ref: 'Acts 16:27–29', title: 'We are all here!',
      text: 'The jailer woke up and saw the doors wide open. He was terrified, because he thought the prisoners had all run away. But Paul shouted, “Don’t hurt yourself! We are all here!”',
      action: 'Bring a light',
      after: 'The jailer called for a light and rushed in, shaking with fear. Everyone was still there! He fell down in front of Paul and Silas.',
      label: 'In the dark cell the jailer stands in the open doorway, while Paul, Silas and the prisoners wait inside.',
    },
    {
      art: 'Saved', ref: 'Acts 16:30–32', title: 'What must I do to be saved?',
      text: 'The jailer brought Paul and Silas out. “Sirs, what must I do to be saved?” he asked. They told him, and they shared God’s word with everyone in his house.',
      verse: 'Believe on the Lord Jesus Christ, and thou shalt be saved, and thy house.',
      verseRef: 'Acts 16:31, KJV',
      label: 'Under the stars, in soft light, Paul and Silas speak to the jailer and his family.',
    },
    {
      art: 'Joy', ref: 'Acts 16:33–35', title: 'Joy in the jailer’s house',
      text: 'That same night, the jailer washed their wounds, and he and all his family were baptised. He gave them food, and the whole house was full of joy. In the morning, Paul and Silas were let go.',
      verse: '…he set meat before them, and rejoiced, believing in God with all his house.',
      verseRef: 'Acts 16:34, KJV',
      label: 'At sunrise the jailer and his family cheer around a table of food with Paul and Silas.',
    },
  ],
  read: { label: 'Read Acts 16', to: '/bible/acts/16' },
  lessonHead: ['Praise', 'in the dark'],
  cheer: 'Midnight-song faith!',
  lessons: [
    { title: 'Praise God, even in the dark', body: 'Paul and Silas were hurt and locked up, but they still sang to God. You can talk to God and thank Him, even on your hardest days.' },
    { title: 'God can break any chain', body: 'No lock and no prison wall could stop God. Whatever is holding you, God is stronger.' },
    { title: 'Anyone can be saved', body: 'The man who locked them up became part of God’s family that same night. Believing in Jesus is the way to be saved, for you and your family too.' },
  ],
  quiz: [
    { q: 'When did Paul and Silas sing to God?', options: ['At sunrise', 'At midnight', 'At lunchtime'], answer: 1, note: '“At midnight Paul and Silas prayed, and sang praises unto God” (16:25).' },
    { q: 'What did the jailer call for?', options: ['A key', 'A soldier', 'A light'], answer: 2, note: 'He called for a light and rushed into the cell (16:29).' },
    { q: 'What did Paul and Silas tell him to do to be saved?', options: ['Believe on the Lord Jesus Christ', 'Let all the prisoners go', 'Build a bigger prison'], answer: 0, note: '“Believe on the Lord Jesus Christ, and thou shalt be saved” (16:31).' },
  ],
};

/** In Bible order. */
export const STORIES = [NOAH, ABRAHAM, DAVID, DANIEL, PAUL];

const KEY = 'lhag-stories-done';
export const doneStories = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};
export const markStoryDone = (slug) => {
  try { localStorage.setItem(KEY, JSON.stringify([...new Set([...doneStories(), slug])])); } catch { /* storage blocked */ }
};
