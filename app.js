// ── CONSTANTS ────────────────────────────────────────────────────────
const COLORS = ['#6366f1','#ec4899','#f97316','#10b981','#3b82f6','#f59e0b','#8b5cf6','#06b6d4'];
const HABIT_EMOJIS = ['✅','🏃','📚','💧','🧘','🥗','💪','🚿','📔','🎯','🌟','🔥','⚡','🎨','🎵','🛌','🧠','🎾'];
const AVATAR_EMOJIS = ['😊','🌟','🔥','💫','⚡','🎯','🦁','🐯','🦊','🐼','🦅','🌈','🏄','🧗','🎸'];
const FRIEND_COLORS = ['#ec4899','#f97316','#10b981','#3b82f6','#f59e0b','#8b5cf6','#06b6d4','#6366f1'];

// ── STATE ────────────────────────────────────────────────────────────
let S = load();

function defaultState() {
  return {
    habits: [
      { id:1, name:'Morning Run', emoji:'🏃', color:'#f97316', desc:'Run at least 2km', shared:true },
      { id:2, name:'Read', emoji:'📚', color:'#6366f1', desc:'Read 20 minutes', shared:true },
      { id:3, name:'Meditate', emoji:'🧘', color:'#10b981', desc:'10 min mindfulness', shared:true },
      { id:4, name:'Drink Water', emoji:'💧', color:'#3b82f6', desc:'8 glasses a day', shared:false },
    ],
    completions: {},
    friends: [
      { id:1, name:'Priya Sharma', username:'priya_s', emoji:'🌟', color:'#ec4899', streak:21,
        habits:[{name:'Morning Yoga',emoji:'🧘',done:true},{name:'Read 20 pages',emoji:'📚',done:true}]},
      { id:2, name:'Rahul Verma', username:'rahul_v', emoji:'🔥', color:'#f97316', streak:14,
        habits:[{name:'Run 5km',emoji:'🏃',done:false},{name:'Meditate',emoji:'🧘',done:true}]},
      { id:3, name:'Sneha Patel', username:'sneha_p', emoji:'💫', color:'#10b981', streak:7,
        habits:[{name:'No Sugar',emoji:'🚫',done:true},{name:'Drink Water',emoji:'💧',done:true}]},
      { id:4, name:'Arjun Singh', username:'arjun_s', emoji:'⚡', color:'#8b5cf6', streak:30,
        habits:[{name:'Cold Shower',emoji:'🚿',done:true},{name:'Journaling',emoji:'📔',done:true}]},
    ],
    nextHabitId: 5,
    nextFriendId: 5
  };
}

function load() {
  try {
    const s = JSON.parse(localStorage.getItem('ht2'));
    return s || defaultState();
  } catch { return defaultState(); }
}
function save() { localStorage.setItem('ht2', JSON.stringify(S)); }

// ── HELPERS ──────────────────────────────────────────────────────────
function today() { return new Date().toISOString().split('T')[0]; }

function isDone(id) { return !!S.completions[`${id}_${today()}`]; }

function getStreak(id) {
  let streak = 0, d = new Date();
  if (!S.completions[`${id}_${d.toISOString().split('T')[0]}`]) {
    d.setDate(d.getDate() - 1);
    if (!S.completions[`${id}_${d.toISOString().split('T')[0]}`]) return 0;
  }
  while (true) {
    const k = `${id}_${d.toISOString().split('T')[0]}`;
    if (S.completions[k]) { streak++; d.setDate(d.getDate()-1); } else break;
    if (streak > 365) break;
  }
  return streak;
}

function getTotals(id) {
  return Object.keys(S.completions).filter(k => k.startsWith(`${id}_`)).length;
}

function getRate(id) {
  let c = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date(); d.setDate(d.getDate()-i);
    if (S.completions[`${id}_${d.toISOString().split('T')[0]}`]) c++;
  }
  return c/30;
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
  return `${r},${g},${b}`;
}

// ── TOAST ────────────────────────────────────────────────────────────
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), 2000);
}

