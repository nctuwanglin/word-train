// 每節車廂一個主題。要加單字：[英文, 中文, 例句]，圖片放在 img/英文.webp。
// 已經有學習紀錄的英文單字請不要改名，紀錄是用英文當 key。
const THEMES = [
  { id: 'animals', en: 'Animals', zh: '動物', color: '#ffa94d', words: [
    ['cat', '貓', 'I see a cat.'], ['dog', '狗', 'I see a dog.'], ['bird', '鳥', 'The bird can fly.'], ['fish', '魚', 'The fish can swim.'],
    ['rabbit', '兔子', 'The rabbit can hop.'], ['bear', '熊', 'The bear is big.'], ['lion', '獅子', 'The lion is big.'], ['duck', '鴨子', 'I see a duck.']] },
  { id: 'food', en: 'Food', zh: '食物', color: '#ff7b7b', words: [
    ['apple', '蘋果', 'I like apples.'], ['banana', '香蕉', 'I like bananas.'], ['egg', '蛋', 'I eat an egg.'], ['milk', '牛奶', 'I drink milk.'],
    ['bread', '麵包', 'I eat bread.'], ['cake', '蛋糕', 'I like cake.'], ['rice', '米飯', 'I eat rice.'], ['grapes', '葡萄', 'I like grapes.']] },
  { id: 'colors', en: 'Colors', zh: '顏色', color: '#b99cf8', words: [
    ['red', '紅色', 'The apple is red.'], ['blue', '藍色', 'The sky is blue.'], ['yellow', '黃色', 'The sun is yellow.'], ['green', '綠色', 'The tree is green.'],
    ['orange', '橘色', 'The fox is orange.'], ['pink', '粉紅色', 'I like pink.'], ['black', '黑色', 'The cat is black.'], ['white', '白色', 'The snow is white.']] },
  { id: 'numbers', en: 'Numbers', zh: '數字', color: '#4fc3a1', words: [
    ['one', '一', 'I have one nose.'], ['two', '二', 'I have two eyes.'], ['three', '三', 'I see three birds.'], ['four', '四', 'A dog has four legs.'],
    ['five', '五', 'I am five.'], ['six', '六', 'I see six ducks.'], ['seven', '七', 'I see seven stars.'], ['eight', '八', 'I have eight pens.']] },
  { id: 'family', en: 'Family', zh: '家人', color: '#f78fb3', words: [
    ['mom', '媽媽', 'I love my mom.'], ['dad', '爸爸', 'I love my dad.'], ['sister', '姊妹', 'She is my sister.'], ['brother', '兄弟', 'He is my brother.'],
    ['baby', '寶寶', 'The baby is small.'], ['grandma', '奶奶、外婆', 'I love my grandma.'], ['grandpa', '爺爺、外公', 'I love my grandpa.']] },
  { id: 'body', en: 'My body', zh: '身體', color: '#ffad8f', words: [
    ['eye', '眼睛', 'Close one eye.'], ['ear', '耳朵', 'Touch your ear.'], ['nose', '鼻子', 'Touch your nose.'], ['mouth', '嘴巴', 'Open your mouth.'],
    ['hand', '手', 'Wave your hand.'], ['foot', '腳', 'Stand on one foot.'], ['leg', '腿', 'Touch your leg.'], ['tooth', '牙齒', 'I lost a tooth.']] },
  { id: 'school', en: 'School', zh: '上學', color: '#5fb4f7', words: [
    ['book', '書', 'Open your book.'], ['pencil', '鉛筆', 'This is my pencil.'], ['bag', '書包', 'This is my bag.'], ['pen', '筆', 'I have a pen.'],
    ['ruler', '尺', 'I have a ruler.'], ['scissors', '剪刀', 'I use scissors.'], ['crayon', '蠟筆', 'I have a green crayon.'], ['school', '學校', 'I go to school.']] },
  { id: 'go', en: 'Things that go', zh: '交通工具', color: '#ffd23f', words: [
    ['car', '汽車', 'I ride in a car.'], ['bus', '公車', 'The bus is big.'], ['train', '火車', 'I ride the train.'], ['bike', '腳踏車', 'I ride my bike.'],
    ['plane', '飛機', 'The plane can fly.'], ['boat', '船', 'The boat is on the water.'], ['truck', '卡車', 'The truck is big.'], ['rocket', '火箭', 'The rocket goes up.']] },
  { id: 'sky', en: 'Sky', zh: '天空', color: '#7cc8ff', words: [
    ['sun', '太陽', 'The sun is hot.'], ['moon', '月亮', 'I see the moon.'], ['star', '星星', 'I see a star.'], ['cloud', '雲', 'I see a cloud.'],
    ['rain', '雨', 'I hear the rain.'], ['snow', '雪', 'The snow is cold.'], ['wind', '風', 'I feel the wind.'], ['rainbow', '彩虹', 'I see a rainbow.']] }
];

