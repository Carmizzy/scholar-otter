import { bibleSubject, bibleTopics, bibleItems } from './bible-content.js';
// Original starter lessons. Provenance and review limits are recorded in sources/.
// No generated content, remote assets, or AI services are used during learning.
export const subjects = [
  { id: 'math', title: 'Math', subtitle: 'Make everyday numbers make sense.', color: '#d99635', icon: '＋' },
  { id: 'science', title: 'Science', subtitle: 'Notice, question, and understand.', color: '#4d9e83', icon: '✦' },
  { id: 'english', title: 'English', subtitle: 'Build confidence with words.', color: '#788ac7', icon: 'Aa' },
  { id: 'tagalog', title: 'Tagalog', subtitle: 'Make a connection, one word at a time.', color: '#ce725a', icon: 'T' },
  { id: 'python', title: 'Intro to Coding', subtitle: 'Read your first lines of Python.', color: '#597f99', icon: '</>' },
];

export const topics = [
  { id: 'math-addition', subject: 'math', title: 'Addition +', description: 'Put numbers together and find the total.' },
  { id: 'math-subtraction', subject: 'math', title: 'Subtraction -', description: 'Take away, compare, and find the difference.' },
  { id: 'math-multiplication', subject: 'math', title: 'Multiplication *', description: 'Find the total in equal groups.' },
  { id: 'math-division', subject: 'math', title: 'Division /', description: 'Share a total into equal groups.' },
  { id: 'science-materials', subject: 'science', title: 'Matter around us', description: 'Solids, liquids, gases, and changes you can notice.' },
  { id: 'science-living', subject: 'science', title: 'Living things', description: 'Plants, animals, and the things they need.' },
  { id: 'science-earth', subject: 'science', title: 'Earth and sky', description: 'Daylight, weather, water, and our place in space.' },
  { id: 'english-words', subject: 'english', title: 'Words at work', description: 'Recognize naming, action, and describing words.' },
  { id: 'english-sentences', subject: 'english', title: 'Build a sentence', description: 'Practice everyday grammar and word forms.' },
  { id: 'english-reading', subject: 'english', title: 'Read for meaning', description: 'Find details and reasons in short everyday passages.' },
  { id: 'tagalog-greetings', subject: 'tagalog', title: 'Start a conversation', description: 'Greetings, thanks, and simple replies.' },
  { id: 'tagalog-people', subject: 'tagalog', title: 'People and connections', description: 'Family, friends, and names.' },
  { id: 'tagalog-numbers', subject: 'tagalog', title: 'Count from one to eight', description: 'Practice native Tagalog counting words.' },
  { id: 'tagalog-food', subject: 'tagalog', title: 'At the table', description: 'Water, rice, bread, and market essentials.' },
  { id: 'tagalog-everyday', subject: 'tagalog', title: 'Around your day', description: 'Useful words for places, objects, and help.' },
  { id: 'tagalog-nature', subject: 'tagalog', title: 'Out in nature', description: 'Common animals, plants, and weather words.' },
  { id: 'python-variables', subject: 'python', title: 'Names and values', description: 'Read assignments, updates, and simple output.' },
  { id: 'python-data', subject: 'python', title: 'Numbers and text', description: 'Predict arithmetic, string operations, and conversions.' },
  { id: 'python-flow', subject: 'python', title: 'Choices and loops', description: 'Trace comparisons, branches, and short repeating steps.' },
];

const rotate = (values, count) => [...values.slice(count % values.length), ...values.slice(0, count % values.length)];
const bands = ['child', 'teen', 'adult'];
const numberWords = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

function options(answer, distractors, index) {
  return rotate([String(answer), ...distractors.map(String)], index % 4);
}

// Math contexts change by age; the arithmetic and answer key stay the same.
const mathRows = [
  ['addition', 2, 3, '+', ['You have 2 pencils and find 3 more. How many pencils?', 'Your group has 2 members and 3 join. How many members?', 'You buy 2 apples and then 3 more. How many apples?']],
  ['addition', 4, 4, '+', ['There are 4 birds on each of 2 branches. How many birds?', 'You do 4 minutes of warmup and 4 minutes of stretching. How many minutes?', 'You work 4 hours in the morning and 4 later. How many hours?']],
  ['addition', 6, 1, '+', ['A shelf has 6 books. Add 1 book. How many now?', 'A playlist has 6 tracks. You add 1. How many tracks?', 'A tray has 6 cups. You add 1. How many cups?']],
  ['addition', 7, 3, '+', ['You have 7 blocks and get 3 more. How many blocks?', 'You score 7 points and then 3. What is your total?', 'You save 7 dollars and add 3 dollars. How many dollars?']],
  ['addition', 8, 5, '+', ['A box has 8 crayons. You add 5. How many crayons?', 'You read 8 pages and then 5 more. How many pages?', 'You pack 8 orders and then 5 more. How many orders?']],
  ['addition', 9, 6, '+', ['There are 9 red beads and 6 blue beads. How many beads?', 'You have 9 photos and take 6 more. How many photos?', 'A bus has 9 riders and 6 get on. How many riders?']],
  ['addition', 12, 4, '+', ['You collect 12 leaves and then 4 more. How many leaves?', 'You answer 12 questions and then 4 more. How many questions?', 'You stock 12 jars and then 4 more. How many jars?']],
  ['addition', 15, 5, '+', ['A basket has 15 balls. Add 5. How many now?', 'You practice for 15 minutes and then 5 more. How many minutes?', 'A trip takes 15 minutes plus a 5-minute stop. How many minutes?']],
  ['subtraction', 5, 2, '-', ['You have 5 stickers and give away 2. How many remain?', 'You have 5 tasks and finish 2. How many remain?', 'You buy 5 bananas and use 2. How many remain?']],
  ['subtraction', 8, 3, '-', ['There are 8 toy cars. You put 3 away. How many remain?', 'You have 8 photos and delete 3. How many remain?', 'You have 8 tickets and use 3. How many remain?']],
  ['subtraction', 10, 4, '-', ['You have 10 grapes and eat 4. How many remain?', 'A team needs 10 players and has 4. How many more are needed?', 'An item costs 4 dollars. You pay 10 dollars. How many dollars change?']],
  ['subtraction', 9, 9, '-', ['A box has 9 balls. All 9 are taken out. How many remain?', 'You have 9 tasks and complete all 9. How many remain?', 'You owe 9 dollars and repay 9 dollars. How many dollars remain owed?']],
  ['subtraction', 12, 5, '-', ['There are 12 cookies and 5 are eaten. How many remain?', 'You need 12 points and have 5. How many more are needed?', 'A 12-seat table has 5 guests. How many seats are empty?']],
  ['subtraction', 15, 6, '-', ['You have 15 beads and use 6. How many remain?', 'You borrow 15 books and return 6. How many remain borrowed?', 'You have 15 dollars and spend 6. How many dollars remain?']],
  ['subtraction', 18, 8, '-', ['There are 18 blocks and you move 8. How many stay?', 'You plan 18 minutes of practice and finish 8. How many minutes remain?', 'A box holds 18 items and you sell 8. How many remain?']],
  ['subtraction', 20, 7, '-', ['You have 20 stickers and use 7. How many remain?', 'You plan 20 questions and answer 7. How many remain?', 'A bus has 20 riders and 7 leave. How many riders remain?']],
  ['groups', 2, 3, '×', ['There are 2 bags with 3 marbles each. How many marbles?', 'You have 2 sets of 3 exercise repetitions. How many repetitions?', 'You buy 2 packs of 3 rolls. How many rolls?']],
  ['groups', 3, 4, '×', ['There are 3 rows of 4 stars. How many stars?', 'Three friends each bring 4 snacks. How many snacks?', 'There are 3 tables with 4 chairs each. How many chairs?']],
  ['groups', 4, 2, '×', ['There are 4 pairs of socks. How many socks?', 'Four bicycles each have 2 wheels. How many wheels?', 'You buy 4 items at 2 dollars each. What is the cost in dollars?']],
  ['groups', 5, 3, '×', ['There are 5 boxes with 3 toys each. How many toys?', 'Five practice rounds each take 3 minutes. How many minutes?', 'You make 5 orders of 3 sandwiches. How many sandwiches?']],
  ['groups', 6, 2, '÷', ['Share 6 blocks equally between 2 people. How many each?', 'Split 6 tasks equally between 2 teammates. How many each?', 'Split 6 dollars equally between 2 people. How many dollars each?']],
  ['groups', 12, 3, '÷', ['Share 12 beads equally into 3 bowls. How many in each?', 'Place 12 players into 3 equal teams. How many in each?', 'Pack 12 jars into 3 equal boxes. How many in each?']],
  ['groups', 8, 4, '÷', ['Share 8 apples equally among 4 people. How many each?', 'Split 8 tasks equally among 4 teammates. How many each?', 'Divide 8 liters equally among 4 containers. How many liters each?']],
  ['groups', 20, 5, '÷', ['Put 20 counters into 5 equal groups. How many in each?', 'Share 20 points equally among 5 players. How many each?', 'Spread 20 work hours equally over 5 days. How many hours per day?']],
];

