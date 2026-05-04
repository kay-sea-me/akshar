// ── DATA ──────────────────────────────────────────────
const TUTOR_PASSWORD = "akshar2024";
const CLASS_CODE = "AKSHAR2024";

const VOCAB = [
  { hindi:"नमस्ते", roman:"Namaste", meaning:"Hello / Goodbye", emoji:"🙏" },
  { hindi:"आप कैसे हैं?", roman:"Aap kaise hain?", meaning:"How are you?", emoji:"😊" },
  { hindi:"मैं ठीक हूँ", roman:"Main theek hoon", meaning:"I am fine", emoji:"👍" },
  { hindi:"मेरा नाम है", roman:"Mera naam hai", meaning:"My name is...", emoji:"👤" },
  { hindi:"धन्यवाद", roman:"Dhanyavaad", meaning:"Thank you", emoji:"🙏" },
  { hindi:"हाँ", roman:"Haan", meaning:"Yes", emoji:"✅" },
  { hindi:"नहीं", roman:"Nahin", meaning:"No", emoji:"❌" },
  { hindi:"फिर मिलेंगे", roman:"Phir milenge", meaning:"See you again!", emoji:"👋" },
];

const LETTERS = [
  { letter:"क", roman:"ka", hint:"like 'k' in kite" },
  { letter:"ख", roman:"kha", hint:"k with a puff of air" },
  { letter:"ग", roman:"ga", hint:"like 'g' in go" },
  { letter:"घ", roman:"gha", hint:"g with a puff of air" },
  { letter:"च", roman:"cha", hint:"like 'ch' in chair" },
  { letter:"ज", roman:"ja", hint:"like 'j' in jump" },
  { letter:"त", roman:"ta", hint:"soft t, tongue on teeth" },
  { letter:"द", roman:"da", hint:"soft d, tongue on teeth" },
  { letter:"न", roman:"na", hint:"like 'n' in name" },
  { letter:"म", roman:"ma", hint:"like 'm' in mum" },
  { letter:"र", roman:"ra", hint:"soft r, like a flap" },
  { letter:"स", roman:"sa", hint:"like 's' in sun" },
];

const SOUND_Q = [
  { word:"नमस्ते", roman:"Namaste", opts:["नमस्ते","धन्यवाद","हाँ","नहीं"] },
  { word:"हाँ", roman:"Haan", opts:["नहीं","हाँ","मैं ठीक हूँ","आप कैसे हैं?"] },
  { word:"नहीं", roman:"Nahin", opts:["हाँ","नमस्ते","नहीं","धन्यवाद"] },
  { word:"धन्यवाद", roman:"Dhanyavaad", opts:["नमस्ते","फिर मिलेंगे","धन्यवाद","हाँ"] },
  { word:"क", roman:"ka", opts:["ग","क","म","र"] },
  { word:"म", roman:"ma", opts:["म","न","त","द"] },
  { word:"फिर मिलेंगे", roman:"Phir milenge", opts:["नमस्ते","फिर मिलेंगे","हाँ","नहीं"] },
  { word:"मेरा नाम है", roman:"Mera naam hai", opts:["मेरा नाम है","आप कैसे हैं?","मैं ठीक हूँ","धन्यवाद"] },
];

const QUIZ_Q = [
  { q:'What does नमस्ते mean?', opts:['Thank you','Hello / Goodbye','I am fine','See you again'], ans:1 },
  { q:'How do you say "Thank you" in Hindi?', opts:['हाँ','नहीं','धन्यवाद','नमस्ते'], ans:2 },
  { q:'What does हाँ mean?', opts:['No','Yes','Hello','Fine'], ans:1 },
  { q:'Which phrase means "I am fine"?', opts:['मैं ठीक हूँ','मेरा नाम है','आप कैसे हैं?','फिर मिलेंगे'], ans:0 },
  { q:'What sound does क make?', opts:['ga','ma','ka','sa'], ans:2 },
  { q:'How do you say "See you again"?', opts:['नमस्ते','धन्यवाद','हाँ','फिर मिलेंगे'], ans:3 },
  { q:'What does नहीं mean?', opts:['Yes','Hello','No','Thank you'], ans:2 },
  { q:'Which means "How are you?"', opts:['मैं ठीक हूँ','आप कैसे हैं?','मेरा नाम है','फिर मिलेंगे'], ans:1 },
];

