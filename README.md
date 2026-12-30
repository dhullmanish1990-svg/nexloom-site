# NexLoom website (static, GitHub Pages)

Plain HTML, one stylesheet (`styles.css`) and one small script (`site.js`), no build step and no libraries. `noindex` is still set, so search engines skip the site: remove the `robots` line in `index.html` to launch it.

- Preview: run `python -m http.server 8000` here and visit http://localhost:8000 (opening `index.html` directly also works, only the font preload is skipped).
- Design: logo greens plus one amber accent that marks the moments where the human decides. Colours, type scale, spacing and corner radii are variables at the top of `styles.css`. A box with a shadow is kept for things you can use (demo, sliders, form) and the hero diagram; everything you only read is open text under a hairline.
- Hero: four 3D plates in plain CSS (`.flow`). The email crosses them once and stops at "You"; there is no loop.
- Font (Plus Jakarta Sans) is bundled in `assets/fonts` with its licence: no call to a font service.
- Without JavaScript or with reduced motion the page is complete: the diagram shows its finished state and nothing is hidden.
- "Try to trick it", the control switches and the example conversation are illustrations, not product data. The savings sliders calculate in the browser. None of them sends anything.
- The pilot form is sent through Formspree. Visits are counted with Umami (no cookies).
- Claims: write only what the product does today, and check it in the code first. The agent never names a price of its own and writes in US dollars, so the examples must not show otherwise.
- Contact address is set in `index.html`.
- Publish: push this folder to a GitHub repo and turn on Pages (Settings, Pages, branch `main`, folder `/ (root)`). The page is public to anyone with the link.
