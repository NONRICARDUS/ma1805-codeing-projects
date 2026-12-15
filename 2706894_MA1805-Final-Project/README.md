# ECHO

A p5.js catch game about algorithms, echo chambers and filter bubbles.

- MA1805 Final Project
- Option 2: subverting an established game mechanic
- Student number: 2706894
- Play here: https://nonricardus.github.io/ma1805-codeing-projects/2706894_MA1805-Final-Project/ 

## Overview

ECHO looks like a simple retro catch game: move a basket, catch falling red and blue shapes, build a streak. But every catch changes what falls next. Catch red and more red falls; catch blue and more blue falls. Your own choices slowly build a filter bubble around you until the feed is almost entirely one colour and the game ends with "Your feed is complete."

## How to play

Click to start.

Move the basket with the mouse.

Catch shapes to score. Catching the same colour in a row builds a streak; a streak of 3+ gives a bonus point per catch.

The feed bias bar (top left) and the slowly tinting background show which way your feed is tipping.

The game ends when your feed tips 95% toward one colour. Click to play again.

## Concept and theme

Recommendation algorithms learn from every like, watch and scroll, then show more of the same. Over time what a person sees narrows without them ever choosing it.

The subversion: in a normal catch game, catching more is always good. In ECHO, catching is what builds the bubble — playing "well" is what closes your world in.

No villain: nothing tells you what to catch. The bubble comes from your own choices plus one small rule that rewards repetition, which is how real feeds work.

The streak bonus tempts you to stick to one colour, like platforms reward you for engaging with the same content.

Minimal text: the message comes from watching the screen tint and fill with one colour.

## Inspiration and sources

Kaboom! (Activision, 1981): the classic catcher-and-falling-objects mechanic.

MA1805 Week 6 "collect-em-up" challenge: the starting point, which I extended and then subverted so that collecting narrows your world.

Eli Pariser, The Filter Bubble (2011): the idea that personalised algorithms quietly narrow what each person sees.

Social media feeds (TikTok, Instagram, YouTube): interfaces that reward repeat engagement and serve more of the same.

MA1805 lessons: variables, loops, arrays and the Falling exercise, and conditionals, custom functions and rectangle collision.

p5.js reference: https://p5js.org/reference/

## How it works

Falling items are stored in four parallel arrays (itemX, itemY, itemSpeed, itemColor). Index i in every array describes the same item.

Items are recycled, not deleted: when caught or when they fall off the bottom, they go back to the top with a new position, speed and colour. This keeps the arrays lined up.

The feedback loop: redChance (starting at 0.5) is the chance the next item is red. Each red catch adds 0.05, each blue catch subtracts 0.05. On reset, random(0, 1) is compared to redChance to pick the colour.

Catching uses a rectangle overlap check on the left, right, top and bottom edges of the item and basket with &&.

Streaks compare each caught colour to lastColor: same colour grows the streak, a different colour resets it to 1.

Game states ("start", "play", "over") are switched in mouseClicked(), and draw() calls a different custom function for each screen.

Custom functions (drawStart, updatePlay, drawItems, drawBasket, checkCatch, handleCatch, resetItem, drawHUD, drawEnd, startGame) keep the code organised.

## Aesthetics and assets

Minimal and flat: near-black background, one red, one blue, a white basket. Keeping it plain means the only thing that visibly changes is the colour balance. During play the background tints toward the winning colour and the end screen fills with it, so the bubble closing in is felt across the whole screen.

All graphics are drawn in code with p5.js. No external images and no sound, by choice, so it feels like a silent endless scroll.

Challenges
The feed bias bar drew in the wrong place. The sketch uses rectMode(CENTER), so both bars grew outward from the middle and red and blue looked the same. I switched to rectMode(CORNER) inside drawHUD() so red grows right and blue grows left, then switched back.

The streak didn't match the concept. At first it counted any catch and reset on every miss. With 9 items falling it barely built up. I changed it to count same-colour catches in a row using lastColor, so it actually tempts the player to pick a side.

A missing bracket broke the game. drawHUD() was missing its closing }, so drawEnd(), mouseClicked() and startGame() ended up inside it and clicking did nothing. Fixing the bracket solved it.

The basket could go half off-screen when the mouse left the canvas, so I added two if checks to keep it inside the edges.

Reflection
The biggest thing I learned was how to keep parallel arrays in sync. Because itemX[i], itemY[i], itemSpeed[i] and itemColor[i] all describe one item, every reset has to update all four at the same index — I hit bugs where they drifted apart. Writing resetItem(i) as one function that does the whole reset fixed that.

My idea also changed a lot. I started with a Duet-style two-paddle game, then a plain catch game, then added the theme. The theme is what made it interesting: once catching itself was the mechanic that closes the feed, the streak and the bias bar fell into place as ways to tempt the player. With more time I'd add a webcam "mirror" ending and make items speed up as the bubble closes.

## Files

iindex.html

sketch.js: all the game code (about 350 lines, with comments)

README.md: this file