const mathItems = mathRows.map(([topic, a, b, operation, prompts], index) => {
  const result = operation === '+' ? a + b : operation === '-' ? a - b : operation === '×' ? a * b : a / b;
  const working = operation === '+' ? `Combine the two amounts: ${a} + ${b} = ${result}.`
    : operation === '-' ? `Start with ${a} and take away ${b}: ${a} - ${b} = ${result}.`
      : operation === '×' ? `Add ${b} a total of ${a} times: ${Array(a).fill(b).join(' + ')} = ${result}.`
        : `There are ${b} equal groups. ${b} × ${result} = ${a}, so each group has ${result}.`;
  const mistake = operation === '+' ? 'Keep both amounts; adding is different from taking away.'
    : operation === '-' ? 'Subtract the amount removed, rather than adding it to the starting total.'
      : operation === '×' ? 'Multiply the number of groups by the amount in each; adding just the two numbers counts something different.'
        : 'The answer is the amount in one group, not the number of groups. Check by multiplying back.';
  const hint = operation === '+' ? 'Start at the first number and count on by the second.'
    : operation === '-' ? 'Count backward by the amount taken away, or count up to find the difference.'
      : operation === '×' ? 'Draw the equal groups, or use repeated addition.' : 'Share one at a time into equal groups, then count one group.';
  const explanation = `${working} ${mistake}`;
  const example = `${a} ${operation} ${b} = x`;
  const wrong = [result + 1, result + 2, result > 0 ? result - 1 : 3];
  return {
    // Keep exercise identities stable so earlier answers and review dates survive the split.
    id: `math-${String(index + 1).padStart(2, '0')}`, subject: 'math', topicId: `math-${topic==='groups'?(operation==='×'?'multiplication':'division'):topic}`,
    prompt: prompts[1], answer: String(result), accepted: [String(result), numberWords[result]],
    choices: options(result, wrong, index), hint, explanation, example, math: { a, b, operation },
    byAge: Object.fromEntries(bands.map((band, i) => [band, {
      prompt: prompts[i], hint, example,
      explanation: i === 0 ? `${working} You can draw the amounts to check.` : i === 1 ? explanation : `${explanation} Use the same operation to check an everyday total or share.`,
    }])),
    sourceNote: 'Original arithmetic exercise; answer recomputed from operands in tests/content.test.js.',
  };
});

