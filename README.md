# Puddle Derby 🦆

A party duck-race game for a TV or laptop. Players each get a coloured duck, bet "feathers" on who will win, and take turns flipping cards that move the ducks across a pond full of hazards. The page keeps score automatically.

## How to play

1. **Lobby:** the game opens on a lobby with a QR code and a 4-letter game code. Players join from their phones or get added on the main screen. When everyone's in, close the lobby. (Or skip phones and play on one screen.)
2. **Line up:** each player picks a duck colour (no repeats), a duck to bet on, and how many feathers to bet (1–5).
3. **Race:** take turns pressing **Flip a card** (or press space on the main screen).
   - The card's suit picks the duck (♠ ♥ ♦ ♣). With 5+ players a second deck is shuffled in, and the duck on the card shows whose it is.
   - Number card: 1 space. J, Q, K: 2 spaces.
   - Aces are events: A♠ Duck Swap, A♥ Splash Zone (everyone +1), A♦ Quack Off (last two ducks play rock-paper-scissors, loser +2), A♣ Migration (all back 1, leader +1).
   - One Golden Egg hides in the deck; whoever flips it can cancel a feather later.
4. **Hazards:**
   - Mud (4): stuck, +1 every flip until your duck's card frees it.
   - Whirlpool (8): back to 5, you hand out 2.
   - Breadcrumbs (11): extra space, everyone else +1.
   - Fox (13): die roll, odd sends you home and +3.
5. **Finish:** the winner hands out feathers equal to the number of players. Backing the winner is safe; otherwise take what you bet. Last place takes 2.
6. **Duckling calls (optional):** before flipping, call which duck moves next. Right: hand out 1. Wrong: take 1.

**Clean version:** feathers are just points. Most feathers at the end does a duck walk across the room.

## Running it

It's a single file. Open `index.html` in any browser, or turn on GitHub Pages for this repo (Settings → Pages → deploy from the main branch).

## Phones

Joining from phones (the QR code) uses Claude's live-room feature, so it only works when the game is opened as a Claude artifact. Players need to be signed in to Claude and invited to the page. Phones can join in the lobby or between races. If the QR opens a lobby instead of the join screen, type the game code into the "Joining a friend's game" bar at the top. Opened from GitHub or as a plain file, the game runs in one-screen mode (use "Skip phones" in the lobby).
