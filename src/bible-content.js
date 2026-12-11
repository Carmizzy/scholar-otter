// Authored offline Bible-study questions. Scripture is summarized, not reprinted.
// Exact editions and verification scope: sources/learning-psychology/BIBLE-NOTES.md.
const GENESIS = 'https://www.biblegateway.com/passage/?search=Genesis+1-2&version=NRSVUE';
const EXODUS12 = 'https://www.biblegateway.com/passage/?search=Exodus+12%3A5-7&version=NRSVUE';
const EXODUS17 = 'https://www.biblegateway.com/passage/?search=Exodus+17%3A1-7&version=NRSVUE';
const MATTHEW = 'https://loc.ignatius.com/catholic-study-bible/download/samplepage.pdf';
const RSV_GUIDE = 'https://loc.ignatius.com/catholic-study-bible/download/guides/ICSB-Genesis.pdf';
const NEIGHBOR = 'https://summit.melbournecatholic.org/archive/2025/15th-sunday-in-ordinary-time-year-c-4/';
const NRS_NEIGHBOR = 'https://www.biblegateway.com/passage/?search=Luke+10%3A25-37&version=NRSVUE';
const CCC_TYPES = 'https://www.vatican.va/content/catechism/en/part_one/section_one/chapter_two/article_3/iv_the_canon_of_scripture.index.html';
const CCC_LITURGY = 'https://www.vatican.va/content/catechism/en/part_two/section_one/chapter_one/article_1/iii_the_holy_spirit_and_the_church_in_the_liturgy.index.html';
const CCC_ADAM = 'https://www.vatican.va/content/catechism/en/part_one/section_two/chapter_one/article_1/paragraph_6_man.html';
const ADAM_NT = 'https://www.biblegateway.com/passage/?search=1+Corinthians+15%3A45-49&version=NRSVUE';
const LAMB_NT = 'https://www.biblegateway.com/passage/?search=1+Corinthians+5%3A7&version=NRSVUE';
const ROCK_NT = 'https://www.biblegateway.com/passage/?search=1+Corinthians+10%3A1-4&version=NRSVUE';

export const bibleSubject = {
  id: 'bible', title: 'Bible Study', subtitle: 'Read closely, reflect, and connect the Testaments.', color: '#97805b', icon: '✝',
  guideIntro: 'The priest guide is an editorial teaching character. Its notes are original explanations, not quotations from a real priest or a claim of Church approval. KJV is the comparison baseline; notes then identify NRSVue, RSV–2CE, or the original Jerusalem Bible. In Christian faith, the Son exists eternally; stars identify sourced connections to Christ without confusing a type with a literal appearance.',
};

export const bibleTopics = [
  { id: 'bible-foundations', subject: 'bible', title: 'Old Testament foundations', description: 'Creation, Exodus, and Christian connections to Christ.' },
  { id: 'bible-matthew', subject: 'bible', title: "Meet Matthew's Gospel", description: 'Read the opening family record and its explanation of Jesus.' },
  { id: 'bible-neighbor', subject: 'bible', title: 'Who is my neighbor?', description: 'Follow the details of a parable about compassionate action.' },
];