// 課本單元，順序就是課本順序。id 會存在學習紀錄裡，不要改；no 是單元編號。
// sets：課本裡的一組字，練習時的四個選項從同一組挑。上面主題已經有的字只寫英文，共用同一份學習紀錄。
// 同樣拼法但意思不同的字用 # 區分（例如 orange#fruit），畫面和發音只用 # 前面的部分。
// 圖片檔名是英文單字，空格和 # 換成 -；第四格可以指定改用哪張圖。
const UNITS = [
  { id: 'lg1u1', no: 1, en: 'Unit 1', zh: '教室用品', color: '#5fc9a0', sets: [[
    'pencil', 'pen', 'bag', 'book', ['desk', '書桌', 'My book is on the desk.'], ['chair', '椅子', 'Sit on the chair.'], 'ruler', ['eraser', '橡皮擦', 'I have an eraser.'],
    ['map', '地圖', 'Look at the map.'], ['marker', '麥克筆', 'I have a purple marker.'], ['globe', '地球儀', 'The globe is round.'], ['table', '桌子', 'The table is round.'],
    ['board', '黑板', 'Look at the board.'], ['wastebasket', '垃圾桶', 'Put it in the wastebasket.'], ['poster', '海報', 'I like this poster.'], 'crayon']] },
  { id: 'lg1u2', no: 2, en: 'Unit 2', zh: '顏色和形狀', color: '#b99cf8', sets: [
    ['yellow', 'blue', 'red', 'green', ['purple', '紫色', 'The grapes are purple.'], 'orange', ['brown', '咖啡色', 'The bear is brown.'], 'pink', 'black', 'white'],
    [['triangle', '三角形', 'A triangle has three sides.'], ['square', '正方形、方的', 'The box is square.'], ['circle', '圓形', 'Draw a circle.'], 'star', ['diamond', '菱形', 'I see a diamond.'],
      ['heart', '愛心', 'Draw a heart.'], ['oval', '橢圓形', 'An egg is an oval.'], ['rectangle', '長方形', 'The door is a rectangle.']]] },
  { id: 'lg1u3', no: 3, en: 'Unit 3', zh: '逛商店', color: '#ffa94d', sets: [
    ['crayon', 'marker', ['notebook', '筆記本', 'I write in my notebook.'], ['pencil case', '鉛筆盒', 'My pen is in the pencil case.']],
    [['CD', '光碟', 'I have a CD.'], ['video game', '電動遊戲', 'This is a video game.'], ['cell phone', '手機', 'This is my cell phone.'], ['computer', '電腦', 'I see a computer.']]] },
  { id: 'lg1u4', no: 4, en: 'Unit 4', zh: '家人', color: '#f78fb3', sets: [
    [['grandmother', '奶奶、外婆', 'She is my grandmother.', 'grandma'], ['grandfather', '爺爺、外公', 'He is my grandfather.', 'grandpa'], ['mother', '媽媽', 'She is my mother.', 'mom'], ['father', '爸爸', 'He is my father.', 'dad'],
      'sister', 'brother', ['baby sister', '小妹妹', 'She is my baby sister.'], ['baby brother', '小弟弟', 'He is my baby brother.']],
    [['tall', '高的', 'He is tall.'], ['short', '矮的', 'He is short.'], ['young', '年輕的', 'She is young.'], ['old', '年老的', 'He is old.'], ['pretty', '漂亮的', 'She is pretty.'], ['handsome', '帥氣的', 'He is handsome.']]] },
  { id: 'lg1u5', no: 5, en: 'Unit 5', zh: '生日禮物', color: '#ff7b7b', sets: [
    [['yo-yo', '溜溜球', 'I have a yo-yo.'], ['baseball', '棒球', 'Throw the baseball.'], ['kite', '風箏', 'The kite can fly.'], ['doll', '洋娃娃', 'I love my doll.'], 'car', ['robot', '機器人', 'I have a robot.'],
      ['bicycle', '腳踏車', 'I ride my bicycle.', 'bike'], ['jump rope', '跳繩', 'This is my jump rope.'], ['puzzle', '拼圖', 'I like puzzles.'], ['bat', '球棒', 'I have a bat and a ball.']],
    [['big', '大的', 'It is a big box.'], ['little', '小的', 'It is a little box.'], ['new', '新的', 'My shoes are new.'], ['old#thing', '舊的', 'My shoes are old.'],
      ['long', '長的', 'The pencil is long.'], ['short#thing', '短的', 'The pencil is short.'], ['round', '圓的', 'The ball is round.'], 'square']] },
  { id: 'lg1u6', no: 6, en: 'Unit 6', zh: '戶外', color: '#7cc8ff', sets: [
    [['sunny', '晴天的', 'It is sunny.'], ['rainy', '下雨的', 'It is rainy.'], ['windy', '有風的', 'It is windy.'], ['cloudy', '多雲的', 'It is cloudy.'], ['snowy', '下雪的', 'It is snowy.']],
    [['flower', '花', 'I see a pink flower.', 'tulip'], ['tree', '樹', 'I see a big tree.'], 'cloud', ['puddle', '水窪', 'Jump in the puddle!']],
    [['in', '在裡面', 'The ball is in the box.'], ['on', '在上面', 'The ball is on the box.'], ['under', '在下面', 'The ball is under the table.'], ['by', '在旁邊', 'The ball is by the box.']]] },
  { id: 'lg1u7', no: 7, en: 'Unit 7', zh: '食物', color: '#ffd23f', sets: [
    ['banana', ['soda', '汽水', 'I want a soda.'], ['milkshake', '奶昔', 'I want a milkshake.'], ['cookie', '餅乾', 'I want a cookie.'], ['sandwich', '三明治', 'I want a sandwich.'], ['salad', '沙拉', 'I want a salad.'], 'egg', ['orange#fruit', '柳橙', 'I want an orange.']],
    [['chicken', '雞肉', 'I want chicken.'], 'fish', ['pizza', '披薩', 'I want pizza.'], 'bread', 'rice', 'milk', 'cake', ['ice cream', '冰淇淋', 'I want ice cream.']]] },
  { id: 'lg1u8', no: 8, en: 'Unit 8', zh: '動物', color: '#8fcf6b', sets: [
    ['cat', 'dog', 'bird', 'rabbit', ['frog', '青蛙', 'The frog can jump.']],
    [['monkey', '猴子', 'I like monkeys.'], 'lion', 'bear', ['giraffe', '長頸鹿', 'The giraffe is tall.'], ['elephant', '大象', 'The elephant is big.']]] }
];
// 圖片容易搞混的字，不會同時出現在一題的選項裡。
const ALIKE = [['desk', 'table'], ['short', 'young'], ['square', 'rectangle']];

