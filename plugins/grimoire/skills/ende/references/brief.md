# The brief: what to know before building

## How to ask
1. Fill in `spec.md` from what the user already said, their photos and earlier work. Never ask for something already answered.
2. Ask what is still open under **Must know**, all in one message, at most 4 questions, in the user's language and in plain words. Offer 2-4 choices each and mark the one you recommend. Use the question tool if there is one.
3. Don't ask the **Has a default** points one by one. Show the defaults in the summary so the user can correct them.
4. Show the summary in about 8 short lines and wait for a yes. Then write `confirmed: yes` and build.

If the user says "just do it" or doesn't care, take the defaults, write `confirmed: defaults`, and list them. If they ask only for a small change to an approved object, skip the brief.

## Must know
| Point | Ask | Why it matters |
|---|---|---|
| object | What is it, and must it match one real item or only its kind? | Decides how strictly it is compared with the photo |
| photos | Do you have photos? Which sides? Or shall I look for some to choose from? | Missing sides become guesses |
| use | Seen alone on a page, or placed in a 3D scene? How many copies, and how near do people get? | Sets the triangle budget and whether lighter versions are needed |
| device | What is the weakest device it must run well on? | Same |

## Has a default
| Point | Default |
|---|---|
| size | Real size, from a known thing in the photo |
| colours, materials | As in the photo |
| must have / must not have | Everything visible in the key photo; no people, no logos |
| beauty or speed | Sharp when still, smooth when moving |
| opens, moves, gives light | No |
| result | One HTML file and a GLB |
| public | No, local only |

## Budget from the answers
Triangles for one object. Halve them when the weakest device is a phone. Twenty copies at the middle row ran at over 200 frames a second on a laptop graphics card; phones are not tested yet.

| Use | Near | Middle | Far |
|---|---|---|---|
| Alone on a page | no fixed number: `speed.sh` decides | - | - |
| Scene, 2 to 30 copies | 150,000 | 50,000 | 10,000 |
| Scene, more than 30 copies | 80,000 | 25,000 | 5,000 |

For a scene, say in the summary that three versions are needed, and write the row as `versions: near 150000, middle 50000, far 10000` in `spec.md`. Otherwise write `versions: none`. The numbers are what the user agreed to; the quality gate holds the object to them, and to this table.

Every line of `spec.md` needs an answer. `copies` is a number.