const BADGES = [
  { id:'namaste', emoji:'🏅', name:'First Namaste', condition: p => (p.xp||0) >= 10 },
  { id:'trace',   emoji:'✍️', name:'Trace Hero',   condition: p => (p.traceScore||0) >= 5 },
  { id:'sound',   emoji:'🎵', name:'Sound Star',   condition: p => (p.soundScore||0) >= 4 },
  { id:'word',    emoji:'📖', name:'Word Wizard',  condition: p => (p.flashKnown||0) >= 5 },
  { id:'quiz',    emoji:'🏆', name:'Quiz Champ',   condition: p => (p.quizScore||0) >= 6 },
];

const CONFETTI_COLORS = ['#FF5722','#FFD54F','#7C4DFF','#2E7D32','#1565C0','#FF8A65','#fff'];

// ── STATE ──────────────────────────────────────────────
let currentStudent = null;
let letterIdx = 0;
let soundQIdx = 0, soundScore = 0, soundAnswered = false;
let flashIdx = 0, flashKnown = 0, flashFlipped = false;
let flashDeck = [];
let quizIdx = 0, quizAnswered = false, quizSessionScore = 0;
let celebCallback = null;
let isDrawing = false, hasDrawn = false, ctx = null;

// ── STORAGE ────────────────────────────────────────────
function getStudents() {
  try { return JSON.parse(localStorage.getItem('akshar_students') || '{}'); }
  catch(e) { return {}; }
}
function saveStudents(data) { localStorage.setItem('akshar_students', JSON.stringify(data)); }

function getStudent(name) {
  return getStudents()[name.toLowerCase()] || null;
}
function saveStudent(student) {
  const all = getStudents();
  student.lastSeen = new Date().toISOString();
  all[student.name.toLowerCase()] = student;
  saveStudents(all);
  currentStudent = student;
}
function freshStudent(name, code) {
  return { name, code, xp:0, streak:0, traceScore:0, soundScore:0, flashKnown:0, quizScore:0, lastSeen:new Date().toISOString() };
}

// ── SCREENS ────────────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');
  const el = document.getElementById('screen-' + id);
  if (el) { el.style.display = 'block'; }
}

// ── LOGIN ──────────────────────────────────────────────
function switchTab(tab) {
  const ps = document.getElementById('panel-student');
  const pt = document.getElementById('panel-tutor');
  const ts = document.getElementById('tab-s');
  const tt = document.getElementById('tab-t');
  ps.style.display = tab === 'student' ? 'flex' : 'none';
  pt.style.display = tab === 'tutor'   ? 'flex' : 'none';
  ps.style.flexDirection = 'column'; ps.style.gap = '.75rem'; ps.style.width = '100%';
  pt.style.flexDirection = 'column'; pt.style.gap = '.75rem'; pt.style.width = '100%';
  ts.classList.toggle('active', tab === 'student');
  tt.classList.toggle('active', tab === 'tutor');
}

function showError(msg) {
  const el = document.getElementById('login-error');
  el.textContent = msg;
  setTimeout(() => el.textContent = '', 3000);
}

function studentLogin() {
  const name = (document.getElementById('student-name').value || '').trim();
  const code = (document.getElementById('student-code').value || '').trim().toUpperCase();
  if (!name) { showError('Please type your name! 😊'); return; }
  if (code !== CLASS_CODE) { showError('Wrong class code — ask your teacher! 🙈'); return; }
  let student = getStudent(name) || freshStudent(name, code);
  // streak logic
  const last = student.lastSeen ? new Date(student.lastSeen) : null;
  const now = new Date();
  if (last) {
    const days = Math.floor((now - last) / 86400000);
    if (days === 1) student.streak = (student.streak || 0) + 1;
    else if (days > 1) student.streak = 1;
  } else { student.streak = 1; }
  saveStudent(student);
  currentStudent = student;
  openHome();
}

function tutorLogin() {
  const pass = document.getElementById('tutor-pass').value;
  if (pass !== TUTOR_PASSWORD) { showError('Wrong password! Try again.'); return; }
  openDashboard();
}

function logout() {
  currentStudent = null;
  showScreen('login');
}