// Each science row has three contexts, one answer, three wrong alternatives,
// a conceptual hint, and an explanation that explicitly addresses a misconception.
const scienceRows = [
  ['materials', ['An ice cube stays in its own shape. What state of matter is it?', 'An ice cube keeps its shape when moved to a plate. What state is it?', 'Ice in a tray holds a fixed shape. What state of matter is it?'], 'solid', ['liquid', 'gas', 'light'], 'A solid usually keeps its own shape.', 'Ice is solid water. Being cold does not make something a gas.', 'A stone is a solid; it does not flow to fill the bottom of a cup.'],
  ['materials', ['Water pours into a cup and takes its shape. What state is it?', 'You pour water from a bottle into a bowl. What state is the water?', 'Water flows and takes the shape of its container. What state is it?'], 'liquid', ['solid', 'gas', 'sound'], 'Think of a material that flows but keeps about the same volume.', 'Water in a cup is a liquid. A container changes its shape, not its state.', 'Juice poured into a glass is a liquid.'],
  ['materials', ['Air spreads through a room. What state of matter is air?', 'Air fills an inflated ball. What state of matter is the air?', 'Air expands to fill available space. What state of matter is it?'], 'gas', ['solid', 'liquid', 'light'], 'It has no fixed shape or fixed volume.', 'Air is a mixture of gases. Something can be matter even when you cannot see it.', 'A balloon contains gas even though the balloon itself is solid.'],
  ['materials', ['Ice becomes water in a warm room. What is this change called?', 'Ice in a drink turns to liquid. What is that change called?', 'Frozen water changes into liquid water. Name the process.'], 'melting', ['freezing', 'condensation', 'evaporation'], 'The starting state is solid and the ending state is liquid.', 'Melting changes a solid into a liquid. Freezing is the change in the opposite direction.', 'A frozen ice pop melts when it warms enough.'],
  ['materials', ['Liquid water turns into ice. What is this change called?', 'A tray of water becomes ice in a freezer. Name the process.', 'Water changes from a liquid to a solid. Name this process.'], 'freezing', ['melting', 'evaporation', 'condensation'], 'The liquid becomes a solid.', 'Freezing changes liquid water into solid ice. Melting would turn ice back into liquid.', 'Water in an ice tray freezes into cubes.'],
  ['materials', ['A puddle dries as water enters the air. What process is this?', 'Water leaves a wet shirt and enters the air as gas. Name the process.', 'Water at the surface of a puddle changes to water vapor. Name this process.'], 'evaporation', ['freezing', 'melting', 'condensation'], 'Liquid water is becoming a gas.', 'Evaporation changes liquid water to water vapor. Water need not boil to evaporate.', 'A wet towel dries as water evaporates into the surrounding air.'],
  ['materials', ['Water drops appear outside a cold glass. What process makes them?', 'Water vapor cools into drops on a cold bottle. Name the process.', 'Water vapor in room air becomes liquid drops on a cold surface. Name this change.'], 'condensation', ['melting', 'freezing', 'evaporation'], 'Water in the air is changing from gas to liquid.', 'Condensation makes liquid drops from water vapor. The drops outside the glass did not pass through the glass.', 'A cool mirror can collect liquid drops when moist air touches it.'],
  ['materials', ['A lamp gives off something that lets you see. What is it?', 'A flashlight helps you see a dark path. What does it emit?', 'A reading lamp illuminates a page. Which form of energy makes it visible?'], 'light', ['soil', 'water', 'plastic'], 'It reaches your eyes from the source or after reflection.', 'Light lets us see objects when it reaches our eyes. Light is energy, rather than a solid material like plastic.', 'A lamp emits light; a mirror reflects light.'],
  ['living', ['Which part of a plant usually takes in water from the soil?', 'Which plant structure usually absorbs water from soil?', 'Which part of a typical garden plant absorbs water from the soil?'], 'roots', ['petals', 'seeds', 'fruit'], 'Look at the part that usually grows below the soil.', 'Roots take up water and dissolved minerals. Leaves mainly collect light, and petals are not the main water-absorbing part.', 'A seedling grows roots into damp soil.'],
  ['living', ['Which plant part usually collects sunlight to make food?', 'Which plant part usually has a broad surface for collecting light?', 'Which plant organs typically collect most of the light used to make sugars?'], 'leaves', ['roots', 'fruit', 'seeds'], 'These parts are often green and spread out above the ground.', 'Leaves typically collect sunlight for photosynthesis. Plants make sugars rather than eating soil.', 'A leaf uses light to help the plant make sugars.'],
  ['living', ['What gas do people take in from air to help their bodies release energy?', 'Which gas from air do human cells use to release energy from food?', 'Which gas in inhaled air supports energy release in human cells?'], 'oxygen', ['helium', 'hydrogen', 'carbon dioxide'], 'It is one component of the air, not all of the air.', 'Human cells use oxygen in aerobic respiration. Air is a mixture; it is not pure oxygen.', 'Breathing brings oxygen-containing air into the lungs.'],
  ['living', ['An animal eats plants. What word describes that kind of diet?', 'Which word describes an animal whose natural diet is plants?', 'What is an animal that feeds on plant material called?'], 'herbivore', ['carnivore', 'omnivore', 'mineral'], 'The beginning herb- is connected with plants.', 'An herbivore eats plants. A carnivore eats animals; an omnivore eats both plant and animal material.', 'A cow is a familiar herbivore.'],
  ['living', ['An animal eats both plants and other animals. What is it called?', 'What do we call an animal that eats both plant and animal foods?', 'Which dietary category includes animals that eat plants and animals?'], 'omnivore', ['herbivore', 'carnivore', 'plant'], 'The beginning omni- means all or many kinds.', 'An omnivore eats both plant and animal foods. It does not have to eat every possible food.', 'Many bears are omnivores.'],
  ['living', ['What do we call the place where a living thing naturally lives?', 'What word names the natural home of a living thing?', 'What term describes the natural environment where an organism lives?'], 'habitat', ['season', 'planet', 'temperature'], 'Think of its home and the conditions around it.', 'A habitat is an organism\'s natural home or environment. A habitat can be much smaller than an entire planet.', 'A pond is a habitat for many organisms.'],
  ['living', ['How many legs does an adult insect have?', 'A beetle is an insect. How many legs does an adult beetle have?', 'How many legs are characteristic of adult insects?'], 'six', ['four', 'eight', 'ten'], 'Count three pairs of legs.', 'Adult insects have six legs. Spiders have eight and are arachnids, not insects.', 'Three pairs means 2 + 2 + 2 = 6 legs.'],
  ['living', ['A seed starts to grow. What is this process called?', 'A seed sprouts after getting suitable conditions. Name this process.', 'What is the process in which a seed begins to grow into a new plant?'], 'germination', ['condensation', 'erosion', 'freezing'], 'It is the name for the start of growth from a seed.', 'Germination is the start of growth from a seed. Many seeds need water, oxygen, and a suitable temperature; light needs vary.', 'A bean seed begins germination before its first leaves open.'],
  ['earth', ['What star gives Earth most of its daylight?', 'Which star is the main source of Earth\'s daylight?', 'Which nearby star supplies most of the energy reaching Earth\'s surface?'], 'the Sun', ['the Moon', 'Mars', 'Venus'], 'It is our solar system\'s star.', 'The Sun produces its own light. The Moon mostly shines by reflecting sunlight.', 'Sunlight can illuminate a window and warm the floor.'],
  ['earth', ['What movement of Earth causes day and night?', 'Earth has daylight on one side and night on the other. Which motion changes them?', 'Which motion of Earth produces the daily cycle of daylight and darkness?'], 'rotation', ['evaporation', 'erosion', 'germination'], 'Think of Earth turning around its own axis.', 'Earth\'s rotation causes day and night. Its yearly orbit around the Sun is a different motion.', 'The side facing the Sun has daylight as Earth turns.'],
  ['earth', ['Does the Moon make most of the visible light we see from it, or reflect sunlight?', 'What is the main source of the Moon\'s visible light as seen from Earth?', 'The Moon is bright in the sky. How does it get most of its visible illumination?'], 'reflected sunlight', ['its own fire', 'streetlights', 'lightning'], 'A bright object can reflect light made somewhere else.', 'Most visible moonlight is reflected sunlight. The Moon is not a star producing that light.', 'A mirror can look bright because it reflects light.'],
  ['earth', ['Water falls from clouds as rain. What is this part of the water cycle called?', 'Rain and snow fall from clouds. What is the general name for this?', 'What term includes rain, snow, and other water falling from clouds?'], 'precipitation', ['evaporation', 'germination', 'rotation'], 'The water is falling from clouds to the ground.', 'Precipitation is water falling from clouds. Evaporation moves liquid water into the air as vapor.', 'Rain, snow, and hail are forms of precipitation.'],
  ['earth', ['Which tool measures how hot or cold something is?', 'Which instrument measures temperature?', 'Which tool would you use to measure room temperature?'], 'thermometer', ['ruler', 'clock', 'compass'], 'Its reading is a temperature, often in degrees.', 'A thermometer measures temperature. A ruler measures length, while a clock measures time.', 'A thermometer might show a room temperature of 20 °C.'],
  ['earth', ['Which force pulls a dropped ball toward the ground?', 'Which force pulls a falling object toward Earth?', 'Which force attracts objects toward Earth\'s center?'], 'gravity', ['evaporation', 'sunlight', 'germination'], 'This attraction acts even when nothing is touching the falling object.', 'Gravity attracts masses. Air resistance can change how fast an object falls, but it does not create this downward attraction.', 'A ball falls after you release it because of gravity.'],
  ['earth', ['What do we call the weather conditions outside today?', 'The forecast says it is rainy today. Is this weather or climate?', 'A report describes today\'s wind and rain. Which term describes these short-term conditions?'], 'weather', ['climate', 'habitat', 'orbit'], 'Think about a short time, such as today.', 'Weather is short-term atmospheric conditions. Climate describes long-term patterns and averages.', 'Today can be rainy even in a region with a generally dry climate.'],
  ['earth', ['Water and wind can carry soil away. What is this called?', 'A stream carries loosened soil downstream. Name the movement of this material.', 'Which process transports soil or rock particles by water, wind, or other agents?'], 'erosion', ['condensation', 'germination', 'rotation'], 'The key idea is that the material is moved to another place.', 'Erosion transports material. Weathering breaks material down; the terms describe related but different processes.', 'A river can carry sand from one place to another by erosion.'],
];

