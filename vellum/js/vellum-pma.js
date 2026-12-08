// Vellum enhancer for phpMyAdmin: ink ripples, menubar height for sticky headers, light/dark/auto switch.
// Loaded by config.header.inc.php; does nothing under another theme.
import { attachRipple, rippleOf, setTheme } from './vellum.js'

const RIPPLE_HOSTS = [
  'button.btn', 'a.btn', 'label.btn',
  '#topmenu .nav-link', '.nav-tabs .nav-link', '.dropdown-item', '.list-group-item-action', '.page-link',
  '#navipanellinks a', '.pma_quick_warp .drop_button', '#pma_console .toolbar .button', '#pma_console .switch_button',
  '.pv-scheme',
].join(', ')
const INPUT_BUTTONS = 'input.btn:is([type=submit], [type=button], [type=reset])'
const CIRCLES = '#navipanellinks a, .pv-scheme, .searchClauseClear'
const SCHEMES = ['dark', 'light', 'auto']
const SCHEME_ICONS = {
  auto: 'M12 22c5.52 0 10-4.48 10-10S17.52 2 12 2 2 6.48 2 12s4.48 10 10 10zm1-17.93c3.94.49 7 3.85 7 7.93s-3.05 7.44-7 7.93V4.07z',
  light: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM2 13h2a1 1 0 0 0 0-2H2a1 1 0 0 0 0 2zm18 0h2a1 1 0 0 0 0-2h-2a1 1 0 0 0 0 2zM11 2v2a1 1 0 0 0 2 0V2a1 1 0 0 0-2 0zm0 18v2a1 1 0 0 0 2 0v-2a1 1 0 0 0-2 0zM5.99 4.58a1 1 0 0 0-1.41 1.41l1.06 1.06a1 1 0 0 0 1.41-1.41L5.99 4.58zm12.37 12.37a1 1 0 0 0-1.41 1.41l1.06 1.06a1 1 0 0 0 1.41-1.41l-1.06-1.06zm1.06-10.96a1 1 0 0 0-1.41-1.41l-1.06 1.06a1 1 0 0 0 1.41 1.41l1.06-1.06zM7.05 18.36a1 1 0 0 0-1.41-1.41l-1.06 1.06a1 1 0 0 0 1.41 1.41l1.06-1.06z',
  dark: 'M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.39 5.39 0 0 1-4.4 2.26 5.4 5.4 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z',
}

const themeActive = () => !!document.querySelector('link[rel=stylesheet][href*="/vellum/css/theme"]')

function rippleOn(host) {
  if (rippleOf(host)) return
  host.querySelectorAll(':scope > .v-ripple').forEach((stale) => stale.remove())
  attachRipple(host, { center: host.matches(CIRCLES), circle: host.matches(CIRCLES) })
}

// <input> buttons cannot hold the ripple element: it is drawn in a fixed host laid over the input on each press.
const inputHosts = new WeakMap()
function rippleOverInput(input) {
  if (inputHosts.has(input)) return
  const host = document.createElement('span')
  host.className = 'pv-ripple-host'
  const place = () => {
    const r = input.getBoundingClientRect(), style = getComputedStyle(input)
    Object.assign(host.style, {
      top: r.top + 'px', left: r.left + 'px', width: r.width + 'px', height: r.height + 'px',
      borderRadius: style.borderRadius, color: style.color,
    })
  }
  input.addEventListener('pointerdown', place)
  input.addEventListener('keydown', place)
  document.body.append(host)
  attachRipple(host, {}, input)
  inputHosts.set(input, host)
}

function enhance(root) {
  if (root.nodeType !== 1) return
  if (root.matches(RIPPLE_HOSTS)) rippleOn(root)
  root.querySelectorAll(RIPPLE_HOSTS).forEach(rippleOn)
  if (root.matches(INPUT_BUTTONS)) rippleOverInput(root)
  root.querySelectorAll(INPUT_BUTTONS).forEach(rippleOverInput)
}

function trackMenubarHeight() {
  const menubar = document.getElementById('floating_menubar')
  if (!menubar) return
  new ResizeObserver(([entry]) => {
    document.documentElement.style.setProperty('--pv-menubar-h', entry.borderBoxSize[0].blockSize + 'px')
  }).observe(menubar)
}

function schemeSwitch() {
  const icons = document.getElementById('page_nav_icons')
  if (!icons) return
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'pv-scheme'
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path/></svg>'
  const show = (scheme) => {
    button.querySelector('path').setAttribute('d', SCHEME_ICONS[scheme])
    button.title = `Color scheme: ${scheme} (click to change)`
    button.setAttribute('aria-label', button.title)
  }
  // The theme's own default (dark or auto) is the scheme without a data-theme attribute.
  const fallback = getComputedStyle(document.documentElement).getPropertyValue('--pv-scheme-default').trim() || 'auto'
  let scheme = localStorage.getItem('pv-scheme') || fallback
  show(scheme)
  button.addEventListener('click', () => {
    scheme = SCHEMES[(SCHEMES.indexOf(scheme) + 1) % SCHEMES.length]
    if (scheme === fallback) localStorage.removeItem('pv-scheme')
    else localStorage.setItem('pv-scheme', scheme)
    setTheme(scheme === fallback ? null : scheme)
    show(scheme)
  })
  icons.prepend(button)
}

if (themeActive()) {
  schemeSwitch()
  trackMenubarHeight()
  enhance(document.body)
  new MutationObserver((records) => {
    for (const record of records) record.addedNodes.forEach(enhance)
  }).observe(document.body, { childList: true, subtree: true })
}
