// Scroll reveal
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Waveform bars behind the mission section: random timing so the bars don't move in lockstep
document.querySelector('.wave').innerHTML = Array.from({ length: 48 }, () =>
  `<i style="animation-delay:-${(Math.random() * 2.4).toFixed(2)}s;animation-duration:${(1.6 + Math.random() * 1.6).toFixed(2)}s"></i>`).join('');

// Booking form → existing Flask endpoint (backend/app.py)
const form = document.getElementById('bookingForm'), statusEl = document.getElementById('status');
form.addEventListener('submit', async e => {
  e.preventDefault();
  statusEl.textContent = 'Sending…';
  const f = form.elements;
  const payload = {
    name: f.name.value, email: f.email.value,
    subject: `Booking enquiry: ${f.event.value}${f.date.value ? ' on ' + f.date.value : ''}`,
    message: f.message.value,
  };
  try {
    const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (res.ok) { statusEl.textContent = 'Enquiry sent. Team JI will be in touch shortly.'; form.reset(); return; }
    const out = await res.json().catch(() => null);
    if (out && out.error) { statusEl.textContent = 'Error: ' + out.error; return; }
  } catch {}
  // No backend (e.g. GitHub Pages demo): hand the enquiry to the visitor's email app instead.
  location.href = `mailto:info@jeffreyiqbal.com?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(`${payload.message}\n\n${payload.name} <${payload.email}>`)}`;
  statusEl.textContent = 'Opening your email app to send this enquiry…';
});

// Music player: plays Jeffrey's singles from his YouTube channel right on the page.
// If YouTube can't load (blocked network or preview sandbox), the song links simply open YouTube.
const playlist = [...new Map([...document.querySelectorAll('[data-yt]')].map(a => [a.dataset.yt, a.dataset.title])).entries()].map(([id, title]) => ({ id, title }));
const dock = document.getElementById('dock'), dPlay = document.getElementById('dPlay'), dTitle = document.getElementById('dTitle'), dState = document.getElementById('dState');
let yt = null, ytReady = false, apiReady = false, blocked = false, cur = 0, pending = null;

function mark() {
  document.querySelectorAll('.tracks [data-yt]').forEach(a => a.classList.toggle('on', a.dataset.yt === playlist[cur].id));
  dTitle.textContent = playlist[cur].title;
}
function makePlayer(id) {
  yt = new YT.Player('ytPlayer', {
    host: 'https://www.youtube-nocookie.com', videoId: id,
    playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1 },
    events: {
      onReady: () => { ytReady = true; yt.playVideo(); },
      onStateChange: e => {
        const S = YT.PlayerState;
        if (e.data === S.PLAYING) { dPlay.textContent = '❚❚'; dPlay.setAttribute('aria-label', 'Pause'); dState.textContent = 'Now playing'; }
        else if (e.data === S.PAUSED) { dPlay.textContent = '▶'; dPlay.setAttribute('aria-label', 'Play'); dState.textContent = 'Paused'; }
        else if (e.data === S.ENDED) play(cur + 1);
      },
      onError: () => { dState.textContent = 'Unavailable here · skipping'; setTimeout(() => play(cur + 1), 1500); }
    }
  });
}
function play(i) {
  cur = (i + playlist.length) % playlist.length; mark();
  dock.classList.add('open'); dState.textContent = 'Loading…';
  if (ytReady) yt.loadVideoById(playlist[cur].id);
  else if (apiReady && !yt) makePlayer(playlist[cur].id);
  else pending = playlist[cur].id;
}
window.onYouTubeIframeAPIReady = () => { apiReady = true; if (pending) makePlayer(pending); };
const api = document.createElement('script');
api.src = 'https://www.youtube.com/iframe_api';
api.onerror = () => { blocked = true; dock.hidden = true; };
document.head.appendChild(api);