const scienceContexts = [
  'Compare a wooden block with water poured into a bowl.',
  'A wooden block keeps its shape when moved; poured water behaves differently.',
  'An empty-looking bottle still contains air.',
  'Butter can become runny when it warms enough.',
  'An ice tray can change water into cubes in a freezer.',
  'A wet towel can dry even when its water is not boiled.',
  'A cool mirror can collect water drops from humid air.',
  'A mirror reflects energy arriving from a lamp.',
  'A plant has structures above the ground and others growing into the soil.',
  'A plant uses some of the energy arriving from the Sun to make sugars.',
  'The air around us is a mixture of several gases.',
  'A cow eats grass; a lion eats other animals. Their diets differ.',
  'A bear may eat both berries and fish.',
  'A pond provides water, shelter, and food for many living things.',
  'A spider has eight legs, but it belongs to a different group from insects.',
  'A dry bean can start growing after it receives suitable conditions.',
  'A streetlamp makes its own illumination; a mirror reflects illumination.',
  'A globe can turn around its own axis or travel along a path; these are different motions.',
  'A mirror appears bright when it redirects illumination from a lamp.',
  'Water can enter the air from a puddle and later fall from clouds.',
  'Different tools measure different properties: a ruler measures length.',
  'A magnet can pull an iron object without touching it. Falling objects involve a different force.',
  'A region with usually dry summers can still have one rainy day.',
  'Breaking rock into pieces and carrying those pieces away are different processes.',
];
const scienceItems = scienceRows.map(([topic, prompts, answer, wrong, hint, explanation], index) => ({
  id: `science-${String(index + 1).padStart(2, '0')}`, subject: 'science', topicId: `science-${topic}`,
  prompt: prompts[1], answer, accepted: [answer, ...(answer === 'six' ? ['6'] : answer === 'the Sun' ? ['sun'] : answer === 'reflected sunlight' ? ['sunlight', 'reflection of sunlight'] : answer === 'rotation' ? ['Earth\'s rotation', 'spinning', 'Earth spinning'] : [])],
  choices: options(answer, wrong, index), hint, explanation, example: scienceContexts[index],
  byAge: Object.fromEntries(bands.map((band, i) => [band, {
    prompt: prompts[i], hint, example: scienceContexts[index],
    explanation: i === 0 ? `${explanation.split('. ')[0]}. ${scienceContexts[index]}` : i === 1 ? explanation : `${explanation} Apply the definition to the process rather than its appearance alone.`,
  }])),
  sourceNote: 'Original elementary science explanation; basic stable concepts, with explicit limits and misconceptions. See sources/learning-psychology/DESIGN-NOTES.md.',
}));

