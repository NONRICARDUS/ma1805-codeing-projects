/* Option 2: Subverting the Catch Game
  ECHO: a silent, endless scroll catch game about echo chambers
  My idea:
  - In a normal catch game (like Kaboom!) you get points for catching everything.
  - In ECHO, catching shapes narrows what shows up next.
  - Every catch makes your "filter bubble" stronger: redChance tips slowly towards whichever colour you catch more. After a while only that colour falls.
  - White basket, red and blue items, near-black ground. No images and no sound on purpose: I wanted it to feel like scrolling a silent feed.
 LINE COUNT: this file is around 350 lines */

// global stuff
let gameState = "start"; // "start" or "play" or "over"
let score = 0;
let highScore = 0;
let streak = 0;
let lastColor = -1; // last colour caught (-1 = none yet)

// falling items
// I used 4 arrays with the same index i = 1 item.
// itemX[3] and itemY[3] and itemSpeed[3] all describe the same item.
let itemX = [];
let itemY = [];
let itemSpeed = [];
let itemColor = []; // 0 = red, 1 = blue
let itemSize = 28;
let itemCount = 9; // how many items fall at once

// the bubble
let redChance = 0.5; // chance the NEXT item will be red (between 0 and 1)

// basket
let basketX = 0;
let basketY = 0;
let basketW = 120;
let basketH = 34;

// colours
let groundColor = 12; // near-black

/* SETUP */

function setup() {
  createCanvas(640, 480);
  rectMode(CENTER);
  textAlign(CENTER, CENTER);
  basketY = height - 30;

  // fill the arrays so there are already items at the start
  for (let i = 0; i < itemCount; i++) {
    itemX[i] = random(40, width - 40);
    itemY[i] = random(-height, 0); // start above the screen
    itemSpeed[i] = random(1.4, 3.2);
    itemColor[i] = int(random(0, 2)); // 0 = red, 1 = blue
  }

  // console.log("setup complete. items:", itemCount, "redChance:", redChance);
}

/* DRAW */

function draw() {
  // background tints toward the winning colour as the bubble closes in
  background(12 + redChance * 40, 12, 12 + (1 - redChance) * 40);
  if (gameState === "start") {
    drawStart();
  } else if (gameState === "play") {
    updatePlay();
    drawItems();
    drawBasket();
    drawHUD();
  } else if (gameState === "over") {
    drawEnd();
  }
}

/* START SCREEN */

function drawStart() {
  fill(245);
  textSize(46);
  text("ECHO", width / 2, height / 2 - 70);

  textSize(16);
  text("catch shapes. your feed narrows.", width / 2, height / 2 - 20);

  textSize(13);
  fill(210, 120, 120);
  text("RED feeds the algorithm.", width / 2, height / 2 + 20);

  fill(120, 150, 210);
  text("BLUE feeds the algorithm.", width / 2, height / 2 + 40);

  fill(245);
  textSize(14);
  text("move with the mouse. click to begin", width / 2, height / 2 + 90);

  textSize(11);
  fill(140);
  text("a silent endless scroll", width / 2, height - 30);
}

/* PLAY */

function updatePlay() {
  // basket follows the mouse
  basketX = mouseX;

  // stop the basket going half off the edges
  if (basketX < basketW / 2) {
    basketX = basketW / 2;
  }
  if (basketX > width - basketW / 2) {
    basketX = width - basketW / 2;
  }

  // move every item down
  for (let i = 0; i < itemX.length; i++) {
    itemY[i] += itemSpeed[i];

    // item went off the bottom, send it back to the top
    if (itemY[i] > height + 20) {
      resetItem(i);
    }
  }

  checkCatch();
}

/* ITEMS */

function drawItems() {
  noStroke();
  for (let i = 0; i < itemX.length; i++) {
    if (itemColor[i] === 0) {
      fill(210, 70, 70);
    } else {
      fill(70, 110, 210);
    }
    circle(itemX[i], itemY[i], itemSize);
  }
}

/* BASKET */

function drawBasket() {
  fill(245);
  noStroke();
  rect(basketX, basketY, basketW, basketH, 8); // 8 = round corners

  // small dark notch on top so it looks more like a basket
  fill(groundColor);
  rect(basketX, basketY - basketH / 2 + 4, basketW - 24, 8, 3);
}

/* COLLISION
   The basket is a rectangle and items are circles, but I'm just checking if the item's square overlaps the basket's square. It's easier than circle maths and at this speed looks the same */

