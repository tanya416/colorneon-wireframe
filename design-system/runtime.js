/* Share the same component rules with the isolated sections of the wireframe. */
window.ColorNeonDesign = (() => {
  const url = new URL('components.css', document.currentScript.src);
  const roots = new Set();

  /* ---- Lucide icons in place of typed characters (9 December 2026) ---- */
  const ICONS = {
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'arrow-up-right': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'star': '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>'
  };
  const GLYPHS = {'→':'arrow-right','↗':'arrow-up-right','←':'arrow-left','‹':'chevron-left','›':'chevron-right','×':'x','✕':'x','✖':'x','★':'star'};
  const BUTTON_ONLY = {'<':'chevron-left','>':'chevron-right'};
  const LABELS = {'arrow-left':'Précédent','chevron-left':'Précédent','arrow-right':'Suivant','chevron-right':'Suivant','x':'Fermer'};
  const SKIP = 'script,style,textarea,select,option,svg,code,pre,[contenteditable],.cn-controls,#cn-preview-toggle';

  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'lucide lucide-' + name + ' cn-glyph cn-glyph-' + name);
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.5');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.innerHTML = ICONS[name];
    return svg;
  }

  function labelIfAlone(el, name) {
    const control = el.closest('button,a,[role="button"]');
    if (!control || !LABELS[name]) return;
    if (control.textContent.trim()) return;
    if (control.hasAttribute('aria-label') || control.hasAttribute('aria-labelledby')) return;
    control.setAttribute('aria-label', control.getAttribute('title') || LABELS[name]);
  }

  function swapText(node) {
    const parent = node.parentElement;
    if (!parent || parent.closest(SKIP)) return;
    const text = node.nodeValue;
    const trimmed = text.trim();
    if (!trimmed) return;
    // A carousel button typed with < or >.
    if (BUTTON_ONLY[trimmed] && parent.closest('button,[role="button"]')) {
      const name = BUTTON_ONLY[trimmed];
      node.replaceWith(icon(name));
      labelIfAlone(parent, name);
      return;
    }
    // Only icon characters (one arrow, a row of stars, or a pair such as ‹›).
    const chars = [...trimmed];
    if (chars.every(ch => GLYPHS[ch])) {
      const frag = document.createDocumentFragment();
      chars.forEach(ch => frag.append(icon(GLYPHS[ch])));
      node.replaceWith(frag);
      labelIfAlone(parent, GLYPHS[chars[0]]);
      return;
    }
    // A label that ends or starts with an icon, for example "Toutes les collections →" or "Fermer ×".
    const end = text.match(/^([\s\S]*\S)\s+([→↗←×✕])\s*$/);
    if (end) {
      node.nodeValue = end[1] + ' ';
      node.after(icon(GLYPHS[end[2]]));
      return;
    }
    const start = text.match(/^\s*([←])\s+([\s\S]*)$/);
    if (start) {
      node.nodeValue = ' ' + start[2];
      node.before(icon(GLYPHS[start[1]]));
    }
  }

  function swapIcons(scope) {
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode: n => /[→↗←‹›×✕✖★<>]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const found = [];
    while (walker.nextNode()) found.push(walker.currentNode);
    found.forEach(swapText);
  }

  /* ---- Nothing under 12px: mark what the page styles still render smaller ---- */
  function hasOwnText(el) {
    for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) return true;
    return false;
  }
  function markSmall(scope) {
    const list = [];
    if (scope.nodeType === 1) list.push(scope);
    scope.querySelectorAll('*').forEach(el => list.push(el));
    const small = list.filter(el => !el.closest('script,style,svg') && hasOwnText(el) && parseFloat(getComputedStyle(el).fontSize) < 12);
    small.forEach(el => el.classList.add('cn-min-text'));
  }
  function remarkAll() {
    for (const root of roots) {
      root.querySelectorAll('.cn-min-text').forEach(el => el.classList.remove('cn-min-text'));
    }
    for (const root of roots) markSmall(root);
  }

  /* ---- Watch the page and every isolated section ---- */
  let pending = new Set(), scheduled = false;
  function flush() {
    scheduled = false;
    const scopes = [...pending]; pending = new Set();
    scopes.forEach(scope => { if (scope.isConnected !== false) { swapIcons(scope); } });
    scopes.forEach(scope => { if (scope.isConnected !== false && scope.querySelectorAll) markSmall(scope); });
  }
  function queue(scope) {
    pending.add(scope);
    if (!scheduled) { scheduled = true; requestAnimationFrame(flush); }
  }
  function watch(root) {
    if (roots.has(root)) return;
    roots.add(root);
    new MutationObserver(records => {
      for (const r of records) {
        if (r.type === 'characterData') { if (r.target.parentElement) queue(r.target.parentElement); }
        else r.addedNodes.forEach(n => { if (n.nodeType === 1) queue(n); else if (n.nodeType === 3 && n.parentElement) queue(n.parentElement); });
      }
    }).observe(root, {childList: true, subtree: true, characterData: true});
    queue(root);
  }

  function shadow(host, options) {
    const root = host.attachShadow(options);
    watch(root);
    // The renderer sets innerHTML immediately after creating its root.
    queueMicrotask(() => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url.href;
      link.addEventListener('load', () => { root.querySelectorAll('.cn-min-text').forEach(el => el.classList.remove('cn-min-text')); markSmall(root); });
      root.append(link);
    });
    return root;
  }

  /* ---- Header G (9 December 2026): .cn-header-stuck on <html> once the header is stuck at the top ---- */
  let headerTick = false;
  function headerState() {
    headerTick = false;
    const mast = document.querySelector('.cn-sticky-dock .cn-mast');
    const stuck = !!mast && window.scrollY > 0 && mast.getBoundingClientRect().top <= 0.5;
    document.documentElement.classList.toggle('cn-header-stuck', stuck);
  }
  addEventListener('scroll', () => { if (!headerTick) { headerTick = true; requestAnimationFrame(headerState); } }, {passive: true});
  addEventListener('resize', headerState);
  addEventListener('DOMContentLoaded', headerState);
  addEventListener('load', headerState);

  /* WhatsApp button at the bottom right of every page (10 Dec 2026). Same number as the footer link.
     Remove: delete this block and the ".cn-whatsapp-float" rules in components.css. */
  const addWhatsApp = () => {
    if (!document.body || document.querySelector('.cn-whatsapp-float')) return;
    const link = document.createElement('a');
    link.className = 'cn-whatsapp-float';
    link.href = 'https://wa.me/33744425510';
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute('aria-label', 'WhatsApp');
    link.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>';
    document.body.appendChild(link);
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', addWhatsApp); else addWhatsApp();

  /* Breadcrumb closer to the header (10 Dec 2026, Lea): its first line sits 24 px under the header on desktop, 16 px on phone,
     and moves 8 px right on desktop (6 px on phone); its home icon then lines up with the En savoir plus pages. Pages differ, so the gap is measured. The content below moves up with it.
     Remove: delete this block. */
  const placeCrumbs = () => {
    const mast = document.querySelector('.cn-sticky-dock .cn-mast');
    if (!mast) return;
    const phone = innerWidth < 768;
    const offer = document.querySelector('.cn-sticky-dock > .cn-offer');
    const headerBottom = (offer && offer.getClientRects().length ? offer.getBoundingClientRect().height : 0) + mast.getBoundingClientRect().height;
    const navs = [];
    const find = root => root.querySelectorAll('nav.cn-breadcrumbs, *').forEach(e => { if (e.matches('nav.cn-breadcrumbs')) navs.push(e); if (e.shadowRoot) find(e.shadowRoot); });
    find(document);
    navs.forEach(nav => {
      if (!nav.getClientRects().length) return;
      nav.style.removeProperty('margin-top'); nav.style.removeProperty('left');
      const first = nav.querySelector('a,span,li') || nav;
      const top = first.getBoundingClientRect().top + scrollY;
      const delta = top - (headerBottom + (phone ? 16 : 24));
      if (delta > 0) nav.style.setProperty('margin-top', (parseFloat(getComputedStyle(nav).marginTop) - delta) + 'px', 'important');
      nav.style.setProperty('position', 'relative', 'important');
      nav.style.setProperty('left', (phone ? 6 : 8) + 'px', 'important');
      /* Same left position as the En savoir plus pages (e.g. Questions fréquentes): home icon at 48 px on desktop, 30 px on phone (10 Dec 2026, Lea). */
      const icon = nav.querySelector('a svg') || first;
      let want = phone ? 30 : (innerWidth >= 1200 ? 48 : null);
      /* Opt-in, one page only for now (11 Dec 2026, Lea): a page whose breadcrumb sets --cn-crumb-align:logo lines the home icon's visible
         glyph up with the logo's visible left edge on desktop (the logo PNG has 15% empty space on its left; the Lucide house starts 3/24 into its box).
         Phone keeps 30 px because the logo is centred there. Other pages are unchanged. Remove: delete these lines. */
      const logoImg = mast.querySelector('.cn-brand .cn-logo-art img');
      if (!phone && logoImg && getComputedStyle(nav).getPropertyValue('--cn-crumb-align').trim() === 'logo') {
        const lr = logoImg.getBoundingClientRect(), ir = icon.getBoundingClientRect();
        want = Math.round(lr.left + lr.width * 0.15 - ir.width * 3 / 24);
      }
      if (want !== null) nav.style.setProperty('left', ((phone ? 6 : 8) + want - Math.round(icon.getBoundingClientRect().left)) + 'px', 'important');
    });
  };
  let crumbTimer;
  const queueCrumbs = () => { clearTimeout(crumbTimer); crumbTimer = setTimeout(placeCrumbs, 120); };
  addEventListener('load', () => { placeCrumbs(); setTimeout(placeCrumbs, 600); });
  addEventListener('resize', queueCrumbs);
  if (document.fonts) document.fonts.ready.then(queueCrumbs);

  watch(document);
  addEventListener('load', remarkAll);
  let resizeTimer;
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(remarkAll, 200); });

  return { shadow };
})();