// ── HOME ───────────────────────────────────────────────
function openHome() {
  showScreen('home');
  const s = currentStudent;
  document.getElementById('home-avatar').textContent = s.name[0].toUpperCase();
  document.getElementById('home-name').textContent = s.name;
  document.getElementById('home-greeting').textContent = `Namaste, ${s.name}! 🙏`;
  document.getElementById('xp-val').textContent = s.xp || 0;
  document.getElementById('streak-val').textContent = s.streak || 0;
  document.getElementById('xp-fill').style.width = Math.min((s.xp || 0) % 100, 100) + '%';
  document.getElementById('mp-trace').style.width = Math.min(((s.traceScore||0)/12)*100, 100) + '%';
  document.getElementById('mp-sound').style.width = Math.min(((s.soundScore||0)/8)*100, 100) + '%';
  document.getElementById('mp-flash').style.width = Math.min(((s.flashKnown||0)/8)*100, 100) + '%';
  document.getElementById('mp-quiz').style.width  = Math.min(((s.quizScore||0)/8)*100, 100) + '%';
  renderBadges();
}

function renderBadges() {
  const row = document.getElementById('badges-row');
  row.innerHTML = '';
  BADGES.forEach(b => {
    const earned = b.condition(currentStudent);
    const div = document.createElement('div');
    div.className = 'badge ' + (earned ? 'unlocked' : 'locked');
    div.title = earned ? 'Earned!' : 'Keep practicing to unlock!';
    div.innerHTML = `${b.emoji}<div class="badge-name">${b.name}</div>`;
    row.appendChild(div);
  });
}

// ── MODULE ROUTER ──────────────────────────────────────
function startModule(mod) {
  if (mod === 'trace') startTrace();
  else if (mod === 'sound') startSound();
  else if (mod === 'flash') startFlash();
  else if (mod === 'quiz') startQuiz();
}

function goHome() { openHome(); }

// ── TRACE MODULE ───────────────────────────────────────
function startTrace() {
  showScreen('trace');
  letterIdx = 0;
  renderLetter();
  setTimeout(initCanvas, 100);
}

function renderLetter() {
  const l = LETTERS[letterIdx];
  document.getElementById('ltr-count').textContent = `${letterIdx + 1} of ${LETTERS.length}`;
  document.getElementById('big-letter').textContent = l.letter;
  document.getElementById('ltr-roman').textContent = `${l.roman} — ${l.hint}`;
  document.getElementById('guide-overlay').textContent = l.letter;
  document.getElementById('prev-btn').disabled = (letterIdx === 0);
  document.getElementById('next-btn').disabled = (letterIdx === LETTERS.length - 1);
  clearCanvas();
  document.getElementById('trace-result').textContent = '';
  document.getElementById('trace-result').className = 'trace-result';
  speakHindi(l.letter);
}

function prevLetter() { if (letterIdx > 0) { letterIdx--; renderLetter(); } }
function nextLetter() { if (letterIdx < LETTERS.length - 1) { letterIdx++; renderLetter(); } }

function initCanvas() {
  const canvas = document.getElementById('trace-canvas');
  if (!canvas) return;
  ctx = canvas.getContext('2d');
  ctx.strokeStyle = '#FF5722';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  canvas.onmousedown = e => {
    isDrawing = true; hasDrawn = true; ctx.beginPath();
    const r = canvas.getBoundingClientRect();
    ctx.moveTo(e.clientX - r.left, e.clientY - r.top);
  };
  canvas.onmousemove = e => {
    if (!isDrawing) return;
    const r = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - r.left, e.clientY - r.top);
    ctx.stroke();
  };
  canvas.onmouseup = canvas.onmouseleave = () => { isDrawing = false; };

  canvas.ontouchstart = e => {
    e.preventDefault(); isDrawing = true; hasDrawn = true; ctx.beginPath();
    const r = canvas.getBoundingClientRect(), t = e.touches[0];
    ctx.moveTo(t.clientX - r.left, t.clientY - r.top);
  };
  canvas.ontouchmove = e => {
    e.preventDefault(); if (!isDrawing) return;
    const r = canvas.getBoundingClientRect(), t = e.touches[0];
    ctx.lineTo(t.clientX - r.left, t.clientY - r.top);
    ctx.stroke();
  };
  canvas.ontouchend = () => { isDrawing = false; };
}

function clearCanvas() {
  if (!ctx) { const c = document.getElementById('trace-canvas'); if(c) ctx = c.getContext('2d'); }
  if (ctx) ctx.clearRect(0, 0, 280, 280);
  hasDrawn = false;
  const res = document.getElementById('trace-result');
  if (res) { res.textContent = ''; res.className = 'trace-result'; }
}

