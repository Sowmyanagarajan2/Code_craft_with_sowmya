// ---------- Security: refuse to run inside someone else's frame (clickjacking) ----------
try { if (window.top !== window.self) window.top.location = window.self.location; } catch (e) {}

// ---------- Hide logo images gracefully if logo.png is missing (CSP-safe, no inline handlers) ----------
document.querySelectorAll('img.logo').forEach(img => img.addEventListener('error', () => { img.style.display = 'none'; }));
document.querySelectorAll('img.hero-logo').forEach(img => img.addEventListener('error', () => { img.style.display = 'none'; }));

// ---------- Theme toggle ----------
const root = document.documentElement;
try {
  const saved = localStorage.getItem('theme');
  if (saved) root.setAttribute('data-theme', saved);
  else if (window.matchMedia('(prefers-color-scheme: dark)').matches) root.setAttribute('data-theme', 'dark');
} catch (e) {}
document.getElementById('themeBtn').addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  try { localStorage.setItem('theme', next); } catch (e) {}
});

// ---------- Tabs ----------
document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tabpanel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

// ---------- Checklist progress (resume section) + persistence ----------
const boxes = document.querySelectorAll('input[type="checkbox"][data-k]');
let store = {};
try { store = JSON.parse(localStorage.getItem('checks') || '{}'); } catch (e) {}

const resumeBoxes = [...boxes].filter(b => /^(r|q)\d/.test(b.dataset.k));
function updateProgress() {
  const done = resumeBoxes.filter(b => b.checked).length;
  const pct = Math.round((done / resumeBoxes.length) * 100);
  document.getElementById('bar').style.width = pct + '%';
  document.getElementById('pct').textContent = pct + '%';
}
boxes.forEach(b => {
  b.checked = !!store[b.dataset.k];
  b.addEventListener('change', () => {
    store[b.dataset.k] = b.checked;
    try { localStorage.setItem('checks', JSON.stringify(store)); } catch (e) {}
    updateProgress();
  });
});
updateProgress();

// ---------- Bullet checker ----------
const strongVerbs = ['built','developed','designed','implemented','created','deployed','optimized','reduced','improved','automated','led','launched','integrated','engineered','architected','analyzed','trained','fine-tuned','evaluated','migrated','scaled','shipped','refactored','tested'];
const weakPhrases = ['worked on','responsible for','helped with','helped in','involved in','participated in','familiar with','knowledge of','various','some ','etc','hardworking','team player'];
const techWords = ['python','javascript','typescript','react','node','fastapi','flask','django','sql','postgres','mongodb','docker','kubernetes','aws','gcp','azure','git','langchain','llamaindex','faiss','chroma','pgvector','pinecone','rag','llm','openai','anthropic','claude','gpt','hugging face','huggingface','pytorch','tensorflow','embedding','vector','api','github actions','redis','pandas','numpy','scikit'];

function checkBullet() {
  const raw = document.getElementById('bulletInput').value.trim();
  const out = document.getElementById('result');
  if (!raw) { out.innerHTML = '<p>Please paste a bullet first.</p>'; return; }
  const t = raw.toLowerCase();
  const checks = [];

  const firstWord = t.replace(/^[-•*\s]+/, '').split(/\s+/)[0];
  const hasVerb = strongVerbs.includes(firstWord);
  checks.push([hasVerb, hasVerb ? 'Starts with a strong action verb ("' + firstWord + '").' : 'Start with a strong action verb such as Built, Designed, Deployed, Reduced.']);

  const hasNum = /\d/.test(t);
  checks.push([hasNum, hasNum ? 'Includes a number or metric. Make sure you can defend it.' : 'Add a real number: users, documents, accuracy, latency, cost, time saved, test coverage.']);

  const found = techWords.filter(w => t.includes(w));
  const hasTech = found.length > 0;
  checks.push([hasTech, hasTech ? 'Mentions technologies (' + found.slice(0, 4).join(', ') + ').' : 'Name the tools or technologies you used.']);

  const weak = weakPhrases.filter(w => t.includes(w));
  checks.push([weak.length === 0, weak.length === 0 ? 'No weak or vague phrases found.' : 'Replace vague phrases: ' + weak.map(w => '"' + w.trim() + '"').join(', ') + '.']);

  const words = raw.split(/\s+/).length;
  const lenOk = words >= 10 && words <= 32;
  checks.push([lenOk, lenOk ? 'Good length (' + words + ' words).' : 'Aim for 10–32 words (' + words + ' now). One or two lines on a resume.']);

  const score = checks.filter(c => c[0]).length;
  const label = score === 5 ? 'Excellent' : score >= 3 ? 'Getting there' : 'Needs work';
  out.innerHTML = '<div class="score">' + score + '/5 · ' + label + '</div><ul>' +
    checks.map(c => '<li class="' + (c[0] ? 'ok' : 'no') + '">' + (c[0] ? '✅ ' : '⚠️ ') + escapeHtml(c[1]) + '</li>').join('') + '</ul>';
}
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
document.getElementById('checkBtn').addEventListener('click', checkBullet);
