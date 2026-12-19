/* NexLoom review site: the only script. No libraries, no network calls.
   1. the hero lattice weaves itself inside the frame of "your rules"
   2. the governance timeline: four lanes, eight steps, click any step (it plays once when it scrolls into view)
   3. the control switches (an illustration), section reveals, the active nav link and the progress thread
   Content first: without this file the page is complete, the timeline is a plain list and the diagram shows its finished state. */
(() => {
  const doc = document
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const $ = (sel, root = doc) => root.querySelector(sel)
  const $$ = (sel, root = doc) => Array.from(root.querySelectorAll(sel))

  // ── 1. the hero lattice ────────────────────────────────────────────────
  const hero = $('.hero-loom')
  if (hero) {
    const set = (n) => $$('[data-s]', hero).forEach((el) => el.classList.toggle('on', Number(el.dataset.s) <= n))
    if (reduce) set(3)
    else {
      set(-1)
      ;[0, 1, 2, 3].forEach((n) => setTimeout(() => set(n), 250 + n * 1000))
      setTimeout(() => hero.classList.add('is-live'), 4400)       // then it keeps working, in a loop
    }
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

  // ── the pilot inquiry form: opens a dialog and posts the inquiry straight to the NexLoom mailbox ─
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
    form.addEventListener('submit', async (e) => {
      e.preventDefault()
      const v = Object.fromEntries(new FormData(form))
      if (v._honey) return                                                                // a bot filled the hidden field
      body = ['Name: ' + v.name, 'Email: ' + v.email, 'Mobile: ' + v.phone, 'Company size: ' + v.size, '', 'Business problem:', v.problem].join('\n')
      btn.disabled = true; btn.textContent = 'Sending...'; err.hidden = true
      const ctl = new AbortController()
      const timer = setTimeout(() => ctl.abort(), 20000)                                  // never hang on "Sending..."
      try {
        // Web3Forms access key: public by design (it only allows sending to the mailbox it was created for)
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: '0c86b515-82c9-46f6-a6b1-70353e8b0199', subject: 'NexLoom pilot inquiry from ' + v.name, from_name: 'NexLoom website', name: v.name, email: v.email, mobile: v.phone, company_size: v.size, business_problem: v.problem }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok || data.success !== true) throw new Error('send failed')
        form.reset(); show('sent')
      } catch {
        $('[data-mailto]', dlg).href = 'mailto:' + TO + '?subject=' + encodeURIComponent('NexLoom pilot inquiry from ' + v.name) + '&body=' + encodeURIComponent(body)
        show('fail')
      } finally { clearTimeout(timer); btn.disabled = false; btn.textContent = 'Send inquiry' }
    })
  }

  // ── 3. the control switches: an illustration, it sends nothing ─────────
  const demo = $('[data-demo]')
  if (demo) {
    const rows = $$('[data-agent]', demo)
    const kill = $('[data-kill]', demo)
    const status = $('[data-status]', demo)
    const update = () => {
      const off = !kill.checked
      demo.classList.toggle('is-killed', off)
      rows.forEach((input) => {
        input.disabled = off
        $('[data-state-text]', input.closest('label')).textContent = !off && input.checked ? 'Agent replies' : 'You reply'
      })
      const on = off ? 0 : rows.filter((r) => r.checked).length
      status.textContent = off
        ? 'Kill switch is off: the whole conversation is manual and you reply to every supplier.'
        : `The agent replies to ${on} of ${rows.length} suppliers.${on < rows.length ? ' You reply to the rest.' : ''}`
    }
    demo.addEventListener('change', update)
    update()
  }

  // ── reveals, nav and progress ──────────────────────────────────────────
  const reveals = $$('.reveal')
  const showAll = () => reveals.forEach((el) => el.classList.add('in'))
  if (reduce || !('IntersectionObserver' in window)) showAll()
  else {
    reveals.forEach((el) => {
      const siblings = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'))
      el.style.setProperty('--i', String(Math.max(0, siblings.indexOf(el))))
    })
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
    reveals.forEach((el) => io.observe(el))
    setTimeout(showAll, 4000)                     // a failsafe: never leave content hidden
  }

  const links = $$('.nav-links a')
  if ('IntersectionObserver' in window) {
    const sections = links.map((a) => $(a.getAttribute('href'))).filter(Boolean)
    const nav = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        links.forEach((a) => (a.getAttribute('href') === `#${e.target.id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
      })
    }, { rootMargin: '-40% 0px -55% 0px' })
    sections.forEach((s) => nav.observe(s))
  }

  const root = doc.documentElement
  let ticking = false
  const progress = () => {
    ticking = false
    const max = root.scrollHeight - innerHeight
    root.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : '0')
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(progress) } }, { passive: true })
  progress()
})()
