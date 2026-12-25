# Dev Boyz

Website for Dev Boyz, a four-person development team in Nigeria building websites, booking systems and business tools, plus a library of 130 final-year project topics.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Home: hero, services preview, work preview, crew strip, students band |
| `services.html` | Services, how it works and FAQ |
| `work.html` | Live projects |
| `gradepath.html` | GradePath case study. Update its progress lists as features open |
| `team.html` | Meet the team (scrolling portrait cards) and how we work |
| `contact.html` | Enquiry form (opens WhatsApp). `contact.html?service=Booking%20system` preselects a service |
| `projects.html` | Final-year project topic catalogue |
| `site.css` | All styles, with light and dark themes |
| `site.js` | Shared interactions: theme and font switch, intro, custom cursor, ripples, magnetic buttons, scroll reveals, menu, hero slider, WhatsApp form |
| `catalogue.js` | Topic search, field filter, shortlist, paging and topic dialog |
| `projects.json` | The topic list |

## Themes

- Light mode uses **Plus Jakarta Sans**, dark mode uses **Space Grotesk**. Labels use **JetBrains Mono** in both.
- The theme follows the visitor's system setting until they pick one. Their choice is saved in the browser.
- The lime accent colours are set as CSS variables at the top of `site.css`.

## Running it locally

`projects.html` loads `projects.json` with `fetch`, so open the site through a local server rather than by double-clicking the file:

```
python -m http.server 5173
```

Then visit http://localhost:5173.

## Motion

All animation respects the visitor's "reduce motion" setting. The custom cursor only appears on devices with a mouse. The loading intro plays once per browser session.
