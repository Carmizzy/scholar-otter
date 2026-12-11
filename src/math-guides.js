export const mathGuides = {
  'math-addition': {
    title: 'How addition works',
    explanation: 'Addition combines amounts to find a total. The + sign means add. In a question such as 7 + 3 = x, x stands for the number you are finding.',
    equation: '11 + 12 = 23',
    example: '11 + 12 combines 11 and 12 to make 23.',
  },
  'math-subtraction': {
    title: 'How subtraction works',
    explanation: 'Subtraction finds what remains or the difference between two amounts. The − sign means subtract. The letter x stands for the number you are finding.',
    equation: '30 − 8 = 22',
    example: 'Start with 30 and take away 8. There are 22 left. Check by adding: 22 + 8 = 30.',
  },
  'math-multiplication': {
    title: 'How multiplication works',
    explanation: 'Multiplication finds the total in equal groups. The signs ×, * and · can mean multiply. A letter x is an unknown number, not the × sign.',
    equation: '3 × 7 = 21',
    example: '3 groups of 7 means 7 + 7 + 7, which makes 21. You may also see 3 * 7 or 3 · 7.',
  },
  'math-division': {
    title: 'How division works',
    explanation: 'Division shares a total equally or finds how many equal groups fit. The signs ÷ and / mean divide. A fraction bar also means division. You cannot divide by zero.',
    equation: '12 ÷ 3 = 4',
    example: 'Sharing 12 into 3 equal groups gives 4 in each group. You may also see 12 / 3. Check: 3 × 4 = 12.',
  },
};

// Manual slides: no timer, scoring, or progress writes. Each operation has a concept and a notation slide.
export const mathConceptSlides = [
  {concept:'Addition',title:'Put amounts together',body:'Addition joins amounts to find a total. The numbers you add are addends; the result is the sum.',equation:'7 + 3 = 10',symbols:'+ means add. Here, 7 and 3 make a sum of 10.'},
  {concept:'Addition',title:'Read the plus sign',body:'Read 7 + 3 as “seven plus three.” Keep both amounts and combine them.',equation:'7 + 3 = 3 + 7 = 10',symbols:'+ is the addition sign. = means the expressions on either side have the same value.'},
  {concept:'Subtraction',title:'Take away or compare',body:'Subtraction finds what is left or the difference between amounts. Start with 10, take away 3, and 7 remain.',equation:'10 − 3 = 7',symbols:'Order matters: 10 − 3 and 3 − 10 have different answers.'},
  {concept:'Subtraction',title:'Read the minus sign',body:'− is the mathematical minus sign; a keyboard often uses -. Both can indicate subtraction. A minus sign before a number can also show a negative value.',equation:'10 − 3 = 10 - 3 = 7',symbols:'− and - mean subtract in these examples. The result is called the difference.'},
  {concept:'Multiplication',title:'Count equal groups',body:'Multiplication finds the total in equal groups. Three groups of 2 means 2 + 2 + 2. The numbers multiplied are factors; the result is the product.',equation:'3 × 2 = 6',symbols:'× means multiply. Three groups with two in each make six.'},
  {concept:'Multiplication',title:'Several ways to multiply',body:'×, * and the centered dot · can mean multiplication. Parentheses can also show it: 3(2) = 6. In algebra, 3y means 3 × y.',equation:'3 × 2 = 3 * 2 = 3 · 2 = 6',symbols:'A letter x stands for a number; it is different from the multiplication sign ×.'},
  {concept:'Division',title:'Share equally',body:'Division shares a total equally or asks how many equal groups fit. Share 12 into 3 equal groups: each group gets 4. The result is the quotient.',equation:'12 ÷ 3 = 4',symbols:'Check by multiplying: 3 × 4 = 12. Division by zero is undefined.'},
  {concept:'Division',title:'Read division symbols',body:'÷, / and a fraction bar mean division. Some books use a colon (:), which can also mean a ratio; read the context.',equation:'12 ÷ 3 = 12 / 3 = 4',fraction:{top:'12',bottom:'3'},symbols:'The fraction shown means 12 divided by 3. The top is the numerator; the bottom is the denominator.'},
  {concept:'Reading equations',title:'Find the missing number',body:'In these lessons, x stands for a number you need to find. Other exercises may use ? or a blank box □ instead. = means equal, not “the answer comes next.”',equation:'7 + 3 = x     →     x = 10',symbols:'Parentheses ( ) group an expression. An arrow → means “leads to” here; it is not an equals sign.'},
];
