/* About page: booking and client stories */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const C = window.MTM_CONFIG || {};
  const bb = $('#bookBox');
  if (bb) bb.innerHTML = C.bookingUrl
    ? `<a class="btn" href="${esc(C.bookingUrl)}" target="_blank" rel="noopener">Pick a time</a><p class="fp-note">Opens the booking calendar.</p>`
    : `<form id="bookForm" class="book-form"><label>Name<input name="name" required></label><label>Email or Instagram<input name="contact" required></label><label>What do you want help with?<textarea name="goal" required></textarea></label><label>Best days and times<input name="times" placeholder="e.g. weekday evenings"></label><button class="btn" type="submit">Request a call</button></form>`;
  const bf = $('#bookForm');
  if (bf) bf.addEventListener('submit', async e => { e.preventDefault(); const f = Object.fromEntries(new FormData(bf)); const r = await window.MTM.send('Free call request', f); bf.reset(); window.MTM.toast(r.via === 'form' ? 'Request sent. I\'ll message you to set a time.' : 'Your details are copied. Paste them into the Instagram chat that just opened.'); });
  const list = $('#stories-list'), T = C.testimonials || [];
  if (list) list.innerHTML = T.length ? T.map(t => `<figure class="story"><blockquote>${esc(t.text)}</blockquote>${t.result ? `<p class="story-res">${esc(t.result)}</p>` : ''}<figcaption>${esc(t.name)}</figcaption></figure>`).join('')
    : `<p class="stories-empty">Client stories will appear here once they\'re shared. No made-up reviews, ever.</p>`;
  const sf = $('#storyForm');
  if (sf) sf.addEventListener('submit', async e => { e.preventDefault(); const f = Object.fromEntries(new FormData(sf)); delete f.ok; const r = await window.MTM.send('Client story', f); sf.reset(); window.MTM.toast(r.via === 'form' ? 'Thank you. Your story was sent.' : 'Copied. Paste it into the Instagram chat that just opened.'); });
})();
