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

- **[The found shelf](https://librenda.github.io/lost-property-2031/v2/)** (`v2/`): realistic objects you can turn around and try.
- **[The first version](https://librenda.github.io/lost-property-2031/v1/)** (`v1/`): the original, drawn in SVG, with notes on the idea underneath.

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