// English grammar practice is not advertised as phonics instruction or a full
// reading-remediation course. Only the missing word/short answer is graded.
const englishRows = [
  ['words', ['In "The bird sings," which word names an animal?', 'In "A bird landed nearby," which word is a noun naming an animal?', 'In "A bird rests outside the office," which word names an animal?'], 'bird', ['sings', 'nearby', 'rests'], 'Find the word for the living thing, rather than what it does.', 'Bird is a noun naming an animal. Sings and rests are action words in these sentences.', 'In "The cat sleeps," cat names the animal.'],
  ['words', ['In "We walk to the park," which word tells what we do?', 'In "They walk to practice," which word is the action verb?', 'In "I walk to the store," which word expresses the action?'], 'walk', ['park', 'store', 'they'], 'Ask: what is the person or group doing?', 'Walk expresses an action. The place a person walks to is not the action.', 'In "We cook dinner," cook is the action verb.'],
  ['words', ['Which word describes the ball in "a blue ball"?', 'Which adjective describes the bag in "a blue bag"?', 'Which adjective describes the label in "a blue label"?'], 'blue', ['ball', 'bag', 'label'], 'Look for the color word.', 'Blue describes a noun. Ball, bag, and label name things instead.', 'In "a small box," small is the describing word.'],
  ['words', ['What word means the opposite of hot?', 'Choose the opposite of hot when describing temperature.', 'Which word contrasts with hot on a temperature label?'], 'cold', ['warm', 'large', 'fast'], 'Think of the temperature of ice.', 'Cold is the opposite of hot in this context. Warm is closer to hot, not its opposite.', 'Opposites describe contrasting things, such as high and low.'],
  ['words', ['What word means nearly the same as small?', 'Which word is closest in meaning to small?', 'Which word can replace small when describing size?'], 'little', ['huge', 'noisy', 'heavy'], 'Look for a word about a low size, not sound or weight.', 'Little and small can both describe size. Heavy describes weight, so it is not a synonym here.', 'Big and large are words with similar meanings.'],
  ['words', ['Which word means more than one book?', 'Choose the regular plural of book.', 'A list includes more than one book. Which plural form fits?'], 'books', ['book', 'booked', 'booking'], 'For this regular noun, add -s.', 'Books is the plural noun. Booked and booking are forms of a verb, not the requested plural.', 'One cup becomes two cups.'],
  ['words', ['Which word can replace Maya in "Maya reads"?', 'Replace the name Maya with a subject pronoun; Maya uses she/her.', 'Maya uses she/her pronouns. Which subject pronoun replaces Maya?'], 'she', ['her', 'them', 'hers'], 'The pronoun is doing the action, rather than receiving it.', 'She is a subject pronoun: "She reads." Her is used differently, such as "I help her."', 'If Alex uses he/him, "Alex cooks" can become "He cooks."'],
  ['words', ['Which word tells where the ball is in "under the chair"?', 'Which preposition shows position in "under the table"?', 'Which word shows a spatial relationship in "under the desk"?'], 'under', ['chair', 'table', 'desk'], 'It tells the relationship between the object and its location.', 'Under is a preposition showing position. Chair, table, and desk name the objects involved.', 'In "above the shelf," above shows position.'],
  ['sentences', ['Fill the gap: I ___ ready to play.', 'Fill the gap: I ___ ready for practice.', 'Fill the gap: I ___ ready for the meeting.'], 'am', ['is', 'are', 'be'], 'Match the present form of be with I.', 'Use am with I in the simple present: "I am." Is goes with he, she, or it.', 'She is here. We are here. Match the form to the subject.'],
  ['sentences', ['Fill the gap: She ___ drawing a picture.', 'Fill the gap: She ___ preparing for practice.', 'Fill the gap: She ___ preparing a report.'], 'is', ['am', 'are', 'be'], 'The subject is one person: she.', 'Use is with she: "She is." Are would match they, we, or you.', 'I am reading. They are reading. Match the form to the subject.'],
  ['sentences', ['Fill the gap: They ___ playing outside.', 'Fill the gap: They ___ working on a project.', 'Fill the gap: They ___ waiting for the bus.'], 'are', ['am', 'is', 'be'], 'Use the present form of be that matches they.', 'Use are with they: "They are." Is does not match this plural subject.', 'He is ready. I am ready. Match the form to the subject.'],
  ['sentences', ['Fill the gap: I have ___ apple.', 'Fill the gap: Bring ___ apple for a snack.', 'Fill the gap: Please add ___ apple to the order.'], 'an', ['a', 'am', 'is'], 'The next word begins with a vowel sound.', 'Use an before the vowel sound at the start of apple. The sound, not just the letter, controls a or an.', 'A pear uses a before its initial consonant sound.'],
  ['sentences', ['Fill the gap: Yesterday I ___ to the park.', 'Fill the gap: Yesterday I ___ to practice.', 'Fill the gap: Yesterday I ___ to work.'], 'walked', ['walk', 'walking', 'walks'], 'Yesterday tells you the action is in the past.', 'Walked is the simple past of walk. Walks is a present-tense form, so it does not match yesterday.', 'Today I cook; yesterday I cooked.'],
  ['sentences', ['Fill the gap: He ___ a red kite.', 'Fill the gap: He ___ a new notebook.', 'Fill the gap: He ___ an appointment today.'], 'has', ['have', 'having', 'am'], 'The subject is he, in the present.', 'Use has with he, she, or it in the simple present. Use have with I, you, we, or they.', 'I have a bag. We have bags. Different subjects can need different verb forms.'],
  ['sentences', ['Fill the gap: We ___ books after lunch every day.', 'Fill the gap: We ___ books after practice every day.', 'Fill the gap: We ___ the notices every morning.'], 'read', ['reads', 'reading', 'is'], 'For a regular habit with we, use the base form of the verb.', 'Use read with we for this present habit. Reads goes with he, she, or it.', 'They work every day. She works every day.'],
  ['sentences', ['Fill the gap: Sam and I ___ a puzzle together every day.', 'Fill the gap: Sam and I ___ a practice game every day.', 'Fill the gap: Sam and I ___ the schedule together every week.'], 'check', ['checks', 'checking', 'is'], 'Sam and I can be replaced by we.', 'Sam and I is a plural subject, so use check. Checks matches a singular subject such as Sam alone.', 'We plan together. Sam plans alone.'],
  ['reading', ['Lena puts a red book in her bag. What color is the book?', 'Lena borrows a red book from the library. What color is the book?', 'Lena brings a red book to her reading group. What color is the book?'], 'red', ['blue', 'green', 'yellow'], 'Find the word directly describing the book.', 'The passage says the book is red. Answer from the stated detail rather than imagining another color.', 'In "a green coat," green gives the color.'],
  ['reading', ['Noah brings an umbrella because it is raining. Why does he bring it?', 'Noah takes an umbrella because it is raining on the way to practice. Why?', 'Noah packs an umbrella because rain is falling before his commute. Why?'], 'it is raining', ['it is sunny', 'he lost his bag', 'he is hungry'], 'Look for the reason introduced by because.', 'Rain is the stated reason for taking the umbrella. The passage does not say he is hungry or that he lost anything.', 'Because often introduces a reason: "I rest because I am tired."'],
  ['reading', ['First wash the apple. Then cut it. What should you do first?', 'A snack guide says: first wash the apple, then cut it. Which action is first?', 'A preparation note says: wash the apple before cutting it. What comes first?'], 'wash the apple', ['cut the apple', 'throw it away', 'paint the apple'], 'Notice first or before; these words show order.', 'Washing comes before cutting in the instructions. Do not reverse the sequence.', 'First open a book; then turn its pages.'],
  ['reading', ['A note says "Meet at the library." Where is the meeting?', 'Your group message says "Meet at the library." Where will you meet?', 'An appointment note says "Meet at the library." What is the location?'], 'the library', ['the park', 'the station', 'the kitchen'], 'The phrase after at gives the place.', 'The library is the named location. A plausible meeting place is not enough; use the actual text.', '"Meet at the station" names the station as the place.'],
  ['reading', ['Mina has two bags. One is empty and one holds apples. How many bags have apples?', 'Mina carries two bags; one is empty and the other has apples. How many contain apples?', 'Mina checks two shopping bags. One is empty; one contains apples. How many contain apples?'], 'one', ['two', 'three', 'zero'], 'Separate the total number of bags from the number holding apples.', 'There are two bags in total, but only one contains apples. The empty bag does not count for this question.', 'A box can exist without containing the object being counted.'],
  ['reading', ['Leo feeds the cat before he reads. What does he do before reading?', 'Leo feeds the cat and then starts his homework reading. Which action came first?', 'Leo feeds the cat before reading the evening news. What did he do first?'], 'feeds the cat', ['reads the news', 'takes a train', 'opens a shop'], 'Find the action that happens before the reading.', 'Feeding the cat comes before reading. The other actions are not stated as the first action.', '"Cook before eating" places cooking first.'],
  ['reading', ['The sign says "Please close the door." What should you close?', 'A classroom sign says "Please close the door." What object does it name?', 'A workplace notice says "Please close the door." What should be closed?'], 'the door', ['the window', 'the book', 'the gate'], 'Read the object after the action word close.', 'The notice asks for the door to be closed. A window could close too, but the text does not ask that.', 'An instruction names both an action and what it applies to.'],
  ['reading', ['A shop opens at nine in the morning. You arrive at eight that morning. Is that before or after opening?', 'A practice room opens at nine in the morning. You arrive at eight that morning. Are you before or after opening?', 'An office opens at nine in the morning. You arrive at eight that morning. Are you before or after opening?'], 'before', ['after', 'at the same time', 'the next day'], 'Compare eight with nine on the same morning.', 'Eight is earlier than nine, so arrival is before opening. The question places both times on the same morning.', 'At ten in the morning an office is already open if it opened at nine.'],
];

const englishEquivalents = {
  'it is raining': ['because it is raining', 'rain', 'because of rain', "it's raining"],
  'wash the apple': ['wash', 'washing the apple'], 'the library': ['library'],
  one: ['1'], 'feeds the cat': ['feed the cat', 'feeding the cat'], 'the door': ['door'],
};
const englishItems = englishRows.map(([topic, prompts, answer, wrong, hint, explanation, example], index) => ({
  id: `english-${String(index + 1).padStart(2, '0')}`, subject: 'english', topicId: `english-${topic}`,
  prompt: prompts[1], answer, accepted: [answer, ...(englishEquivalents[answer] || [])],
  choices: options(answer, wrong, index), hint, explanation, example,
  byAge: Object.fromEntries(bands.map((band, i) => [band, {
    prompt: prompts[i], hint, example,
    explanation: i === 0 ? `${explanation.split('. ')[0]}. ${example}` : i === 1 ? explanation : `${explanation} This same clue helps with instructions and everyday writing.`,
  }])),
  sourceNote: 'Original short English exercise, not copied from a commercial workbook. Conventional standard written English and explicitly stated passage details.',
}));

const dictionary = (page, entry) => `User-supplied English-Tagalog dictionary (212-page PDF), PDF page ${page}, entry "${entry}"; selected sense checked. Wording of exercise is original.`;
const greetingsSource = 'New Zealand Ministry for Ethnic Communities, Greetings in Tagalog; University of Pennsylvania, Tagalog Lesson 1. Links and review scope in sources/dictionaries/CONTENT-NOTES.md.';