// Each row holds an independently checked question and its concise answer key.
const foundations = [
  {
    prompt: 'Which Bible book opens with the account of creation?', child: 'Which Bible book begins the creation story?',
    answer: 'Genesis', wrong: ['Exodus', 'Matthew', 'Acts'], reference: 'Genesis 1:1',
    hint: 'Think of the first book in the Old Testament.',
    explanation: 'The creation account begins Genesis. This is a question about the biblical text, rather than a scientific timescale.',
    note: 'The NRSVue opening presents God beginning creation. Its footnote also records another way to translate the opening clause.',
  },
  {
    prompt: 'In the opening creation account, what appears when God first speaks?', child: 'In the creation story, what appears when God first speaks?',
    answer: 'light', wrong: ['a city', 'a boat', 'a mountain'], reference: 'Genesis 1:3',
    hint: 'It makes seeing possible.',
    explanation: 'The narrative describes light appearing at God\'s command before the later description of the heavenly lights.',
    note: 'NRSVue Genesis 1:3 introduces light. Reading the nearby verses helps distinguish this event from the later heavenly lights.',
    extraNotes: [
      { version: 'NRSVue', reference: 'Genesis 1:2', note: 'This edition uses wind language in its main text and lists Spirit as an alternative in its footnote.', sourceUrl: GENESIS },
      { version: 'RSV–2CE', reference: 'Genesis 1:2; Ignatius Genesis study guide, chapter 1', note: 'The official study guide discusses the RSV rendering Spirit of God and contrasts it with wind renderings. This note reports the guide, not an unseen full-edition page.', sourceUrl: RSV_GUIDE },
    ],
  },
  {
    prompt: 'According to Genesis 1:27, whose image do human beings bear?', child: 'Whose image do people bear in Genesis 1:27?',
    answer: "God's image", accepted: ['God', 'the image of God'], wrong: ["a king's image", "an animal's image", "a mountain's image"], reference: 'Genesis 1:27',
    hint: 'The verse connects human dignity to the creator.',
    explanation: 'Genesis describes human beings as bearing God\'s image. A Christian reflection can connect this to the dignity of every person.',
    note: 'The NRSVue text speaks of humans, male and female, sharing this created dignity. The ethical reflection here is editorial.',
  },
  {
    prompt: 'Which numbered day is blessed as the day of rest in the creation account?', child: 'On which numbered day does God rest in the creation story?',
    answer: 'seventh', accepted: ['7', 'seven', 'the seventh day', 'seventh day'], wrong: ['first', 'third', 'fifth'], reference: 'Genesis 2:2–3',
    hint: 'It is the day after six.',
    explanation: 'The seventh day is set apart for rest. Follow the day named for resting rather than guessing from the day when work finishes.',
    note: 'NRSVue Genesis 2:2–3 describes rest and blessing on the seventh day; verse 2 has a textual footnote about the finishing day.',
  },
  {
    prompt: 'How does Genesis describe the whole creation at the end of the sixth day?', child: 'At the end of day six, how is everything God made described?',
    answer: 'very good', wrong: ['unfinished', 'forgotten', 'worthless'], reference: 'Genesis 1:31',
    hint: 'The final assessment strengthens an earlier positive description.',
    explanation: 'The final assessment is very good. A reflection on caring for creation is an application of the story, not a claim that harm never occurs.',
    note: 'The NRSVue final assessment of the whole creation is more emphatic than the repeated earlier assessment.',
  },
  {
    prompt: 'In Genesis 2:7, from what earthly material is the first human formed?', child: 'In Genesis 2:7, what material from the ground is the first human made from?',
    answer: 'dust', accepted: ['dust of the ground', 'dust from the ground'], wrong: ['silver', 'glass', 'wool'], reference: 'Genesis 2:7',
    hint: 'Think of fine, dry earth.',
    explanation: 'The narrative pairs dust from the ground with God giving life. The Christ connection is a Christian reading of Adam alongside the New Testament.',
    note: 'NRSVue Genesis 2:7 describes the first human being formed from the ground. Paul later contrasts Adam and Christ in 1 Corinthians 15.',
    connection: {
      kind: 'type', title: 'Adam and Christ', oldTestament: 'Genesis 2:7', newTestament: '1 Corinthians 15:45–49',
      note: 'Paul contrasts Adam with Christ as the last Adam. Catholic teaching develops this connection in CCC 359. This is typology: Adam is a figure read in relation to Christ, rather than another name for Jesus. Christ\'s eternal existence is distinct from Adam\'s created beginning.',
      markers: ['Adam', 'first human'], sourceUrls: [CCC_ADAM, CCC_TYPES, ADAM_NT],
    },
  },
  {
    prompt: 'At the first Passover, what was placed on the doorposts and lintel?', child: 'In the first Passover story, what was put around the doorway?',
    answer: 'blood', accepted: ['the blood', "the lamb's blood", 'lamb blood'], wrong: ['salt', 'water', 'flour'], reference: 'Exodus 12:5–7', source: EXODUS12,
    hint: 'It came from the animal prepared for the meal.',
    explanation: 'The text describes blood on the doorway. The animal could be selected from sheep or goats; do not turn a familiar picture into an extra restriction.',
    note: 'The NRSVue instructions connect the Passover lamb with blood on the doorway and explicitly permit selection from sheep or goats.',
    connection: {
      kind: 'type', title: 'The Passover lamb and Christ', oldTestament: 'Exodus 12:5–7', newTestament: '1 Corinthians 5:7',
      note: 'Paul identifies Christ with the paschal lamb. Christian typology reads the Passover lamb in relation to Christ\'s saving death. The Exodus event also retains its own meaning in Israel\'s history; this is a type, not a claim that the animal was a human appearance of Christ.',
      markers: ['Passover lamb', 'Passover'], sourceUrls: [CCC_TYPES, LAMB_NT],
    },
  },
  {
    prompt: 'In Exodus 17, what comes from the rock at Horeb for the thirsty people?', child: 'What do the thirsty people receive from the rock at Horeb in Exodus 17?',
    answer: 'water', accepted: ['drinking water'], wrong: ['oil', 'grain', 'honey'], reference: 'Exodus 17:1–7', source: EXODUS17,
    hint: 'It is what thirsty people need to drink.',
    explanation: 'The narrative describes water coming from the rock. The later Christian connection comes from Paul\'s explicit reading of the wilderness story.',
    note: 'NRSVue Exodus 17 places this event at the rock at Horeb. The original narrative and Paul\'s later Christian interpretation are related but distinct readings.',
    connection: {
      kind: 'type', title: 'The rock and Christ', oldTestament: 'Exodus 17:1–7', newTestament: '1 Corinthians 10:1–4',
      note: 'Paul identifies the spiritual rock with Christ, and CCC 1094 reads the rock\'s water as a figure of Christ\'s gifts. This is a sourced Christian connection to Christ\'s presence and care, not an invented physical description of Jesus in Exodus.',
      markers: ['rock at Horeb', 'rock'], sourceUrls: [CCC_LITURGY, CCC_TYPES, ROCK_NT],
    },
  },
];