// ── RENDER TODAY ─────────────────────────────────────────────────────
function renderToday() {
  const DAY = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const now = new Date();
  document.getElementById('h-day').textContent = DAY[now.getDay()];
  document.getElementById('h-date').textContent = `${MON[now.getMonth()]} ${now.getDate()}`;

  const done = S.habits.filter(h => isDone(h.id)).length;
  const total = S.habits.length;
  const pct = total > 0 ? Math.round(done/total*100) : 0;
  const color = pct===100 ? 'var(--green)' : pct>=50 ? 'var(--orange)' : 'var(--indigo)';

  document.getElementById('h-msg').textContent = total===0
    ? 'Add your first habit! 🎯'
    : done===total ? 'All habits done! You crushed it! 🎉'
    : done===0 ? 'Ready to start? Let\'s go 💪'
    : `${done} done · ${total-done} remaining 🔥`;

  document.getElementById('prog-pct').textContent = pct+'%';
  document.getElementById('prog-pct').style.color = color;
  const fill = document.getElementById('prog-fill');
  fill.style.background = color;
  requestAnimationFrame(() => fill.style.width = pct+'%');

  document.getElementById('h-count').textContent = `${done} / ${total}`;

  const list = document.getElementById('habits-list');
  if (total === 0) {
    list.innerHTML = `<div class="empty">
      <div class="big-emoji">🌱</div>
      <h3>No habits yet</h3>
      <p>Tap the + button to add<br>your first habit</p>
    </div>`;
    return;
  }

  list.innerHTML = S.habits.map(h => {
    const done = isDone(h.id);
    const streak = getStreak(h.id);
    const rgb = hexToRgb(h.color);
    return `<div class="habit-card ${done?'done':''}"
        style="--done-color:${h.color}"
        onclick="toggleHabit(${h.id})"
        oncontextmenu="confirmDelete(event,${h.id})">
      <div class="habit-emoji" style="background:${h.color}22">${h.emoji}</div>
      <div class="habit-body">
        <div class="habit-name">${esc(h.name)}</div>
        <div class="habit-sub">
          <span class="streak-text">🔥 ${streak} day${streak!==1?'s':''}</span>
          ${h.shared?'<span class="shared-tag">👥 shared</span>':''}
        </div>
      </div>
      <button class="check-btn" style="${done?'background:'+h.color:''}">
        ${done?'✓':''}
      </button>
    </div>`;
  }).join('');
}

// ── RENDER FRIENDS ────────────────────────────────────────────────────
function renderFriends() {
  document.getElementById('friends-sub').textContent =
    `${S.friends.length} friend${S.friends.length!==1?'s':''} on this journey`;

  const list = document.getElementById('friends-list');
  if (S.friends.length === 0) {
    list.innerHTML = `<div class="empty">
      <div class="big-emoji">👥</div>
      <h3>No friends yet</h3>
      <p>Add friends to see their habits<br>and compete on the leaderboard</p>
    </div>`;
    return;
  }

  list.innerHTML = S.friends.map(f => `
    <div class="friend-card">
      <div class="friend-top">
        <div class="friend-avatar" style="background:${f.color}22;border-color:${f.color}55">${f.emoji}</div>
        <div class="friend-info">
          <div class="friend-name">${esc(f.name)}</div>
          <div class="friend-user">@${esc(f.username)}</div>
        </div>
        <div class="friend-streak-wrap">
          <div style="font-size:18px">🔥</div>
          <div class="days-val">${f.streak}</div>
          <div class="streak-lbl">days</div>
        </div>
      </div>
      <div class="habit-pills">
        ${(f.habits||[]).map(hb=>`
          <div class="pill ${hb.done?'done':''}">${hb.emoji} ${esc(hb.name)} ${hb.done?'✓':''}</div>
        `).join('')}
      </div>
      <button class="del-friend-btn" onclick="removeFriend(${f.id})">Remove friend</button>
    </div>`).join('');
}