// [English target, Tagalog target, accepted Tagalog equivalents, source, distinction]
const tagalogRows = {
  greetings: [
    ['good morning', 'magandang umaga', ['magandang umaga po'], greetingsSource, 'Umaga means morning. Use hapon for afternoon and gabi for evening.'],
    ['good afternoon', 'magandang hapon', ['magandang hapon po'], greetingsSource, 'Hapon means afternoon. Tanghali is used around noon; this exercise targets hapon.'],
    ['good evening', 'magandang gabi', ['magandang gabi po'], greetingsSource, 'Gabi refers to evening or night; umaga is morning.'],
    ['thank you', 'salamat', ['salamat po'], dictionary(185, 'thanks'), 'Salamat expresses thanks. Adding po can make the expression more respectful.'],
    ['yes', 'oo', ['opo', 'oho'], dictionary(212, 'yes'), 'Oo is yes; opo is a respectful form. Hindi is a negative reply.'],
    ['no (a negative reply)', 'hindi', ['hindi po'], dictionary(109, 'no'), 'Hindi is a negative reply. Wala means absence or having none, and is not interchangeable in every sentence.'],
    ['goodbye', 'paalam', ['paalam na', 'paalam po', 'paalam na po'], dictionary(62, 'good-bye'), 'Paalam is a farewell. Greetings at the start of a conversation serve a different purpose.'],
    ['how are you?', 'kumusta ka', ['kumusta', 'kamusta', 'kamusta ka', 'kumusta kayo', 'kumusta po kayo', 'kamusta po kayo'], `${greetingsSource} ${dictionary(73, 'how')}`, 'Kumusta asks how someone is. Kayo or po kayo can suit respectful address; ka addresses one person familiarly.'],
  ],
  people: [
    ['mother', 'ina', ['nanay', 'inay', 'inang', 'mama'], dictionary(104, 'mother'), 'Ina means mother; nanay is another common family term. Ama means father.'],
    ['father', 'ama', ['tatay', 'itay', 'tatang'], dictionary(51, 'father'), 'Ama means father; tatay is another family term. Ina means mother.'],
    ['child (a young person)', 'bata', [], dictionary(19, 'child'), 'Bata refers to a young person. Anak instead stresses the relationship of someone as a son or daughter.'],
    ['parents', 'magulang', ['mga magulang'], dictionary(119, 'parent'), 'Magulang can refer to parents. The exact singular or plural meaning depends on the sentence.'],
    ['friend', 'kaibigan', [], dictionary(58, 'friend'), 'Kaibigan means friend. It is a relationship word, not the word for a whole family.'],
    ['family', 'pamilya', ['mag-anak'], dictionary(50, 'family'), 'Pamilya and mag-anak can refer to family. A family can include people beyond the ones in one household.'],
    ['name', 'pangalan', ['ngalan'], dictionary(106, 'name'), 'Pangalan is a name. A person and their name are different things: tao means person.'],
    ['person', 'tao', [], dictionary(123, 'person'), 'Tao means a person or human being. It is not limited to children.'],
  ],
  numbers: [
    ['one', 'isa', [], dictionary(113, 'one'), 'Isa is the native Tagalog counting word for one. These exercises request native counting forms.'],
    ['two', 'dalawa', [], dictionary(196, 'two'), 'Dalawa counts two. It comes after isa and before tatlo.'],
    ['three', 'tatlo', [], dictionary(186, 'three'), 'Tatlo counts three. It comes after dalawa.'],
    ['four', 'apat', [], dictionary(57, 'four'), 'Apat counts four. Tatlo is three; lima is five.'],
    ['five', 'lima', [], dictionary(54, 'five'), 'Lima counts five. A number word here gives an amount, not a position.'],
    ['six', 'anim', [], dictionary(162, 'six'), 'Anim counts six. Do not confuse it with lima, which is five.'],
    ['seven', 'pito', [], dictionary(156, 'seven'), 'Pito counts seven. Walo is the next number, eight.'],
    ['eight', 'walo', [], dictionary(43, 'eight'), 'Walo counts eight. Pito counts seven.'],
  ],
  food: [
    ['water', 'tubig', [], dictionary(203, 'water'), 'Tubig means water. Gatas is milk, a different drink.'],
    ['cooked rice', 'kanin', [], dictionary(146, 'rice'), 'Kanin is cooked rice. Bigas is husked uncooked rice, and palay is rice with its husk or the rice plant.'],
    ['uncooked husked rice', 'bigas', [], dictionary(146, 'rice'), 'Bigas is husked rice before cooking. After cooking it is kanin; palay still has its husk.'],
    ['bread', 'tinapay', [], dictionary(12, 'bread'), 'Tinapay means bread. Kanin is rice, even though both may accompany a meal.'],
    ['fish', 'isda', [], dictionary(54, 'fish'), 'Isda means fish. The same noun can refer to the animal or fish as food, depending on context.'],
    ['fruit', 'prutas', ['bungang-kahoy'], dictionary(58, 'fruit'), 'Prutas names fruit as food. Gulay refers to vegetables in this everyday food context.'],
    ['vegetable', 'gulay', [], dictionary(199, 'vegetable'), 'Gulay is the everyday food word for a vegetable. Do not swap it for prutas, fruit.'],
    ['milk', 'gatas', [], dictionary(101, 'milk'), 'Gatas is milk. Gata is coconut milk; the final s changes the word.'],
  ],
  everyday: [
    ['house', 'bahay', ['tahanan', 'tirahan'], dictionary(73, 'house'), 'Bahay is a house. Tahanan emphasizes home, while tirahan means a dwelling or residence.'],
    ['school (a place of learning)', 'paaralan', ['eskuwelahan', 'iskuwelahan', 'eskwelahan', 'iskul'], dictionary(152, 'school'), 'Paaralan is a school for learning. The English word school can also describe fish, but that is a different sense.'],
    ['book', 'aklat', ['libro'], dictionary(11, 'book'), 'Aklat and libro both mean book. Use the noun sense here, rather than the English verb to book a reservation.'],
    ['chair', 'upuan', ['silya', 'luklukan', 'likmuan'], dictionary(18, 'chair'), 'Upuan can mean a seat or chair. Mesa is a table, even when the two pieces of furniture are used together.'],
    ['table (furniture)', 'mesa', ['lamesa', 'hapag'], dictionary(180, 'table'), 'Mesa is a table as furniture. A chart of data is another English sense of table.'],
    ['door', 'pinto', ['pintuan'], dictionary(39, 'door'), 'Pinto names the door itself. Pintuan commonly refers to its doorway and is also used for door in everyday speech.'],
    ['road', 'daan', ['lansangan', 'kalye', 'karsada', 'kalsada'], dictionary(147, 'road'), 'Daan can mean a road, path, or way. Lansangan and kalsada are also used for roads.'],
    ['help (assistance)', 'tulong', [], dictionary(69, 'help'), 'Tulong is help as a noun. Tumulong is a verb form connected with giving help.'],
  ],
  nature: [
    ['dog', 'aso', [], dictionary(39, 'dog'), 'Aso means dog. Pusa means cat.'],
    ['cat', 'pusa', [], dictionary(17, 'cat'), 'Pusa means cat. Aso means dog.'],
    ['bird', 'ibon', [], dictionary(10, 'bird'), 'Ibon is a general word for bird. Specific bird species have their own names.'],
    ['tree', 'puno', ['punongkahoy', 'punong-kahoy'], dictionary(193, 'tree'), 'Puno means tree in this nature context. Other senses depend on pronunciation and the sentence.'],
    ['flower', 'bulaklak', [], dictionary(55, 'flower'), 'Bulaklak means a blossom or flower. Puno means a tree, not its blossom.'],
    ['sun', 'araw', [], dictionary(177, 'sun'), 'Araw can mean sun or day. Here the context is the bright object in the sky.'],
    ['rain', 'ulan', [], dictionary(139, 'rain'), 'Ulan means rain. Ambon is light rain or drizzle, which is more specific.'],
    ['animal', 'hayop', [], dictionary(4, 'animal'), 'Hayop is a general word for animal. Aso, pusa, and ibon refer to particular kinds.'],
  ],
};