function checkTrace() {
  if (!hasDrawn) {
    const res = document.getElementById('trace-result');
    res.textContent = 'Draw the letter first! ✏️';
    res.className = 'trace-result try';
    return;
  }
  const canvas = document.getElementById('trace-canvas');
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let filled = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 10) filled++;
  const res = document.getElementById('trace-result');
  if (filled > 300) {
    res.textContent = '✅ Bahut achha! Great trace! +10 XP';
    res.className = 'trace-result good';
    currentStudent.traceScore = Math.min((currentStudent.traceScore || 0) + 1, 12);
    currentStudent.xp = (currentStudent.xp || 0) + 10;
    saveStudent(currentStudent);
    setTimeout(() => celebrate('Bahut Achha! ✍️', '+10 XP for tracing!', null), 400);
  } else {
    res.textContent = '🔄 Try again — trace the full letter!';
    res.className = 'trace-result try';
  }
}

// ── SOUND MODULE ───────────────────────────────────────
function startSound() {
  showScreen('sound');
  soundQIdx = 0; soundScore = 0; soundAnswered = false;
  document.getElementById('sound-score').textContent = '0';
  renderSoundQ();
}

function renderSoundQ() {
  if (soundQIdx >= SOUND_Q.length) { endSound(); return; }
  soundAnswered = false;
  const q = SOUND_Q[soundQIdx];
  document.getElementById('sound-qn').textContent = soundQIdx + 1;
  document.getElementById('sound-word-shown').textContent = '';
  document.getElementById('sound-feedback').textContent = '';
  // shuffle options
  const opts = [...q.opts].sort(() => Math.random() - 0.5);
  const grid = document.getElementById('options-grid');
  grid.innerHTML = '';
  opts.forEach(opt => {
    const d = document.createElement('div');
    d.className = 'opt-card';
    const vr = VOCAB.find(v => v.hindi === opt);
    const lr = LETTERS.find(l => l.letter === opt);
    d.innerHTML = `${opt}<div class="opt-roman">${vr ? vr.roman : lr ? lr.roman : ''}</div>`;
    d.onclick = () => answerSound(d, opt, q.word);
    grid.appendChild(d);
  });
}

function playSound() {
  if (soundQIdx >= SOUND_Q.length) return;
  const q = SOUND_Q[soundQIdx];
  speakHindi(q.word);
  setTimeout(() => {
    document.getElementById('sound-word-shown').textContent = q.roman;
  }, 1500);
}

function speakHindi(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'hi-IN'; utt.rate = 0.85; utt.pitch = 1.1;
  const voices = window.speechSynthesis.getVoices();
  const hv = voices.find(v => v.lang === 'hi-IN' || v.lang === 'hi');
  if (hv) utt.voice = hv;
  window.speechSynthesis.speak(utt);
}

function answerSound(el, chosen, correct) {
  if (soundAnswered) return;
  soundAnswered = true;
  const fb = document.getElementById('sound-feedback');
  if (chosen === correct) {
    el.classList.add('correct');
    fb.textContent = '⭐ Sahi jawab! Correct!';
    soundScore++;
    currentStudent.soundScore = Math.max(currentStudent.soundScore || 0, soundScore);
    saveStudent(currentStudent);
    document.getElementById('sound-score').textContent = soundScore;
    setTimeout(() => { soundQIdx++; renderSoundQ(); }, 1200);
  } else {
    el.classList.add('wrong');
    fb.textContent = '🔄 Galat! The correct one is highlighted';
    document.querySelectorAll('.opt-card').forEach(c => {
      if (c.childNodes[0] && c.childNodes[0].textContent === correct) c.classList.add('correct');
    });
    setTimeout(() => { soundQIdx++; renderSoundQ(); }, 1800);
  }
}

function endSound() {
  const xp = soundScore * 15;
  currentStudent.xp = (currentStudent.xp || 0) + xp;
  saveStudent(currentStudent);
  celebrate(`Sound Match done! 🎵`, `+${xp} XP — you got ${soundScore}/8!`, () => openHome());
}

// ── FLASHCARD MODULE ───────────────────────────────────
function startFlash() {
  showScreen('flash');
  flashDeck = [...VOCAB]; // copy
  flashIdx = 0; flashKnown = 0; flashFlipped = false;
  renderFlash();
}