// ── RENDER LEADERBOARD ────────────────────────────────────────────────
function renderLeaderboard() {
  const myStreak = S.habits.length > 0 ? Math.max(0, ...S.habits.map(h => getStreak(h.id))) : 0;

  const entries = [
    { name:'You', username:'me', emoji:'😊', color:'#6366f1', streak:myStreak, isMe:true },
    ...S.friends.map(f => ({ name:f.name.split(' ')[0], username:f.username, emoji:f.emoji, color:f.color, streak:f.streak, isMe:false }))
  ].sort((a,b) => b.streak - a.streak).map((e,i) => ({...e, rank:i+1}));

  // Podium (top 3)
  const podiumEl = document.getElementById('podium-area');
  if (entries.length >= 2) {
    const top = entries.slice(0,3);
    const order = top.length >= 3 ? [top[1],top[0],top[2]] : top;
    const medals = ['🥈','🥇','🥉'];
    const barH = [85, 118, 62];
    const barColors = ['#9ca3af','#f59e0b','#cd7c2f'];
    const orderedMedals = top.length >= 3 ? medals : ['🥇','🥈'];
    const orderedH = top.length >= 3 ? barH : [110, 80];
    const orderedBC = top.length >= 3 ? barColors : ['#f59e0b','#9ca3af'];

    podiumEl.innerHTML = `<div class="podium">${
      order.map((e,i) => `
        <div class="pod-slot">
          <div class="pod-medal">${orderedMedals[i]}</div>
          <div class="pod-avatar" style="background:${e.color}22">${e.emoji}</div>
          <div class="pod-name" style="${e.isMe?'color:var(--indigo-light)':''}">${esc(e.name)}</div>
          <div class="pod-streak">🔥${e.streak}</div>
          <div class="pod-bar" style="height:${orderedH[i]}px;background:linear-gradient(180deg,${orderedBC[i]}66,${orderedBC[i]}11)"></div>
        </div>`).join('')}
    </div>`;
  } else {
    podiumEl.innerHTML = '';
  }

  const start = entries.length >= 3 ? 3 : 0;
  document.getElementById('lb-list').innerHTML = entries.slice(start).map(e => `
    <div class="lb-row ${e.isMe?'me':''}">
      <div class="lb-rank">#${e.rank}</div>
      <div class="lb-avatar" style="background:${e.color}22">${e.emoji}</div>
      <div style="flex:1">
        <div class="lb-name">${esc(e.name)}${e.isMe?'<span class="you-tag">You</span>':''}</div>
        <div class="lb-user">@${esc(e.username)}</div>
      </div>
      <div class="lb-streak">🔥 ${e.streak}</div>
    </div>`).join('') || `<div class="empty"><div class="big-emoji">🏆</div><h3>Add friends to compete!</h3></div>`;
}

// ── RENDER STATS ──────────────────────────────────────────────────────
function renderStats() {
  const habits = S.habits;
  const best = habits.length > 0 ? Math.max(0, ...habits.map(h => getStreak(h.id))) : 0;
  const total = habits.reduce((s,h) => s+getTotals(h.id), 0);
  const avg = habits.length > 0 ? Math.round(habits.reduce((s,h) => s+getRate(h.id),0)/habits.length*100) : 0;

  document.getElementById('stats-grid').innerHTML = `
    <div class="stat-box"><div class="stat-emoji">🔥</div><div class="stat-val" style="color:var(--orange)">${best}</div><div class="stat-lbl">Best Streak</div></div>
    <div class="stat-box"><div class="stat-emoji">✅</div><div class="stat-val" style="color:var(--green)">${total}</div><div class="stat-lbl">Total Done</div></div>
    <div class="stat-box"><div class="stat-emoji">📊</div><div class="stat-val" style="color:var(--indigo)">${avg}%</div><div class="stat-lbl">Avg Rate</div></div>`;

  const sl = document.getElementById('stats-list');
  if (habits.length === 0) {
    sl.innerHTML = `<div class="empty"><div class="big-emoji">📊</div><h3>No stats yet</h3><p>Add habits to track progress</p></div>`;
    return;
  }

  sl.innerHTML = [...habits].sort((a,b) => getStreak(b.id)-getStreak(a.id)).map(h => {
    const rate = getRate(h.id);
    const pct = Math.round(rate*100);
    const streak = getStreak(h.id);
    return `<div class="hsc">
      <div class="hsc-top">
        <div class="hsc-icon" style="background:${h.color}22">${h.emoji}</div>
        <div>
          <div class="hsc-name">${esc(h.name)}</div>
          <div class="hsc-sub">${getTotals(h.id)} total completions</div>
        </div>
        <div class="hsc-right">
          <div class="hsc-streak">🔥 ${streak}</div>
          <div style="font-size:10px;color:var(--text3)">day streak</div>
        </div>
      </div>
      <div class="hsc-bar-row">
        <span class="hsc-lbl">30d</span>
        <div class="hsc-track"><div class="hsc-fill" style="width:${pct}%;background:${h.color}"></div></div>
        <span class="hsc-pct" style="color:${h.color}">${pct}%</span>
      </div>
    </div>`;
  }).join('');
}

function renderAll() { renderToday(); renderFriends(); renderLeaderboard(); renderStats(); }

// ── ACTIONS ───────────────────────────────────────────────────────────
function toggleHabit(id) {
  const k = `${id}_${today()}`;
  const wasDone = !!S.completions[k];
  if (wasDone) delete S.completions[k]; else S.completions[k] = true;
  save();
  renderToday();
  renderLeaderboard();
  renderStats();
  if (!wasDone) {
    const h = S.habits.find(h => h.id===id);
    const streak = getStreak(id);
    toast(`${h?.emoji} ${streak > 1 ? streak+' day streak! 🔥' : 'Habit logged ✓'}`);
  }
}