const ageContexts = {
  greetings: ['You are greeting a friend.', 'You are starting a conversation with a classmate.', 'You are practicing a conversation with a neighbor.'],
  people: ['You are making word cards about people you know.', 'You are introducing people in a group.', 'You are learning words for family and social connections.'],
  numbers: ['You are counting objects in a picture.', 'You are keeping count for a group activity.', 'You are practicing amounts for everyday errands.'],
  food: ['You are naming foods and drinks at a meal.', 'You are helping prepare a meal with friends.', 'You are reading food words while planning groceries.'],
  everyday: ['You are naming things and places around you.', 'You are labeling a map and everyday objects.', 'You are practicing useful words for daily activities.'],
  nature: ['You are making a nature word book.', 'You are writing captions for nature photos.', 'You are learning words you can use on an outdoor walk.'],
};
const shortMeaning = target => target.replace(/ \(.*\)/, '');
const topicShort = { greetings: 'greet', people: 'people', numbers: 'number', food: 'food', everyday: 'day', nature: 'nature' };
const tagalogItems = Object.entries(tagalogRows).flatMap(([topic, rows], topicIndex) => rows.map(([english, tagalog, equivalents, sourceNote, distinction], index) => {
  // Food rice distinctions and core phrases begin with active Tagalog recall.
  const toEnglish = index % 3 === 2 && !(topic === 'food' && index === 2);
  const answer = toEnglish ? shortMeaning(english) : tagalog;
  const direction = toEnglish ? 'toEnglish' : 'toTagalog';
  const target = toEnglish ? tagalog : english;
  const question = toEnglish ? `What does "${target}" mean in English?` : `How do you say "${target}" in ${topic === 'numbers' ? 'native Tagalog counting words' : 'Tagalog'}?`;
  const otherRows = rows.filter((_, i) => i !== index);
  const wrong = otherRows.slice(0, 3).map(row => toEnglish ? shortMeaning(row[0]) : row[1]);
  const acceptedEnglish = topic === 'numbers' ? [String(index + 1)] : english === 'child (a young person)' ? ['young person', 'a child'] : english === 'sun' ? ['the sun'] : [];
  const accepted = toEnglish ? [answer, english, ...acceptedEnglish] : [answer, ...equivalents];
  const hint = toEnglish ? `Think about the ${topic === 'numbers' ? 'counting sequence' : topics.find(t => t.id === `tagalog-${topic}`).description.toLowerCase().replace(/\.$/, '')}.` : `The target starts with "${tagalog[0]}". ${topic === 'numbers' ? 'Use the native counting form, rather than a Spanish-derived number.' : 'Recall the whole word or phrase before choosing.'}`;
  const modelRow = rows[(index + 1) % rows.length];
  const example = `Another word connection: ${modelRow[1]} = ${shortMeaning(modelRow[0])}.`;
  const connection = `${tagalog} = ${shortMeaning(english)}.`;
  const explanation = `${connection} ${distinction}`;
  return {
    id: `tl-${topicShort[topic]}-${String(index + 1).padStart(2, '0')}`, subject: 'tagalog', topicId: `tagalog-${topic}`,
    prompt: question, answer, accepted: [...new Set(accepted)], choices: options(answer, wrong, index + topicIndex),
    hint, explanation, example, direction, sourceNote,
    byAge: Object.fromEntries(bands.map((band, i) => [band, {
      prompt: `${ageContexts[topic][i]} ${question}`, hint, example,
      explanation: i === 0 ? `${connection} ${distinction.split('. ')[0]}.` : i === 1 ? explanation : `${explanation} The requested meaning sets the context; a dictionary word can have more than one sense.`,
    }])),
  };
}));

const pythonDocs = {
  variables: 'Python 3 Language Reference, Simple statements, assignment statements (https://docs.python.org/3/reference/simple_stmts.html#assignment-statements).',
  data: 'Python 3 Tutorial, An Informal Introduction (https://docs.python.org/3/tutorial/introduction.html); Built-in Types (https://docs.python.org/3/library/stdtypes.html); Built-in functions (https://docs.python.org/3/library/functions.html).',
  flow: 'Python 3 Tutorial, More Control Flow Tools (https://docs.python.org/3/tutorial/controlflow.html); Built-in Types, comparisons (https://docs.python.org/3/library/stdtypes.html#comparisons).',
};

