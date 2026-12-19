# Puddle Derby 🦆

A party duck-race game for a TV or laptop. Players each get a coloured duck, bet "feathers" on who will win, and take turns flipping cards that move the ducks across a pond full of hazards. The page keeps score automatically.

## How to play

1. **Lobby:** the game opens on a lobby with a QR code and a 4-letter game code. Players join from their phones or get added on the main screen. When everyone's in, close the lobby. (Or skip phones and play on one screen.)
2. **Line up:** each player picks a duck colour (no repeats), a duck to bet on, and how many feathers to bet (1–5).
3. **Race:** take turns pressing **Flip a card** (or press space on the main screen).
   - The card's suit picks the duck (♠ ♥ ♦ ♣). With 5+ players a second deck is shuffled in, and the duck on the card shows whose it is.
   - 2–5: 1 space. 6–9: 2 spaces. 10, J, Q: 3 spaces. K: Royal paddle, 4 spaces. The card shows how far it moves.
   - Aces are events: A♠ Duck Swap, A♥ Splash Zone (everyone +1), A♦ Quack Off (last two ducks play rock-paper-scissors, loser +2), A♣ Migration (all back 1, leader +1).
   - One Golden Egg hides in the deck; whoever flips it can cancel a feather later.
4. **Hazards:** only landing exactly on one counts, and each hazard can catch a given duck once per race (used ones fade in that duck's lane).
   - Mud (4): your duck's next card frees it instead of moving it. You take 1.
   - Whirlpool (8): back 2 spaces, you hand out 2.
   - Breadcrumbs (11): extra space, everyone else +1.
   - Fox (13): die roll, odd sends you back 4 and +2.
   - Rapids: if nobody has won after 18 flips per player, every move counts double until someone does.
5. **Finish:** the winner hands out feathers equal to the number of players. Backing the winner is safe; otherwise take what you bet. Last place takes 2.
6. **Duckling calls (optional):** before flipping, call which duck moves next. Right: hand out 1. Wrong: take 1.

**Clean version:** feathers are just points. Most feathers at the end does a duck walk across the room.

## Sound

The TV plays the sound effects: card flips, paddling, each hazard, the Ace events, feathers changing hands, the Golden Egg, and a fanfare for the winner. Every duck colour has its own quack. Phones stay mostly quiet: they quack and buzz when it's your turn, chime when you have to hand out feathers, and ring for a Quack Off. Use the **Sound on / off** button at the top to mute (remembered per device). Everything is generated in the browser, so there are no audio files. On iPhone, the ring/silent switch mutes it.

## Tuning the pace

All the numbers (spaces per card, hazards, Rapids) live in one `CFG` object at the top of the rules block in `index.html`. After changing them, run the simulator to see how long races take and how many feathers people collect:

```
node sim/simulate.mjs                   # 2,000 races each at 2, 4, 6 and 8 players
node sim/simulate.mjs --baseline main   # compare against the rules on another git ref
```

It reads the rules straight from `index.html` and checks the 4-player targets: median race 25–40 flips, 90th percentile under 60, median 4–8 feathers per player per race, and no race over 100 flips.

## Running it

It's a single file. Play it at **https://sam-srikar.github.io/Puddle-Derby/** (GitHub Pages, deployed from the main branch), or open `index.html` in any browser.

## Phones

Open the game on the TV or laptop and players scan the QR code (or type the 4-letter code into "Joining a friend's game" at the top). No accounts or invites needed, just an internet connection. Phones can join in the lobby or between races.

On GitHub Pages, the host screen and phones talk through a free public MQTT broker ([EMQX](https://www.emqx.com/en/mqtt/public-mqtt5-broker)) over secure WebSockets, so it works on any Wi-Fi or mobile network. When the game is opened as a Claude artifact, it uses Claude's live-room feature instead (players need to be signed in to Claude and invited). If the broker can't be reached, use "Skip phones" in the lobby to play on one screen.