document.addEventListener('click', e => {
  const a = e.target.closest('[data-yt]');
  if (!a || blocked) return;   // blocked: let the link open YouTube
  e.preventDefault();
  play(playlist.findIndex(t => t.id === a.dataset.yt));
});
dPlay.addEventListener('click', () => {
  if (!ytReady) return play(cur);
  dock.classList.add('open');
  yt.getPlayerState() === YT.PlayerState.PLAYING ? yt.pauseVideo() : yt.playVideo();
});
document.getElementById('dNext').addEventListener('click', () => play(cur + 1));
document.getElementById('dPrev').addEventListener('click', () => play(cur - 1));
document.getElementById('dClose').addEventListener('click', () => { if (ytReady) yt.pauseVideo(); dock.classList.remove('open'); });
mark();

// Apple Music: one player with Jeffrey's full catalogue. Clicking a song loads it in the same embed.
const APPLE_SONGS = [
  ['Dulhan Jam (feat. Purnash)', 1878653401, 1878653402, 2026, '3:14'],
  ['Dil’Spresso (feat. Purnash)', 1828250451, 1828250455, 2025, '2:11'],
  ['Aditi', 1736049737, 1736049738, 2024, '1:49'],
  ['I Swear / Rabta', 1725594004, 1725594005, 2024, '2:14'],
  ['Move (Mansheel Gujral feat. Jeffrey Iqbal)', 1772827331, 1772827332, 2024, '2:55'],
  ['Chaap Tilak (I Like Me Better)', 1842674193, 1842674194, 2020, '3:10'],
  ['Sukoon', 1842054125, 1842054126, 2020, '4:59'],
  ['Girls Like You / Tere Bina (feat. Purnash)', 1698374389, 1698374392, 2019, '3:06'],
  ['Noor E Khuda (Jammin’)', 1466226069, 1466226156, 2019, '5:31'],
  ['Mitwa (Jammin’)', 1466226069, 1466226159, 2019, '7:29'],
  ['Main Aisa Kyon Hoon (Jammin’)', 1466226069, 1466226154, 2019, '6:00'],
  ['Ek Saaya', 1848636793, 1848636794, 2019, '3:29'],
  ['Pehla Nasha (Let Me Love You) (feat. Kilogram)', 1849656748, 1849656753, 2019, '3:50'],
  ['Savage Medley', 1741095003, 1741095004, 2018, '4:32'],
  ['Aaj Jaane Ki Zid (Perfect)', 1849908811, 1849908812, 2018, '3:25'],
  ['Rashke Qamar (Attention)', 1849862333, 1849862334, 2017, '3:17'],
  ['Baalam', 1848755125, 1848755126, 2014, '3:44'],
  ['Rubaru', 586384721, 586385093, 2012, '3:56'],
  ['Hosh (feat. Hanif)', 561702593, 561702607, 2012, '4:08'],
];
const appleBox = document.querySelector('.apple-box');
if (appleBox) {
  const songSrc = s => `https://embed.music.apple.com/us/album/${s[1]}?i=${s[2]}`;
  appleBox.innerHTML = `
    <div class="am-head"><span class="tag">Apple Music</span><span class="tag am-count">${APPLE_SONGS.length} songs</span></div>
    <iframe title="Jeffrey Iqbal on Apple Music" id="appleEmbed" src="${songSrc(APPLE_SONGS[0])}" height="175" loading="lazy" allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write" sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"></iframe>
    <ol class="am-list">${APPLE_SONGS.map((s, i) => `<li><button type="button" data-i="${i}"${i ? '' : ' class="on"'}><span class="am-n">${String(i + 1).padStart(2, '0')}</span><span class="am-t">${s[0]}</span><span class="am-y">${s[3]}</span><span class="am-d">${s[4]}</span></button></li>`).join('')}</ol>`;
  const embed = appleBox.querySelector('iframe');
  appleBox.querySelector('.am-list').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    appleBox.querySelectorAll('.am-list button').forEach(x => x.classList.toggle('on', x === b));
    const y = scrollY;   // the Apple embed can pull the page when it loads: hold the visitor's place
    const hold = () => scrollTo({ top: y, behavior: 'instant' });
    embed.addEventListener('load', () => { hold(); setTimeout(hold, 300); setTimeout(hold, 900); }, { once: true });
    embed.src = songSrc(APPLE_SONGS[+b.dataset.i]);
  });
}
