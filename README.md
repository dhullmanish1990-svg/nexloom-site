# NexLoom review site (static, GitHub Pages)

Plain HTML, CSS and one small script (`site.js`), no build step and no libraries. `noindex` is set so search engines skip it while it is a review draft.

- Preview: run `python -m http.server 8000` here and visit http://localhost:8000 (opening `index.html` directly also works, only the font preload is skipped).
- Design: the logo's node lattice ("the loom") weaves in the hero and follows the four chapters of "How it works". Colours, type scale and spacing are tokens in `tokens.css`; the page itself is `styles.css`.
- Fonts (Space Grotesk, Inter) are bundled in `assets/fonts` with their licences: no call to a font service.
- Without JavaScript or with reduced motion the page is complete: the diagram shows its finished state and nothing is hidden.
- The "Try the idea" switches and the example conversation are illustrations, not product data. Nothing is sent anywhere.
- Contact address (Get in touch, Send feedback) is set in `index.html`.
- Publish: push this folder to a GitHub repo and turn on Pages (Settings, Pages, branch `main`, folder `/ (root)`). The page is public to anyone with the link.