// 字母筆順，畫在 120 x 145 的格子裡（大寫 10–100，小寫 x 高 50–100）。陣列順序 = 筆畫順序。
const C = 'M84 58A26 25 0 1 0 84 92', B = 'M36 62A26 25 0 1 1 36 88';
const STROKES = {
  A: ['M60 10L22 100', 'M60 10L98 100', 'M36 68H84'],
  B: ['M30 10V100', 'M30 10H55A22 22 0 0 1 55 54H30', 'M30 54H60A23 23 0 0 1 60 100H30'],
  C: ['M92 28A38 45 0 1 0 92 82'], D: ['M30 10V100', 'M30 10H48A45 45 0 0 1 48 100H30'],
  E: ['M32 10V100', 'M32 10H88', 'M32 54H78', 'M32 100H88'], F: ['M34 10V100', 'M34 10H88', 'M34 54H78'],
  G: ['M92 28A38 45 0 1 0 98 60H68'], H: ['M28 10V100', 'M92 10V100', 'M28 54H92'],
  I: ['M60 10V100', 'M38 10H82', 'M38 100H82'], J: ['M80 10V74A25 26 0 0 1 30 74'],
  K: ['M30 10V100', 'M88 10L30 60', 'M46 46L90 100'], L: ['M34 10V100H88'],
  M: ['M22 10V100', 'M22 10L60 70L98 10V100'], N: ['M28 10V100', 'M28 10L92 100V10'],
  O: ['M60 10A38 45 0 0 0 60 100A38 45 0 0 0 60 10'], P: ['M30 10V100', 'M30 10H58A25 25 0 0 1 58 60H30'],
  Q: ['M60 10A38 45 0 0 0 60 100A38 45 0 0 0 60 10', 'M70 76L98 108'],
  R: ['M30 10V100', 'M30 10H58A25 25 0 0 1 58 60H30', 'M52 60L90 100'],
  S: ['M88 24C74 4 34 6 34 32C34 58 90 48 90 76C90 106 44 108 28 86'], T: ['M60 10V100', 'M22 10H98'],
  U: ['M28 10V66A32 34 0 0 0 92 66V10'], V: ['M24 10L60 100L96 10'], W: ['M14 10L38 100L60 30L82 100L106 10'],
  X: ['M28 10L92 100', 'M92 10L28 100'], Y: ['M26 10L60 54', 'M94 10L60 54V100'], Z: ['M28 10H92L28 100H92'],
  a: [C, 'M86 50V100'], b: ['M36 10V100', B], c: ['M82 58A26 25 0 1 0 82 92'], d: [C, 'M86 10V100'],
  e: ['M34 75H86A26 25 0 1 0 80 92'], f: ['M84 20C74 6 54 8 54 30V100', 'M34 50H78'], g: [C, 'M86 50V112C86 136 48 136 38 122'],
  h: ['M36 10V100', 'M36 70C44 46 84 42 84 72V100'], i: ['M60 50V100', 'M60 25V32'], j: ['M66 50V114C66 134 46 134 38 124', 'M66 25V32'],
  k: ['M38 10V100', 'M80 50L38 80', 'M52 70L82 100'], l: ['M60 10V100'], m: ['M22 50V100', 'M22 66C28 46 60 44 60 68V100', 'M60 66C66 46 98 44 98 68V100'],
  n: ['M36 50V100', 'M36 70C44 46 84 42 84 72V100'], o: ['M60 50A26 25 0 0 0 60 100A26 25 0 0 0 60 50'], p: ['M36 50V135', B],
  q: [C, 'M86 50V135'], r: ['M42 50V100', 'M42 72C46 54 62 46 80 54'], s: ['M80 58C70 46 42 46 42 62C42 78 80 72 80 88C80 104 48 104 38 92'],
  t: ['M58 22V84C58 100 72 102 82 96', 'M36 50H82'], u: ['M36 50V78C36 106 76 104 84 80', 'M84 50V100'], v: ['M34 50L60 100L86 50'],
  w: ['M20 50L40 100L60 56L80 100L100 50'], x: ['M36 50L84 100', 'M84 50L36 100'], y: ['M34 50L60 98', 'M86 50L46 135'], z: ['M36 50H84L36 100H84']
};
