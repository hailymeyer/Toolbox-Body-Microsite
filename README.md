# Knapheide modular tool storage microsite

A small static site about carrying modular tool boxes in the back of the cab and in the expanded horizontal compartment of a service body on a single rear wheel truck.

- **Preview:** https://hailymeyer.github.io/Toolbox-Body-Microsite/
- `index.html` is the marketing page.
- `build.html` is the layout builder, for both the body compartment and the cab shelving.

There is no server, database, analytics or cookie. A visitor's layout is kept in their own browser and in the link they copy. The browser also remembers which tips the visitor has already followed.

## What is where

| Path | What it is |
| --- | --- |
| `index.html`, `build.html`, `site.webmanifest`, `css/`, `js/`, `img/`, `fonts/` | The finished site. GitHub Pages serves these. Don't edit them by hand; the next release replaces them. |
| `source/src/index.html` | Marketing page text and layout |
| `source/src/build.html`, `source/src/js/builder.js` | Layout builder page and its controls |
| `source/src/js/layout.js` | Compartment and cab shelf dimensions, and the rules for what fits |
| `source/src/js/catalog.js` | The 97 boxes: names, model numbers and sizes |
| `source/src/js/stage.js`, `boxes3d.js`, `trucks/` | The 3D truck, body and boxes |
| `source/src/site.webmanifest`, `source/src/img/icon-*` | Home Screen icon, and the name shown under it |
| `source/src/css/` | Styles. Colors and type are listed at the top of `site.css`. |

## Change something

Needs Node.js 18 or newer.

```
cd source
npm install
npm run dev       # preview at http://localhost:8080
npm run release   # build, and copy the result to the top of the repository
```

Then commit and push. GitHub Pages updates a minute or two later.

## Move it to a Knapheide.com subdomain

1. Build with the real address, and let search engines in:
   `SITE=https://YOUR-SUBDOMAIN.knapheide.com/ INDEX=yes npm run release`
2. Either copy everything in `source/dist` to the web server, or keep GitHub Pages and add the subdomain under the repository's Settings, Pages, Custom domain. IT adds the matching DNS record.

Until a build is made with `INDEX=yes`, both pages carry a `noindex` tag. The preview address can still be opened by anyone who has it.

## Before launch

- [ ] **Cab shelving inside dimensions.** Each truck's shelving has its own dimensions. For now `BAYS` in `layout.js` holds one set of estimates, taken from photos, for all three trucks. Replace it with one set per truck from the shelving drawings.
- [ ] **Font.** Knapheide.com uses HCo Gotham. The site names it first and falls back to Montserrat. Add the Gotham web font link that Knapheide.com uses to the head of both pages, with the subdomain covered by the font license.
- [ ] **Claims.** Compartment depths, floor widths, lock features, warranty and shelving weights come from Knapheide.com. Have product and marketing confirm them.
- [ ] **Clear depth behind a closed door.** Fit is checked against the compartment depth less 1.75 in. for the door and its frame (`DOOR` in `layout.js`). That gives 12.75 in. clear on the standard body, and 18.25 in. on the expanded body if its door and frame are the same. Confirm both. If this changes, the "8 of the 97" in the page text needs to change too; the counter works itself out.
- [ ] **Lower compartments.** They are drawn 10 in. deep (`LOWER` in `stage.js`), with three louvers 4.5 in. wide at the top of the front wall (`VENT`). Louver spacing is an estimate. The inverter and chargers in the picture are examples.
- [ ] **Other companies' names.** Tool and truck brands are named to describe fit. Have legal confirm the wording in the footer.
- [ ] **Consultation link.** Buttons go to https://www.knapheide.com/request-a-consult.

## Credits

Truck shapes are adapted from the 2014 Chevrolet Silverado finite element model by the Center for Collision Safety and Analysis at George Mason University, sponsored by the Federal Highway Administration, https://doi.org/10.13021/p6mn-hp79. 3D uses [three.js](https://threejs.org) (MIT). Montserrat is under the SIL Open Font License, included in `fonts/`.