const matthew = [
  { prompt: 'Which Gospel begins with the family record studied in this topic?', child: 'Which Gospel are we reading in this family-record lesson?', answer: 'Matthew', wrong: ['Mark', 'Luke', 'John'], reference: 'Matthew 1:1–17', hint: 'It is the first Gospel in the usual New Testament order.', explanation: 'This family record opens Matthew. Gospel titles and chapter numbers help a reader find a passage.', note: 'The official Ignatius sample is headed as the Gospel according to Matthew and prints its opening family record.' },
  { prompt: 'Whose family record is introduced in Matthew 1:1?', child: 'Who is the family record in this Gospel opening about?', answer: 'Jesus', accepted: ['Jesus Christ'], wrong: ['Moses', 'Noah', 'Peter'], reference: 'Matthew 1:1', hint: 'He is the central figure of the Gospels.', explanation: 'The opening identifies Jesus Christ as the subject of the family record. The list connects the Gospel with earlier biblical history.', note: 'RSV–2CE Matthew 1:1 introduces Jesus Christ and names David and Abraham as significant ancestors.' },
  { prompt: 'With which ancestor does Matthew begin the sequence of generations?', child: 'Who comes first in the list of ancestors in Matthew 1:2?', answer: 'Abraham', wrong: ['Adam', 'Noah', 'Moses'], reference: 'Matthew 1:2', hint: 'He is the patriarch associated with Isaac.', explanation: 'The sequence begins with Abraham. This question asks where Matthew\'s list starts, not who was the first human.', note: 'The RSV–2CE sample begins its sequence with Abraham and Isaac; its commentary distinguishes Matthew\'s starting point from Luke\'s.' },
  { prompt: 'Which ancestor is explicitly described as a king in Matthew 1:6?', child: 'Who is called a king in Matthew 1:6?', answer: 'David', wrong: ['Isaac', 'Joseph', 'Obed'], reference: 'Matthew 1:6', hint: 'His name is also singled out in the opening verse.', explanation: 'David is explicitly described as king. Attend to the role assigned in the verse, rather than treating all names as interchangeable.', note: 'RSV–2CE Matthew 1:6 supplies the royal title for David. The study commentary connects this royal ancestry with the Gospel\'s presentation of Jesus.' },
  { prompt: 'Which woman is named as the mother of Obed in Matthew 1:5?', child: 'Who is named as Obed\'s mother in Matthew 1:5?', answer: 'Ruth', wrong: ['Mary', 'Sarah', 'Elizabeth'], reference: 'Matthew 1:5', hint: 'She also gives her name to an Old Testament book.', explanation: 'Ruth is named in the line leading through Obed and Jesse. Reading family relationships slowly is more useful than rushing through unfamiliar names.', note: 'The RSV–2CE sample includes Ruth in Matthew 1:5; this answer checks the printed relationship, not a later tradition.' },
  { prompt: 'Whose husband is Joseph called in Matthew 1:16?', child: 'Who is Joseph married to in Matthew 1:16?', answer: 'Mary', wrong: ['Martha', 'Ruth', 'Sarah'], reference: 'Matthew 1:16', hint: 'She is named immediately before the reference to Jesus\' birth.', explanation: 'Joseph is identified as Mary\'s husband. The verse changes the wording of the preceding father-to-child links; notice that difference.', note: 'The RSV–2CE study note explicitly calls attention to the changed wording about Joseph and Mary in verse 16.' },
  { prompt: 'How many generations does Matthew use for each of the three summary groups?', child: 'What number does Matthew give for each group of generations?', answer: '14', accepted: ['fourteen', 'fourteen generations'], wrong: ['7', '12', '40'], reference: 'Matthew 1:17', hint: 'The number is twice seven.', explanation: 'Matthew summarizes the generations in three groups of fourteen. The study note explains that the literary grouping is not an exhaustive census of every generation.', note: 'RSV–2CE Matthew 1:17 repeats the same number for each group. The accompanying Ignatius note warns against treating the family record as exhaustive.' },
  { prompt: 'According to the study note on Matthew 1:1, what does the title Christ mean?', child: 'What does Christ mean in the study note for Matthew 1:1?', answer: 'Anointed One', accepted: ['the Anointed One'], wrong: ['Roman governor', 'tax collector', 'village carpenter'], reference: 'Matthew 1:1; Ignatius study note', hint: 'It is a title associated with being set apart, rather than a surname.', explanation: 'The commentary explains Christ as a title meaning Anointed One, corresponding to Messiah. Distinguish the study note\'s explanation from the biblical verse itself.', note: 'This meaning is explained by the Ignatius commentary beside the RSV–2CE text. The explanation is not presented as extra words in Matthew\'s verse.' },
];

