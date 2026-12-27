# Lost property, 2031

A small browser game set a few years from now. People write in about things they lost. They never say what the thing is called, only what it did for them. You find it on the shelf and send it home.

### [Play it here](https://librenda.github.io/lost-property-2031/)

It works on phones and computers, with nothing to install.

[![An oak cabinet of numbered cubbyholes, each holding a lost object](screenshots/shelf.jpg)](https://librenda.github.io/lost-property-2031/v2/)

| | |
|---|---|
| ![Turning an object around on the bench](screenshots/bench.jpg) | ![A postcard from a year later](screenshots/card.jpg) |

## The games

A new one is added regularly, and the earlier ones stay as they were.

- **[The mending table](https://librenda.github.io/lost-property-2031/v5/)** (`v5/`): open up broken things, find the fault and mend it.
- **[One small suitcase, version 2](https://librenda.github.io/lost-property-2031/v4/)** (`v4/`): which bag does each thing belong in? Pack, live the travel day, and take a real packing list with you.
- **[One small suitcase](https://librenda.github.io/lost-property-2031/v3/)** (`v3/`): a packing puzzle. Work out what each trip needs, keep it charged, and make it fit.
- **[The found shelf](https://librenda.github.io/lost-property-2031/v2/)** (`v2/`): realistic objects you can turn around and try.
- **[The first version](https://librenda.github.io/lost-property-2031/v1/)** (`v1/`): the original, drawn in SVG, with notes on the idea underneath.

## How to play the mending table

- Read what the owner says, then undo the screws.
- Touch a gold dot to see if power gets that far. The fault is between the last dot that lights and the first that doesn't.
- Tap a part to look underneath, then clean it, solder it or swap it. Put the lid back and try it.
- "Mend something real" gives you a short list of things to try on something of your own.

## How to play one small suitcase, version 2

- Put each thing on you, in the day bag, in the suitcase, or on the note for the front door.
- The bags close and the day begins. When someone asks for something, say where it is.
- Each trip teaches one habit, and shows where the time went.
- "My packing list" makes a real list for a real trip. Tick it off, copy it or print it.

## How to play one small suitcase

- Read the letter. It says what the trip is like, never what to bring.
- Drag things into the suitcase. Tap one to read what it does, and turn it with the button or the R key.
- Some things run out of charge. Count the nights, and look at the weather.
- Close the suitcase to find out how the trip went. After six trips, the game makes up new ones.

## How to play the found shelf

- Read the letter, then tap anything in the cabinet to take it to the bench.
- Drag to turn it (or use the left and right arrow keys). Most things have something to try.
- Send it to the person who wrote. If it isn't theirs, they add a second clue.
- Mark the ones you'd want for yourself. Your list is waiting at closing time.

Progress saves in your browser. Nothing is sent anywhere.

## How it's made

Plain HTML, CSS and JavaScript, with no build step. The objects were modelled in Python and rendered with [Blender](https://www.blender.org/) Cycles. The sounds are made with the Web Audio API.

To run your own copy, download the project and open `index.html`.

The objects are renders of things that don't exist quite like this yet, and nothing here is for sale.

Built by [librenda](https://github.com/librenda) with Claude.