function renderFlash() {
  if (flashIdx >= flashDeck.length) { endFlash(); return; }
  const v = flashDeck[flashIdx];
  document.getElementById('flash-count').textContent = `Card ${flashIdx + 1} of ${flashDeck.length}`;
  document.getElementById('flash-known').textContent = flashKnown;
  document.getElementById('card-hindi').textContent = v.hindi;
  document.getElementById('card-emoji').textContent = v.emoji;
  document.getElementById('card-meaning').textContent = v.roman;
  document.getElementById('card-english').textContent = v.meaning;
  const card = document.getElementById('card-3d');
  card.classList.remove('flipped');
  flashFlipped = false;
  document.getElementById('flash-action-row').style.display = 'none';
  document.getElementById('flash-hint').textContent = 'Tap the card to flip it';
  setTimeout(() => speakHindi(v.hindi), 300);
}

function flipCard() {
  if (flashFlipped) return;
  document.getElementById('card-3d').classList.add('flipped');
  flashFlipped = true;
  document.getElementById('flash-action-row').style.display = 'flex';
  document.getElementById('flash-hint').textContent = 'Did you know it?';
  speakHindi(flashDeck[flashIdx].hindi);
}

function cardAgain() {
  // push current card to end for more practice
  flashDeck.push(flashDeck[flashIdx]);
  flashIdx++;
  renderFlash();
}

function cardKnew() {
  flashKnown++;
  currentStudent.flashKnown = Math.max(currentStudent.flashKnown || 0, flashKnown);
  currentStudent.xp = (currentStudent.xp || 0) + 5;
  saveStudent(currentStudent);
  flashIdx++;
  renderFlash();
}

function endFlash() {
  celebrate('Flashcards done! 🃏', `You knew ${flashKnown} cards! +${flashKnown*5} XP`, () => openHome());
}

// ── QUIZ MODULE ────────────────────────────────────────
function startQuiz() {
  showScreen('quiz');
  quizIdx = 0; quizAnswered = false; quizSessionScore = 0;
  renderQuiz();
}

function renderQuiz() {
  if (quizIdx >= QUIZ_Q.length) { endQuiz(); return; }
  quizAnswered = false;
  const q = QUIZ_Q[quizIdx];
  document.getElementById('quiz-prog-fill').style.width = (quizIdx / QUIZ_Q.length * 100) + '%';
  document.getElementById('quiz-count').textContent = `${quizIdx + 1}/${QUIZ_Q.length}`;
  document.getElementById('quiz-q').textContent = q.q;
  document.getElementById('quiz-fb').textContent = '';
  const opts = document.getElementById('quiz-opts');
  opts.innerHTML = '';
  q.opts.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt';
    btn.textContent = opt;
    btn.onclick = () => answerQuiz(btn, i, q.ans);
    opts.appendChild(btn);
  });
}

function answerQuiz(el, chosen, correct) {
  if (quizAnswered) return;
  quizAnswered = true;
  const fb = document.getElementById('quiz-fb');
  if (chosen === correct) {
    el.classList.add('correct');
    fb.textContent = '✅ Sahi! Correct! +20 XP';
    quizSessionScore++;
    currentStudent.quizScore = Math.max(currentStudent.quizScore || 0, quizSessionScore);
    currentStudent.xp = (currentStudent.xp || 0) + 20;
    saveStudent(currentStudent);
  } else {
    el.classList.add('wrong');
    fb.textContent = '❌ Not quite — the right answer is highlighted!';
    document.querySelectorAll('.quiz-opt')[correct].classList.add('correct');
  }
  setTimeout(() => { quizIdx++; renderQuiz(); }, 1600);
}

function endQuiz() {
  document.getElementById('quiz-prog-fill').style.width = '100%';
  celebrate(`Quiz complete! 🧠`, `Score: ${quizSessionScore}/${QUIZ_Q.length} — +${quizSessionScore * 20} XP!`, () => openHome());
}

// ── CELEBRATION ────────────────────────────────────────
function celebrate(title, sub, cb) {
  celebCallback = cb;
  document.getElementById('celeb-title').textContent = title;
  document.getElementById('celeb-xp').textContent = sub;
  document.getElementById('celebration').style.display = 'flex';
  spawnConfetti();
}

