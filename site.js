/* NexLoom review site: the only script. No libraries; the only network call is the pilot inquiry form.
   1. the mobile menu, the active nav link and the four layers in the hero
   2. the governance timeline: four lanes, eight steps, click any step (it plays once when it scrolls into view)
   3. the pilot inquiry form (dialog) and the control switches (an illustration)
   4. the supplier tricks (tabs), the savings sliders, and sections that arrive on scroll
   Content first: without this file the page is complete and the timeline is a plain list. */
(() => {
  const doc = document
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const $ = (sel, root = doc) => root.querySelector(sel)
  const $$ = (sel, root = doc) => Array.from(root.querySelectorAll(sel))

  // ── 1. mobile menu and active link ─────────────────────────────────────
  const burger = $('.burger'), menu = $('#menu')
  if (burger && menu) {
    const setMenu = (open) => {
      menu.classList.toggle('is-open', open)
      burger.setAttribute('aria-expanded', String(open))
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
    }
    burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')))
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)))
    doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); burger.focus() } })
    doc.addEventListener('click', (e) => { if (!e.target.closest('.nav')) setMenu(false) })
  }
  const links = $$('.links a')
  if ('IntersectionObserver' in window) {
    const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]))
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        links.forEach((a) => a.classList.remove('is-on'))
        const a = map.get(e.target.id); if (a) a.classList.add('is-on')
      })
    }, { rootMargin: '-45% 0px -50% 0px' })
    $$('main > section').forEach((el) => io.observe(el))   // every section, so a link goes out when its section is left
  }

  // the hero: the email crosses the four layers once and stops at "You"; picking a layer moves it there
  const flow = $('[data-flow]')
  if (flow) {
    const steps = $$('.fl', flow)
    const go = (n) => {
      flow.style.setProperty('--at', n)
      steps.forEach((s, i) => { s.classList.toggle('is-on', i === n); $('button', s).setAttribute('aria-pressed', String(i === n)) })
    }
    let timer = 0
    const stop = () => { clearInterval(timer); timer = 0 }
    steps.forEach((s, i) => $('button', s).addEventListener('click', () => { stop(); go(i) }))
    if (reduce) go(3)
    else { let n = 0; go(0); timer = setInterval(() => { go(++n); if (n === 3) stop() }, 1400) }      // 4.2 s in all, no loop
  }

  // ── 2. the governance timeline ─────────────────────────────────────────
  const lanes = $('[data-lanes]')
  if (lanes) {
    const evs = $$('.ev', lanes)
    const detail = $('[data-detail]')
    const path = $('.lane-path', lanes)
    const wide = matchMedia('(min-width: 60rem)')
    const SVGNS = 'http://www.w3.org/2000/svg'
    let active = reduce ? evs.length - 1 : 0
    let segs = []
    let timer = null

    const draw = () => {
      path.replaceChildren()
      segs = []
      if (!wide.matches) return
      const box = lanes.getBoundingClientRect()
      path.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`)
      const pts = evs.map((ev) => {
        const r = $('.node', ev).getBoundingClientRect()
        return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]
      })
      const mk = (cls, d) => { const p = doc.createElementNS(SVGNS, 'path'); p.setAttribute('class', cls); p.setAttribute('pathLength', '1'); p.setAttribute('d', d); path.append(p); return p }
      const ds = pts.slice(0, -1).map(([x0, y0], i) => {
        const [x1, y1] = pts[i + 1]
        const mx = (x0 + x1) / 2
        const dy = y1 - y0
        if (Math.abs(dy) < 2) return `M${x0} ${y0}H${x1}`
        const s = Math.sign(dy)
        const r = Math.min(16, Math.abs(dy) / 2, (x1 - x0) / 4)      // an elbow: along, across, along, with soft corners
        return `M${x0} ${y0}H${mx - r}Q${mx} ${y0} ${mx} ${y0 + s * r}V${y1 - s * r}Q${mx} ${y1} ${mx + r} ${y1}H${x1}`
      })
      ds.forEach((d) => mk('seg-bg', d))
      segs = ds.map((d) => mk('seg', d))
      paint()
    }

    const paint = () => {
      segs.forEach((s, i) => s.classList.toggle('on', i < active))
    }

    const render = () => {
      evs.forEach((ev, i) => {
        ev.classList.toggle('is-active', i === active)
        ev.classList.toggle('is-done', i < active)
        $('button', ev).setAttribute('aria-pressed', String(i === active))
      })
      paint()
      const ev = evs[active]
      const lane = $('.ev-lane', ev).textContent
      const title = $('.ev-title', ev).textContent
      const desc = $('.ev-desc', ev).textContent
      detail.replaceChildren()
      const head = doc.createElement('div'); head.className = 'd-head'
      const tags = doc.createElement('div'); tags.className = 'd-tags'
      ;[`Step ${active + 1} of ${evs.length}`, lane].forEach((t) => { const s = doc.createElement('span'); s.textContent = t; tags.append(s) })
      const h = doc.createElement('h3'); h.textContent = title
      head.append(tags, h)
      const body = doc.createElement('div'); body.className = 'd-body'
      const p = doc.createElement('p'); p.textContent = desc
      body.append(p)
      detail.append(head, body)
    }

    const stop = () => { if (timer) { clearInterval(timer); timer = null } }
    const go = (i) => { active = Math.max(0, Math.min(evs.length - 1, i)); render(); sync() }
    const prev = $('[data-prev]'), next = $('[data-next]'), replay = $('[data-replay]')
    const sync = () => { if (prev) prev.disabled = active <= 0; if (next) next.disabled = active >= evs.length - 1 }
    const play = () => {
      stop(); go(0)
      if (reduce) return go(evs.length - 1)                  // reduced motion: no autoplay, show the end state
      timer = setInterval(() => { if (active >= evs.length - 1) return stop(); go(active + 1) }, 1500)
    }
    if (prev) prev.addEventListener('click', () => { stop(); go(active - 1) })
    if (next) next.addEventListener('click', () => { stop(); go(active + 1) })
    if (replay) replay.addEventListener('click', play)
    evs.forEach((ev, i) => $('button', ev).addEventListener('click', () => { stop(); go(i) }))

    const layout = () => { lanes.classList.toggle('is-timeline', wide.matches); draw(); render() }
    layout(); sync()
    wide.addEventListener('change', layout)
    if ('ResizeObserver' in window) new ResizeObserver(() => { draw() }).observe(lanes)
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(draw)

    if (!reduce && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        if (!wide.matches) return                              // on a phone the list stays where the reader put it
        play()
      }, { threshold: 0.5 })
      io.observe(lanes)
    }
  }

  // ── 3a. the pilot inquiry form: opens a dialog and posts the inquiry straight to the NexLoom mailbox ─
  const dlg = $('#pilot-dialog')
  if (dlg && typeof dlg.showModal === 'function') {
    const TO = 'dealiseasyai@gmail.com'
    const views = { form: $('[data-form-view]', dlg), sent: $('[data-sent-view]', dlg), fail: $('[data-fail-view]', dlg) }
    const form = $('[data-pilot-form]', dlg), err = $('[data-error]', dlg), btn = $('[data-submit]', dlg)
    const show = (name) => Object.entries(views).forEach(([k, el]) => { el.hidden = k !== name })
    let body = ''
    $$('[data-pilot]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); err.hidden = true; show('form'); dlg.showModal() }))
    $$('[data-close]', dlg).forEach((b) => b.addEventListener('click', () => dlg.close()))
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close() })           // a click on the backdrop
    $('[data-retry]', dlg).addEventListener('click', () => show('form'))
    // each message says what to do, sits under its field, and goes away as soon as the field is right
    const SAY = { name: 'Enter your name.', email: 'Enter a work email, like name@company.com.', phone: 'Use digits, spaces and + ( ) - only, at least 7.', size: 'Choose your company size.', problem: 'Tell us in a line what you want to solve.' }
    const fields = Object.keys(SAY).map((k) => form.elements[k])
    const check = (f) => {
      const ok = f.checkValidity() && (!f.required || f.value.trim() !== ''), p = doc.getElementById(f.getAttribute('aria-describedby'))
      p.hidden = ok; p.textContent = ok ? '' : SAY[f.name]
      if (ok) f.removeAttribute('aria-invalid'); else f.setAttribute('aria-invalid', 'true')
      return ok
    }
    fields.forEach((f) => {
      f.addEventListener('blur', () => { if (f.value) check(f) })
      f.addEventListener('input', () => { if (f.hasAttribute('aria-invalid')) check(f) })
    })
    form.addEventListener('submit', async (e) => {
      e.preventDefault()
      const wrong = fields.filter((f) => !check(f))
      if (wrong.length) return wrong[0].focus()
      const v = Object.fromEntries(new FormData(form))
      if (v._honey) return                                                                // a bot filled the hidden field
      body = ['Name: ' + v.name, 'Email: ' + v.email, 'Mobile: ' + v.phone, 'Company size: ' + v.size, '', 'Business problem:', v.problem].join('\n')
      btn.disabled = true; btn.textContent = 'Sending...'; err.hidden = true
      const ctl = new AbortController()
      const timer = setTimeout(() => ctl.abort(), 20000)                                  // never hang on "Sending..."
      try {
        // Formspree endpoint: public by design (it only delivers to the mailbox it was created for)
        const res = await fetch('https://formspree.io/f/mkjbvazp', {
          method: 'POST',
          signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ _subject: 'NexLoom pilot inquiry from ' + v.name, name: v.name, email: v.email, mobile: v.phone, company_size: v.size, business_problem: v.problem }),
        })
        if (!res.ok) throw new Error('send failed')
        form.reset(); show('sent')
      } catch {
        $('[data-mailto]', dlg).href = 'mailto:' + TO + '?subject=' + encodeURIComponent('NexLoom pilot inquiry from ' + v.name) + '&body=' + encodeURIComponent(body)
        show('fail')
      } finally { clearTimeout(timer); btn.disabled = false; btn.textContent = 'Send inquiry' }
    })
  }

  // ── 3b. the control switches: an illustration, it sends nothing ────────
  const demo = $('[data-demo]')
  if (demo) {
    const rows = $$('[data-agent]', demo), kill = $('[data-kill]', demo), status = $('[data-status]', demo)
    const update = () => {
      const off = !kill.checked
      demo.classList.toggle('is-off', off)
      rows.forEach((input) => {
        input.disabled = off
        $('[data-state]', input.closest('label')).textContent = !off && input.checked ? 'Agent replies' : 'You reply'
      })
      const on = off ? 0 : rows.filter((r) => r.checked).length
      status.textContent = off
        ? 'The agent is off: you reply to every supplier.'
        : `The agent replies to ${on} of ${rows.length} suppliers.${on < rows.length ? ' You reply to the rest.' : ''}`
    }
    demo.addEventListener('change', update)
    update()
  }

  // ── 4a. the supplier tricks: the articles become the panels of a tab list ──
  const tricks = $('[data-tricks]')
  if (tricks) {
    const bar = $('[data-tabs]', tricks), panels = $$('.tk', tricks)
    bar.setAttribute('role', 'tablist')
    bar.setAttribute('aria-label', 'Supplier moves')
    const pick = (i, focus) => {
      tabs.forEach((t, n) => { t.setAttribute('aria-selected', String(n === i)); t.tabIndex = n === i ? 0 : -1 })
      panels.forEach((p, n) => { p.classList.toggle('is-on', n === i); p.classList.remove('play') })
      void panels[i].offsetWidth                                 // restart the animation when the same or another move is picked
      panels[i].classList.add('play')
      if (focus) tabs[i].focus()
    }
    const tabs = panels.map((p, i) => {
      const b = doc.createElement('button')
      b.type = 'button'; b.id = `tab-${p.id}`; b.textContent = p.dataset.tab
      b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', p.id)
      p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id); p.tabIndex = 0
      b.addEventListener('click', () => pick(i))
      b.addEventListener('keydown', (e) => {
        const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: panels.length - 1 }[e.key]
        if (to === undefined) return
        e.preventDefault(); pick((to + panels.length) % panels.length, true)
      })
      bar.append(b)
      return b
    })
    tricks.classList.add('is-tabs')
    pick(0)
  }

  // ── 4b. the savings sliders: the visitor's own numbers, nothing is sent ──
  const calc = $('[data-calc]')
  if (calc) {
    const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
    const val = (id) => Number($(id, calc).value)
    const out = (name, text) => { $(`[data-o="${name}"]`, calc).textContent = text }
    const update = () => {
      const spend = val('#c-spend') * 1e6, share = val('#c-share'), rate = val('#c-rate')
      out('spend', usd.format(spend)); out('share', share + '%'); out('rate', rate + '%')
      out('total', usd.format(spend * share / 100 * rate / 100))
      $('#c-spend', calc).setAttribute('aria-valuetext', usd.format(spend))
      $$('input', calc).forEach((r) => r.style.setProperty('--fill', (r.value - r.min) / (r.max - r.min)))
    }
    calc.addEventListener('input', update)
    calc.addEventListener('submit', (e) => e.preventDefault())
    update()
  }

  // ── 4c. arrive on scroll, once; the three test figures count up ────────
  if (!reduce && 'IntersectionObserver' in window) {
    const count = (el) => {
      const end = Number(el.dataset.count), t0 = performance.now()
      const step = (t) => {
        const k = Math.min(1, Math.max(0, (t - t0) / 900))
        el.textContent = Math.round(end * (1 - (1 - k) ** 3)).toLocaleString('en-US') + (el.dataset.suffix || '')
        if (k < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return
      io.unobserve(e.target)
      e.target.classList.add('in')
      $$('[data-count]', e.target).forEach(count)
      if (e.target === tricks) { const on = $('.tk.is-on', tricks); on.classList.remove('play'); void on.offsetWidth; on.classList.add('play') }
    }), { threshold: 0.15 })
    $$('.sec-head, .stats, .points, .steps, .pipe, .tested, .calc, .demo, .faq-list, [data-tricks]').forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return   // already on the screen: leave it
      el.classList.add('rv'); io.observe(el)
    })
  }
})()