const neighbor = [
  { prompt: 'Which Gospel contains the parable of the compassionate Samaritan?', child: 'In which Gospel do we find the Good Samaritan story?', answer: 'Luke', wrong: ['Matthew', 'Mark', 'John'], reference: 'Luke 10:25–37', hint: 'The reference names the third Gospel in the usual order.', explanation: 'This parable appears in Luke. Knowing the reference helps us separate what the text says from details added in retellings.', note: 'The Archdiocese of Melbourne publishes this Gospel passage with an explicit original Jerusalem Bible copyright attribution.' },
  { prompt: 'Toward which town is the injured traveler going when the attack happens?', child: 'The traveler leaves Jerusalem. Which town is he heading toward?', answer: 'Jericho', wrong: ['Bethlehem', 'Nazareth', 'Capernaum'], reference: 'Luke 10:30', hint: 'Follow the direction of travel in the opening sentence of the story.', explanation: 'The journey runs from Jerusalem toward Jericho. Reversing the direction is an easy detail to misremember.', note: 'The Jerusalem Bible account supplies both places and the direction of the journey.' },
  { prompt: 'Who stops to care for the injured traveler?', child: 'Who stops and helps the hurt traveler?', answer: 'a Samaritan', accepted: ['Samaritan', 'the Samaritan', 'a Samaritan traveler', 'a Samaritan traveller'], wrong: ['a priest', 'a Levite', 'a Roman soldier'], reference: 'Luke 10:33–34', hint: 'The helper comes from the group named in the usual title of the parable.', explanation: 'The Samaritan stops to care for the traveler. His compassionate actions, rather than a title or social position, shape the lesson.', note: 'In the Jerusalem Bible narrative, compassion leads this traveler to practical care for the injured man.' },
  { prompt: 'Which pair sees the traveler but passes by without helping?', child: 'Which two people go past the injured traveler?', answer: 'a priest and a Levite', accepted: ['priest and Levite', 'the priest and the Levite', 'a Levite and a priest'], wrong: ['Mary and Martha', 'Peter and John', 'a shepherd and a fisherman'], reference: 'Luke 10:31–32', hint: 'The story names two religious roles before introducing the helper.', explanation: 'The priest and Levite both pass by. The passage does not tell us exactly why, so proposed motives should be identified as interpretations.', note: 'The Jerusalem Bible names both roles. Its narrative leaves their inner motives unstated; commentary should not be confused with an explicit verse.' },
  { prompt: 'Which two substances does the helper use while tending the wounds?', child: 'What two things does the helper pour on the wounds?', answer: 'oil and wine', accepted: ['wine and oil'], wrong: ['sand and salt', 'milk and honey', 'flour and water'], reference: 'Luke 10:34', hint: 'Look for the pair used while the wounds are bandaged.', explanation: 'The narrative names oil and wine. This is a detail of the ancient story, not first-aid advice for treating an injury today.', note: 'The Jerusalem Bible records this pair alongside bandaging. The question checks a narrative detail rather than recommending a treatment.' },
  { prompt: 'Where does the helper take the injured man for further care?', child: 'Where does the helper take the hurt man to look after him?', answer: 'an inn', accepted: ['inn', 'the inn'], wrong: ['a palace', 'a fishing boat', 'a watchtower'], reference: 'Luke 10:34', hint: 'It is a place where travelers can stay.', explanation: 'The man is brought to an inn. The assistance continues beyond the initial encounter on the road.', note: 'The Jerusalem Bible moves the story from roadside care to lodging and continuing care.' },
  { prompt: 'How many denarii does the helper initially give the innkeeper?', child: 'How many coins called denarii does the helper give the innkeeper?', answer: 'two', accepted: ['2', 'two denarii', '2 denarii'], wrong: ['one', 'five', 'ten'], reference: 'Luke 10:35', hint: 'It is the smallest positive even whole number.', explanation: 'The initial payment is two denarii, followed by a promise to cover additional expense. The text does not give a modern currency conversion.', note: 'The Jerusalem Bible specifies the initial payment and the promise of repayment. Any current-money estimate would require extra evidence.' },
  { prompt: 'What quality identifies the person who acted as a neighbor at the end of the story?', child: 'What caring quality shows who was a good neighbor?', answer: 'mercy', accepted: ['compassion', 'pity', 'showing mercy', 'showing compassion', 'showing pity'], wrong: ['fame', 'wealth', 'rank'], reference: 'Luke 10:36–37', hint: 'Think of care that responds to someone\'s suffering.', explanation: 'The answer identifies compassionate action. The final instruction calls the listener to act, rather than only name a social group.', note: 'The Jerusalem Bible answer describes taking pity on the injured man. This lesson accepts closely related words for the caring action.', extraNotes: [{ version: 'NRSVue', reference: 'Luke 10:36–37', note: 'NRSVue expresses the answer in terms of showing mercy. Both checked readings direct attention to an action of care.', sourceUrl: NRS_NEIGHBOR }] },
];