function closeCeleb() {
  document.getElementById('celebration').style.display = 'none';
  document.getElementById('confetti').innerHTML = '';
  if (celebCallback) { const fn = celebCallback; celebCallback = null; fn(); }
}

function spawnConfetti() {
  const wrap = document.getElementById('confetti');
  wrap.innerHTML = '';
  for (let i = 0; i < 70; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    const size = 6 + Math.random() * 10;
    p.style.cssText = `
      left:${Math.random() * 100}%;
      top:-20px;
      width:${size}px; height:${size}px;
      background:${CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]};
      border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
      animation: confettiFall ${1.5 + Math.random() * 2}s ${Math.random() * 0.6}s linear forwards;
    `;
    wrap.appendChild(p);
  }
}

// ── DASHBOARD ──────────────────────────────────────────
function openDashboard() {
  showScreen('dashboard');
  renderDashboard();
}

function renderDashboard() {
  const all = getStudents();
  const students = Object.values(all);
  const totalXP = students.reduce((a, s) => a + (s.xp || 0), 0);
  const avgStreak = students.length
    ? Math.round(students.reduce((a, s) => a + (s.streak || 0), 0) / students.length)
    : 0;
  document.getElementById('dash-stats').innerHTML = `
    <div class="dash-stat-card"><div class="dash-stat-num">${students.length}</div><div class="dash-stat-label">Students</div></div>
    <div class="dash-stat-card"><div class="dash-stat-num">${totalXP}</div><div class="dash-stat-label">Total XP Earned</div></div>
    <div class="dash-stat-card"><div class="dash-stat-num">${avgStreak}🔥</div><div class="dash-stat-label">Avg Streak</div></div>
    <div class="dash-stat-card"><div class="dash-stat-num">${students.filter(s => (s.streak||0) > 1).length}</div><div class="dash-stat-label">Active Streaks</div></div>
  `;

  const tbody = document.getElementById('dash-body');
  if (!students.length) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:2rem;color:#aaa">No students yet — add one below!</td></tr>';
    return;
  }
  students.sort((a, b) => (b.xp || 0) - (a.xp || 0));
  const tp = v => Math.round(Math.min(v, 1) * 100) + '%';
  tbody.innerHTML = students.map(s => {
    const last = s.lastSeen
      ? new Date(s.lastSeen).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      : '—';
    return `<tr>
      <td><b>${s.name}</b></td>
      <td><span class="xp-chip">⭐ ${s.xp || 0}</span></td>
      <td><span class="streak-chip">🔥 ${s.streak || 0}</span></td>
      <td><div class="prog-mini"><div class="prog-mini-fill" style="width:${tp((s.traceScore||0)/12)}"></div></div></td>
      <td><div class="prog-mini"><div class="prog-mini-fill" style="width:${tp((s.soundScore||0)/8)}"></div></div></td>
      <td><div class="prog-mini"><div class="prog-mini-fill" style="width:${tp((s.flashKnown||0)/8)}"></div></div></td>
      <td><div class="prog-mini"><div class="prog-mini-fill" style="width:${tp((s.quizScore||0)/8)}"></div></div></td>
      <td class="last-seen">${last}</td>
    </tr>`;
  }).join('');
}

function addStudent() {
  const name = (document.getElementById('new-student-name').value || '').trim();
  const code = (document.getElementById('new-student-code').value || '').trim().toUpperCase();
  const msg = document.getElementById('dash-msg');
  if (!name) { msg.style.color = '#C62828'; msg.textContent = 'Enter a student name'; return; }
  if (!code) { msg.style.color = '#C62828'; msg.textContent = 'Enter a class code'; return; }
  const all = getStudents();
  if (all[name.toLowerCase()]) { msg.style.color = '#C62828'; msg.textContent = `${name} already exists!`; return; }
  all[name.toLowerCase()] = freshStudent(name, code);
  saveStudents(all);
  document.getElementById('new-student-name').value = '';
  document.getElementById('new-student-code').value = '';
  msg.style.color = '#2E7D32';
  msg.textContent = `✅ ${name} added! Give them the class code: ${code}`;
  setTimeout(() => msg.textContent = '', 4000);
  renderDashboard();
}

// ── BOOT ───────────────────────────────────────────────
window.onload = () => {
  if (window.speechSynthesis) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
  }
  showScreen('login');
  switchTab('student');
};
