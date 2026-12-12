# HLegal

A responsive, multilingual website for a fictional law firm, built with plain
HTML, SCSS and JavaScript.

**Live site:** [hlegal-corp.netlify.app](https://hlegal-corp.netlify.app/), also
on [GitHub Pages](https://alexgromada.github.io/HLegal/).

![HLegal homepage on desktop and phone](docs/preview.jpg)

> [!NOTE]
> This is a portfolio project. HLegal, its team, contacts and articles are
> fictional, and the site is not affiliated with any real company.

## Table of contents

- [About](#about)
- [Features](#features)
- [Pages](#pages)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Available scripts](#available-scripts)
- [Project structure](#project-structure)
- [How it works](#how-it-works)
- [Code quality](#code-quality)
- [Deployment](#deployment)

## About

The site started from a Figma design for a law firm. The mockup showed the
pages, but not how they should behave, so the behaviour is my own
interpretation: the language switcher, the sliders, the mobile menu, the forms
and the layouts between the designed screen sizes.

There are no frameworks or UI libraries. The only build step is Sass, and
linters and a formatter keep the code consistent.

## Features

- **Three languages** — Ukrainian, English and Spanish. The language switches
  instantly without a reload, is remembered between visits, and also updates
  the page title and the `lang` attribute.
- **Responsive layout** — designed breakpoints at 1920, 1440, 1024 and 768 px,
  tested down to 320 px wide.
- **Looping slider** — used for team quotes and awards. Slides follow your
  finger or mouse while dragging and loop endlessly in both directions. The
  number of dots adapts to how many slides fit on screen. Autoplay pauses while
  you hover or focus the slider, and is turned off for visitors who prefer
  reduced motion.
- **Data-driven pages** — every service, team member and article page is a
  single template filled from JSON by its `?id=`.
- **Form validation** — required fields are checked in the browser, and either
  a phone number or an email is accepted.
- **Accessibility** — one `h1` per page, labelled icon buttons, a mobile menu
  that closes with the Escape key, and slides out of view hidden from the
  keyboard and screen readers.
- **Sticky footer** — short pages keep the footer at the bottom of the window.

## Pages

The homepage is `index.html`; every other page is in the `pages/` folder.

| Page         | File                     | Contents                          |
| ------------ | ------------------------ | --------------------------------- |
| Home         | `index.html`             | Hero, services, quotes, articles  |
| About us     | `about_page.html`        | Story, key figures, awards        |
| Services     | `services_page.html`     | All practice areas                |
| Service      | `service_entry.html`     | One service and a contact form    |
| Team         | `team_page.html`         | All team members                  |
| Team member  | `team_entry.html`        | Profile and experience            |
| Publications | `publications_page.html` | All articles                      |
| Publication  | `publication_entry.html` | One article                       |
| Contact      | `contact_page.html`      | Address, phone and a contact form |

## Tech stack

| Area    | Tools                                                             |
| ------- | ----------------------------------------------------------------- |
| Markup  | HTML5                                                             |
| Styles  | SCSS compiled with [Dart Sass](https://sass-lang.com/)            |
| Scripts | Vanilla JavaScript, no frameworks or libraries                    |
| Fonts   | [Montserrat](https://fonts.google.com/specimen/Montserrat)        |
| Linting | [Stylelint](https://stylelint.io/), [ESLint](https://eslint.org/) |
| Format  | [Prettier](https://prettier.io/)                                  |
| Hosting | Netlify and GitHub Pages                                          |

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 20.19 or newer, which includes npm
- [Dart Sass](https://sass-lang.com/install/), installed globally

### Installation

```bash
git clone https://github.com/AlexGromada/HLegal.git
cd HLegal
npm install
npm install --global sass
```

### Running locally

The text of every page is loaded from `data/translation.json`, and browsers
don't allow that for pages opened straight from disk. Serve the folder with any
local web server instead, for example:

- the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
  extension for VS Code, or
- Python's built-in server:

    ```bash
    python -m http.server 8000
    ```

    then open <http://localhost:8000>.

### Building the styles

The compiled CSS is committed, because both hosts publish the files as they
are, without a build step. After changing any `.scss` file, rebuild it:

```bash
sass --watch scss:css   # rebuild on every save
sass scss:css           # or build once
```

Only the page files in `scss/pages/` produce CSS. Every other SCSS file starts
with `_`, which marks it as a partial that is included in the pages.

## Available scripts

| Command                | What it does                                    |
| ---------------------- | ----------------------------------------------- |
| `npm run lint`         | Runs Stylelint and ESLint                       |
| `npm run lint:css`     | Checks the SCSS with Stylelint                  |
| `npm run lint:js`      | Checks the JavaScript with ESLint               |
| `npm run format`       | Formats every file with Prettier                |
| `npm run format:check` | Lists files that don't match the Prettier style |

## Project structure

```text
HLegal/
├── index.html            # homepage
├── pages/                # all other pages
├── data/
│   └── translation.json  # all text, in three languages
├── js/
│   ├── translation.js    # loads the text, switches language
│   ├── slider.js         # shared looping slider
│   ├── team_slider.js    # builds the homepage team slides
│   ├── form.js           # contact form validation
│   └── header.js         # mobile menu
├── scss/
│   ├── common/           # variables, mixins, breakpoints, fonts
│   ├── components/       # header, footer, form and other shared blocks
│   └── pages/            # one entry file per page
├── css/                  # compiled from scss/, don't edit by hand
├── images/
├── docs/                 # images for this README
├── favicon.ico
└── favicon.svg
```

## How it works

### Translations

Each page declares which text it needs in a short inline script:

```html
<script>
    const pageCategory = "static"; // or "entry" for pages chosen by ?id=
    const pageName = "about_us"; // key in translation.pages
    const componentsList = ["header", "footer"]; // shared blocks to load
</script>
```

`js/translation.js` loads `data/translation.json`, picks the text for the
current language and fills every element marked with `data-translate`. To fill
an attribute instead of the text, add `data-attr`:

```html
<h2 data-translate="innovation_title"></h2>
<button data-attr="aria-label" data-translate="open_menu_btn"></button>
```

When the text is in place, the script fires a `contentloaded` event. Scripts
that depend on the final text, such as the team slider, listen for it, so they
run again after every language change.

### Entry pages

Service, team member and publication pages read the item from the URL, for
example `service_entry.html?id=business_protection`. A missing or unknown `id`
redirects to the matching list page.

### Slider

Any element with the right data attributes becomes a slider:

```html
<div data-slider data-slider-autoplay="6000">
    <div class="viewport">
        <!-- needs overflow: hidden -->
        <div data-slider-track>...slides...</div>
    </div>
    <ul data-slider-dots></ul>
</div>
```

## Code quality

- **Stylelint** enforces the project's naming convention for classes,
  `block__element` with words joined by `_` (for example `text_box__title`),
  and catches invalid or duplicated CSS.
- **ESLint** uses the recommended rules plus `eqeqeq`, `prefer-const` and
  `no-var`.
- **Prettier** keeps formatting consistent: 4-space indents, lines up to 120
  characters, double quotes in JavaScript and single quotes in SCSS.
- **VS Code settings** in `.vscode/` format each file on save and recommend the
  Prettier, Stylelint and ESLint extensions.

## Deployment

The site is static, so it is published as it is, without a build step. It is
deployed to two hosts, both from the `main` branch:

- [Netlify](https://hlegal-corp.netlify.app/), the main address
- [GitHub Pages](https://alexgromada.github.io/HLegal/)

Work happens on `dev`, and finished changes are merged into `main`. Both sites
update within a minute or two of a push.