function checkCatch() {
  for (let i = 0; i < itemX.length; i++) {
    let itemLeft = itemX[i] - itemSize / 2;
    let itemRight = itemX[i] + itemSize / 2;
    let itemTop = itemY[i] - itemSize / 2;
    let itemBottom = itemY[i] + itemSize / 2;

    let basketLeft = basketX - basketW / 2;
    let basketRight = basketX + basketW / 2;
    let basketTop = basketY - basketH / 2;
    let basketBottom = basketY + basketH / 2;

    let touchingX = itemRight > basketLeft && itemLeft < basketRight;
    let touchingY = itemBottom > basketTop && itemTop < basketBottom;

    if (touchingX && touchingY) {
      handleCatch(i);
    }
  }
}

/* CATCH LOGIC
   This is the bit that changes the catch game.
   Every catch moves redChance towards the colour you caught,
   and catching the same colour in a row builds a streak.
   Once redChance tips to 95% one way, the feed is basically
   one colour and the game ends. That's the whole point of ECHO */
function handleCatch(i) {
  score += 1;

  // streak only grows if you catch the SAME colour again
  // switching colour starts a new streak, this tempts you to pick a side
  if (itemColor[i] === lastColor) {
    streak += 1;
  } else {
    streak = 1;
  }
  lastColor = itemColor[i];

  if (itemColor[i] === 0) {
    // caught red, more red next time
    redChance += 0.05;
  } else {
    // caught blue, more blue next time
    redChance -= 0.05;
  }

  // keep redChance between 0 and 1 (it's a chance, not a count)
  if (redChance > 1) {
    redChance = 1;
  }
  if (redChance < 0) {
    redChance = 0;
  }

  // streak gives a bonus point after 3 in a row
  if (streak >= 3) {
    score += 1;
  }

  // console.log("caught", itemColor[i], "score", score, "redChance", redChance);

  resetItem(i);

  // if we've tipped almost all the way, end the game
  if (redChance >= 0.95 || redChance <= 0.05) {
    gameState = "over";
  }
}

/* RESET ONE ITEM
   Caught and missed items both go back to the top with a new
   colour, picked using redChance. I reuse the same index i
   so all 4 arrays stay lined up. */

function resetItem(i) {
  itemX[i] = random(40, width - 40);
  itemY[i] = random(-120, -20);
  itemSpeed[i] = random(1.4, 3.2);

  // roll a random number and compare it to redChance
  // bigger redChance = more chance of red
  let roll = random(0, 1);
  if (roll < redChance) {
    itemColor[i] = 0; // red
  } else {
    itemColor[i] = 1; // blue
  }

  // console.log("reset item", i, "-> color", itemColor[i], "roll", roll);
}

/* HUD: score, streak, bias bar */

function drawHUD() {
  fill(245);
  noStroke();
  textAlign(LEFT, TOP);
  textSize(14);
  text("Score: " + score, 16, 14);
  text("Streak: " + streak, 16, 34);

  // little bar showing which way the feed has tipped
  textSize(11);
  text("feed bias", 16, 58);

  rectMode(CORNER); // easier to draw bars from their left edge

  fill(120);
  rect(20, 64, 160, 10, 3); // grey background bar, middle is x = 100

  if (redChance >= 0.5) {
    // red grows to the RIGHT from the middle
    fill(210, 80, 80);
    rect(100, 64, (redChance - 0.5) * 160, 10, 3);
  } else {
    // blue grows to the LEFT from the middle
    let blueW = (0.5 - redChance) * 160;
    fill(80, 120, 210);
    rect(100 - blueW, 64, blueW, 10, 3);
  }

  rectMode(CENTER); // back to normal for the rest of the sketch

  textAlign(CENTER, CENTER); // back to centred text for the other screens
}

/* END SCREEN */

function drawEnd() {
  // fill the whole screen with the colour that won
  if (redChance >= 0.5) {
    background(210, 40, 40);
  } else {
    background(40, 60, 210);
  }

  fill(245);
  textSize(32);
  text("Your feed is complete.", width / 2, height / 2 - 60);

  textSize(20);
  text("Score: " + score, width / 2, height / 2);

  textSize(13);
  text("you only ever saw one colour in the end", width / 2, height / 2 + 40);

  textSize(14);
  text("click to try again", width / 2, height / 2 + 90);

  if (score > highScore) {
    highScore = score;
  }

  textSize(11);
  fill(220);
  text("best: " + highScore, width / 2, height - 30);
}

/* MOUSE: start or restart */

function mouseClicked() {
  if (gameState === "start") {
    startGame();
  } else if (gameState === "over") {
    startGame();
  }
}

/* RESET EVERYTHING 
for a new run */

function startGame() {
  score = 0;
  streak = 0;
  redChance = 0.5;
  lastColor = -1;

  for (let i = 0; i < itemCount; i++) {
    itemX[i] = random(40, width - 40);
    itemY[i] = random(-height, 0);
    itemSpeed[i] = random(1.4, 3.2);
    itemColor[i] = int(random(0, 2));
  }

  gameState = "play";
}