// KJV serves as a familiar baseline, not as a claim that other editions are
// wrong whenever their wording differs. Every comparison was checked in context.
const kjvComparisons = [
  'KJV baseline: Genesis opens with a completed-creation statement; NRSVue frames the opening as God beginning creation and gives an alternate rendering in a footnote.',
  'KJV baseline: light appears at the first spoken command, as in NRSVue. In the preceding verse KJV uses Spirit language where the NRSVue main text uses wind.',
  'KJV baseline: the singular word man is followed by male and female together; NRSVue uses humans. Both connect humanity with the divine image.',
  'KJV baseline: both ending the work and resting are assigned to day seven. NRSVue prints day six for finishing, but day seven for resting, with a footnote.',
  'KJV baseline: the whole creation receives the same emphatic positive assessment as in NRSVue. The strength of this final assessment is the point being checked.',
  'KJV baseline: the first human is formed from ground dust, as in NRSVue; KJV then describes a living soul where NRSVue describes a living being.',
  'KJV baseline: the animal may come from sheep or goats, and its blood is applied around the doorway. NRSVue preserves both details with updated architectural wording.',
  'KJV baseline: the rock is located in Horeb and supplies drink for the people; NRSVue retains those details. Neither Exodus wording alone names Jesus in this scene.',
  'KJV baseline: the passage belongs to the Gospel of Matthew, the same book as the checked RSV–2CE sample. The book identification is unchanged.',
  'KJV baseline: the opening identifies Jesus Christ, just as RSV–2CE does. The family record has the same central subject despite differing sentence style.',
  'KJV baseline: Abraham begins the sequence, followed by Isaac. RSV–2CE expresses the relationship with father language rather than the older verb begat.',
  'KJV baseline: David is explicitly given the royal title in verse 6, as in RSV–2CE. That title distinguishes him from other names in the list.',
  'KJV baseline: Ruth is linked to Obed in the same relationship as in RSV–2CE. Some neighboring names use older spellings in KJV, but Ruth and Obed do not.',
  'KJV baseline: Joseph is called the husband of Mary, matching RSV–2CE. Notice that neither wording continues the earlier father-to-child formula for Jesus.',
  'KJV baseline: the three summary groups each contain fourteen generations, as in RSV–2CE. The explanation of literary grouping comes from commentary, not an added KJV verse.',
  'KJV baseline: Matthew uses the title Christ, as does RSV–2CE. The meaning Anointed One is explained in the Ignatius study note; KJV does not insert that gloss here.',
  'KJV baseline: the parable is located in Luke, as in the Jerusalem Bible source. Familiar story titles help readers locate it but are not a substitute for the reference.',
  'KJV baseline: the journey runs from Jerusalem to Jericho, matching the Jerusalem Bible. The starting city and destination must not be reversed.',
  'KJV baseline: a Samaritan feels compassion and helps the traveler, matching the Jerusalem Bible. The wording differs slightly while the helper and action remain the same.',
  'KJV baseline: the priest and Levite both pass by, as in the Jerusalem Bible. Neither account supplies their exact private motives.',
  'KJV baseline: both oil and wine are named in caring for the wounds, matching the Jerusalem Bible. This is the story\'s description, not a modern medical instruction.',
  'KJV baseline: the injured man is brought to an inn, matching the Jerusalem Bible. KJV\'s older word beast refers to the animal carrying him, not a different destination.',
  'KJV baseline: the payment is called two pence; the Jerusalem Bible names two denarii. The older English expression is not a conversion into modern British pennies.',
  'KJV baseline: the closing answer describes showing mercy, close to the Jerusalem Bible\'s pity wording. Both focus on compassionate action rather than rank.',
];