function confirmDelete(e, id) {
  e.preventDefault();
  const h = S.habits.find(h => h.id===id);
  if (confirm(`Delete "${h?.name}"? All history will be lost.`)) {
    S.habits = S.habits.filter(h => h.id!==id);
    Object.keys(S.completions).filter(k => k.startsWith(`${id}_`)).forEach(k => delete S.completions[k]);
    save(); renderAll(); toast('Habit deleted');
  }
}

function removeFriend(id) {
  const f = S.friends.find(f => f.id===id);
  if (confirm(`Remove ${f?.name}?`)) {
    S.friends = S.friends.filter(f => f.id!==id);
    save(); renderFriends(); renderLeaderboard();
    toast('Friend removed');
  }
}

// ── ADD HABIT ────────────────────────────────────────────────────────
let pickedEmoji = '✅', pickedColor = COLORS[0];

function buildHabitPickers() {
  document.getElementById('emoji-pick').innerHTML = HABIT_EMOJIS.map(e =>
    `<div class="emo-opt ${e===pickedEmoji?'sel':''}" onclick="pickHabitEmoji('${e}')">${e}</div>`).join('');
  document.getElementById('color-pick').innerHTML = COLORS.map(c =>
    `<div class="col-opt ${c===pickedColor?'sel':''}" style="background:${c}" onclick="pickHabitColor('${c}')"></div>`).join('');
}

function pickHabitEmoji(e) { pickedEmoji=e; buildHabitPickers(); }
function pickHabitColor(c) { pickedColor=c; buildHabitPickers(); }

function submitHabit() {
  const name = document.getElementById('inp-name').value.trim();
  if (!name) { document.getElementById('inp-name').focus(); return; }
  S.habits.push({ id:S.nextHabitId++, name, emoji:pickedEmoji, color:pickedColor, desc:document.getElementById('inp-desc').value.trim(), shared:true });
  save(); renderAll(); closeModal('modal-habit');
  document.getElementById('inp-name').value = '';
  document.getElementById('inp-desc').value = '';
  toast(`${pickedEmoji} ${name} added!`);
}

// ── ADD FRIEND ────────────────────────────────────────────────────────
let pickedAvatar = '😊';

function buildFriendPicker() {
  document.getElementById('avatar-pick').innerHTML = AVATAR_EMOJIS.map(e =>
    `<div class="emo-opt ${e===pickedAvatar?'sel':''}" onclick="pickAvatar('${e}')">${e}</div>`).join('');
}

function pickAvatar(e) { pickedAvatar=e; buildFriendPicker(); }

function submitFriend() {
  const name = document.getElementById('inp-fname').value.trim();
  const user = document.getElementById('inp-fuser').value.trim().replace(/[^a-zA-Z0-9_]/g,'');
  if (!name || !user) { toast('Please fill in name and username'); return; }
  S.friends.push({
    id: S.nextFriendId++, name, username:user, emoji:pickedAvatar,
    color: FRIEND_COLORS[S.friends.length % FRIEND_COLORS.length],
    streak: Math.floor(Math.random()*12), habits:[]
  });
  save(); renderFriends(); renderLeaderboard(); closeModal('modal-friend');
  document.getElementById('inp-fname').value = '';
  document.getElementById('inp-fuser').value = '';
  toast(`${pickedAvatar} ${name} added!`);
}

// ── MODAL ────────────────────────────────────────────────────────────
function openModal(id) {
  if (id==='modal-habit') buildHabitPickers();
  if (id==='modal-friend') buildFriendPicker();
  document.getElementById(id).classList.add('open');
  document.body.style.overflow='hidden';
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  document.body.style.overflow='';
}

// ── NAV ───────────────────────────────────────────────────────────────
let currentTab = 'today';
function switchTab(tab) {
  if (tab === currentTab) return;
  currentTab = tab;
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('screen-'+tab).classList.add('active');
  document.getElementById('nav-'+tab).classList.add('active');

  const fabH = document.getElementById('fab-habit');
  const fabF = document.getElementById('fab-friend');
  fabH.classList.toggle('hidden', tab !== 'today');
  fabF.classList.toggle('hidden', tab !== 'friends');
}

// ── INSTALL PROMPT ────────────────────────────────────────────────────
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  const banner = document.getElementById('install-banner');
  if (banner) banner.style.display = 'flex';
});

function installApp() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  deferredPrompt.userChoice.then(() => {
    deferredPrompt = null;
    const banner = document.getElementById('install-banner');
    if (banner) banner.remove();
  });
}

window.addEventListener('appinstalled', () => toast('App installed! 🎉'));

// ── UTILS ────────────────────────────────────────────────────────────
function esc(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── INIT ──────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Register service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
  renderAll();
});