// Fixed authored snippets only. The installed app displays these as text and
// compares short answers; it never executes a learner's input.
const pythonRows = [
  ['variables', 'count = 3\nprint(count)', 'What number is printed?', '3', ['count', '0', '1'], 'Follow the name count to its stored value.', 'count refers to 3. Printing the name displays its value, not the letters in the name.', 'For example, toys = 9 followed by print(toys) displays 9.'],
  ['variables', 'score = 4\nscore = score + 2\nprint(score)', 'What number is printed after the update?', '6', ['4', '2', '42'], 'Use the old value on the right, then store the new value.', 'The update computes 4 + 2, then stores 6. It does not join text because both operands are numbers.', 'For example, level = 7 followed by level = level + 1 gives a value of 8.'],
  ['variables', 'label = "otter"\nprint(label)', 'What text is printed? Omit the surrounding quotes.', 'otter', ['label', 'print', 'animal'], 'Quotes mark the stored text; the variable name refers to that text.', 'label refers to the string otter. print displays the text without the enclosing quote marks.', 'For example, name = "Ada" followed by print(name) displays Ada.'],
  ['variables', 'count = 2\ncount = 5\nprint(count)', 'What number is printed?', '5', ['2', '7', '25'], 'The later assignment replaces the earlier value for this name.', 'The latest assignment gives count the value 5. Assignment does not add values unless addition is written.', 'For example, size = 6 followed by size = 9 leaves size referring to 9.'],
  ['variables', 'x = 8\ny = x\nx = 2\nprint(y)', 'What number is printed for y?', '8', ['2', '10', '0'], 'Read the value assigned to y before x changes.', 'y refers to the integer 8 assigned at the second line. Reassigning x does not change that integer or reassign y.', 'For example, a = 4; b = a; a = 9 leaves b with its earlier value, 4.'],
  ['variables', 'total = 3 + 4\nprint(total)', 'What number is printed?', '7', ['34', '3', '4'], 'Evaluate the right-hand side of the assignment first.', 'The addition produces 7, then total refers to that result. Unquoted numbers are added numerically.', 'For example, seats = 9 + 2 stores the result 11.'],
  ['variables', 'pencils = 6', 'What is the variable name in this assignment?', 'pencils', ['6', 'equals', 'print'], 'A simple assignment places the name to the left of the equals sign.', 'pencils is the name; 6 is its assigned value. The equals sign performs assignment here.', 'For example, pages = 10 uses pages as the name and 10 as the value.'],
  ['variables', '# count objects\nprint(4)', 'Which symbol starts the comment on the first line?', '#', ['//', '@', '?'], 'A comment is an explanatory note ignored by normal execution.', 'The hash symbol begins this comment. A slash pair is not the Python comment marker.', 'Explanatory notes help a reader understand a program without adding an action.'],
  ['data', 'print(9 - 4)', 'What number is printed?', '5', ['13', '94', '4'], 'The minus operator subtracts the second number from the first.', '9 minus 4 is 5. The plus operator would add instead.', 'For example, print(15 - 6) displays 9.'],
  ['data', 'print(3 * 4)', 'What number is printed?', '12', ['7', '34', '1'], 'An asterisk multiplies numbers in Python.', '3 * 4 produces 12. Adding 3 and 4 would give a different result.', 'For example, print(5 * 5) displays 25.'],
  ['data', 'print(10 // 3)', 'What integer is printed?', '3', ['1', '4', '3.33'], 'The double slash gives floor division, not the remainder.', '10 // 3 is 3: three whole groups fit. The leftover 1 is the remainder.', 'For example, 17 // 4 gives 4 whole groups.'],
  ['data', 'print(10 % 3)', 'What number is printed?', '1', ['3', '4', '0'], 'The percent operator gives the remainder after division.', '10 contains three groups of 3 with 1 left over. The remainder is different from the quotient.', 'For example, 14 % 4 gives 2 left over.'],
  ['data', 'print("sun" + "rise")', 'What text is printed? Omit the surrounding quotes.', 'sunrise', ['sun rise', 'sun+rise', 'rise'], 'For strings, plus joins the text without adding a space.', 'Joining these two strings produces sunrise. Python does not insert an extra space automatically.', 'For example, "rain" + "bow" produces the joined word rainbow.'],
  ['data', 'print(len("tree"))', 'What number is printed?', '4', ['3', '5', 'tree'], 'len counts the characters in this simple string.', 'tree contains four characters. The surrounding quote marks are not part of this string value.', 'For example, len("planet") gives 6.'],
  ['data', 'print("cat"[0])', 'Which character is printed?', 'c', ['a', 't', '0'], 'String indexing starts at zero.', 'Index 0 selects the first character, c. It does not select a character with the digit zero in it.', 'For example, "dog"[1] selects its second character, o.'],
  ['data', 'print(int("4") + 2)', 'What number is printed?', '6', ['42', '4', '2'], 'int converts the digit text to a whole-number value before addition.', 'int("4") produces the number 4. Adding 2 then produces 6; this is numeric addition, not string joining.', 'For example, int("9") + 1 gives 10.'],
  ['flow', 'print(3 > 1)', 'Which Boolean value is printed?', 'True', ['False', '3', '1'], 'Compare the numbers before thinking about the output.', '3 is greater than 1, so the comparison produces True. Python spells this Boolean value with a capital T.', 'A comparison asks a question about two values, rather than storing a new value.'],
  ['flow', 'print(2 == 5)', 'Which Boolean value is printed?', 'False', ['True', '2', '5'], 'A double equals sign tests equality.', '2 and 5 are not equal, so the comparison produces False. A single equals sign is used for assignment.', 'Comparisons produce Boolean values that can guide a later decision.'],
  ['flow', 'if 4 > 2:\n    print("ready")\nelse:\n    print("wait")', 'What text is printed? Omit quotes.', 'ready', ['wait', 'ready wait', 'nothing'], 'Run the indented branch whose condition is satisfied.', 'The condition is true, so the if branch prints ready. The else branch is skipped.', 'An if/else decision chooses a branch; it does not always run both branches.'],
  ['flow', 'if 1 > 3:\n    print("ready")\nelse:\n    print("wait")', 'What text is printed? Omit quotes.', 'wait', ['ready', 'ready wait', 'nothing'], 'When the if condition is false, the else branch is chosen.', '1 is not greater than 3, so the else branch prints wait. The first indented action is skipped.', 'An if/else decision chooses one branch using the condition.'],
  ['flow', 'for name in ["Ada", "Leo"]:\n    print(name)', 'How many lines of output are printed?', '2', ['1', '3', '0'], 'The loop visits each entry once.', 'The list has two entries, so print runs twice, once per entry.', 'A loop over ["red", "blue", "green"] visits three entries.'],
  ['flow', 'for n in range(3):\n    print(n)', 'What number appears on the final line of output?', '2', ['3', '0', '1'], 'With one argument, range begins at zero and stops before its end value.', 'range(3) visits 0, 1, 2. Its stop value is excluded, so 2 is printed last.', 'For example, range(5) visits 0 through 4.'],
  ['flow', 'for n in range(1, 4):\n    print(n)', 'What number is printed on the first line?', '1', ['0', '3', '4'], 'With two arguments, the first argument is the starting value.', 'This range starts at 1 and stops before 4. The first printed number is 1.', 'For example, range(6, 9) starts at 6.'],
  ['flow', 'total = 0\nfor n in [1, 2, 3]:\n    total = total + n\nprint(total)', 'What final total is printed?', '6', ['3', '0', '123'], 'Carry the updated total into each next trip through the loop.', 'The total changes from 0 to 1, then 3, then 6. Printing happens after the loop because it is not indented.', 'For example, accumulating [4, 5] from zero gives 9.'],
];

const pythonItems = pythonRows.map(([topic, code, question, answer, wrong, hint, explanation, example], index) => ({
  id: `python-${String(index + 1).padStart(2, '0')}`, subject: 'python', topicId: `python-${topic}`,
  code, prompt: question, answer, accepted: [answer], choices: options(answer, wrong, index), hint, explanation, example,
  byAge: Object.fromEntries(bands.map((band, i) => [band, {
    prompt: `${i === 0 ? 'Read this small program one step at a time.' : i === 1 ? 'Trace the snippet as you would a small project.' : 'Practice reading a small automation snippet.'} ${question}`,
    hint, example,
    explanation: i === 0 ? `${explanation} Read the lines from top to bottom to check.` : i === 1 ? explanation : `${explanation} Tracing values is useful when checking your own scripts.`,
  }])),
  sourceNote: index === 7 ? 'Python 3 Language Reference, comments (https://docs.python.org/3/reference/lexical_analysis.html#comments). Original exercise.' : `${pythonDocs[topic]} Original fixed exercise; output checked with bundled Python.`,
}));

export const items = [...mathItems, ...scienceItems, ...englishItems, ...tagalogItems, ...pythonItems];

subjects.splice(4, 0, bibleSubject);
topics.push(...bibleTopics);
items.push(...bibleItems);