function kjvSource(topicId, row) {
  if (topicId === 'bible-matthew') return 'https://www.biblegateway.com/passage/?search=Matthew+1%3A1-17&version=KJV';
  if (topicId === 'bible-neighbor') return 'https://www.biblegateway.com/passage/?search=Luke+10%3A25-37&version=KJV';
  return (row.source ?? GENESIS).replace('version=NRSVUE', 'version=KJV');
}

function build(rows, topicId, version, sourceUrl, offset) {
  return rows.map((row, index) => {
    const adult = `In a study discussion: ${row.prompt}`;
    const examples = {
      child: 'A helper can read a short section aloud. Listen once, then explain one detail in your own words.',
      teen: 'Compare a brief reading with a retelling. Separate details on the page from ideas added by the storyteller.',
      adult: 'In a reading group, distinguish a textual observation, a Christian interpretation, and a personal application.',
    };
    const values = [row.answer, ...row.wrong];
    const shift = index % values.length;
    const explanation = `${row.explanation} Priest guide: this is an original editorial teaching note.`;
    const item = {
      id: `bible-${String(offset + index + 1).padStart(2, '0')}`, subject: 'bible', topicId,
      prompt: row.prompt, answer: row.answer, accepted: [row.answer, ...(row.accepted ?? [])],
      choices: [...values.slice(shift), ...values.slice(0, shift)], hint: row.hint,
      explanation, example: examples.teen,
      byAge: {
        child: { prompt: row.child, hint: row.hint, explanation: `${explanation} You may ask a helper to read it again.`, example: examples.child },
        teen: { prompt: row.prompt, hint: row.hint, explanation, example: examples.teen },
        adult: { prompt: adult, hint: row.hint, explanation: `${explanation} Reflection is optional and is not graded.`, example: examples.adult },
      },
      sourceNote: `Original paraphrase and questions; KJV comparison baseline alongside ${version}, ${row.reference}. Checked sources: ${kjvSource(topicId, row)} and ${row.source ?? sourceUrl}. Translation labels identify the checked source, not a verbatim quotation.`,
      translationNotes: [
        { version: 'KJV', reference: row.reference.split(';')[0], note: kjvComparisons[offset + index], sourceUrl: kjvSource(topicId, row) },
        { version, reference: row.reference, note: row.note, sourceUrl: row.source ?? sourceUrl },
        ...(row.extraNotes ?? []),
      ],
    };
    if (row.connection) item.christConnection = row.connection;
    return item;
  });
}

export const bibleItems = [
  ...build(foundations, 'bible-foundations', 'NRSVue', GENESIS, 0),
  ...build(matthew, 'bible-matthew', 'RSV–2CE', MATTHEW, 8),
  ...build(neighbor, 'bible-neighbor', 'Jerusalem Bible', NEIGHBOR, 16),
];
