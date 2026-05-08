const historyEl = document.getElementById('history');
const signalTitle = document.getElementById('signalTitle');
const signalDescription = document.getElementById('signalDescription');
const confidenceEl = document.getElementById('confidence');
const cashoutEl = document.getElementById('cashout');
const winRateEl = document.getElementById('winRate');
const lastUpdateEl = document.getElementById('lastUpdate');
const refreshCountEl = document.getElementById('refreshCount');
const newSignalBtn = document.getElementById('newSignalBtn');
const signalForm = document.getElementById('signalForm');
const clockEl = document.getElementById('clock');
const sessionStatus = document.getElementById('sessionStatus');
const signalRing = document.getElementById('signalRing');
const storageKey = 'aviator-hub-history';
let filterType = 'all';
let countdown = 60;

const signals = [
  { type: 'HIGH', confidence: 84, cashout: 'x2.30', message: 'Trend is strong; watch for an early entry.', win: true },
  { type: 'MEDIUM', confidence: 67, cashout: 'x1.80', message: 'Moderate setup; keep position small.', win: true },
  { type: 'LOW', confidence: 39, cashout: 'x1.25', message: 'Unstable sequence; avoid aggressive play.', win: false },
  { type: 'WAIT', confidence: 55, cashout: 'x1.00', message: 'No clear edge. Hold and wait.', win: false }
];

const sampleHistory = () => JSON.parse(localStorage.getItem(storageKey) || '[]');
const saveHistory = (items) => localStorage.setItem(storageKey, JSON.stringify(items.slice(0, 12)));

function pickSignal() { return signals[Math.floor(Math.random() * signals.length)]; }

function applySignal(s) {
  signalTitle.textContent = s.type;
  signalDescription.textContent = s.message;
  confidenceEl.textContent = `${s.confidence}%`;
  cashoutEl.textContent = s.cashout;
  signalRing.style.background = `conic-gradient(${s.type === 'HIGH' ? '#00d47f' : s.type === 'MEDIUM' ? '#f6b73c' : s.type === 'LOW' ? '#ff6b6b' : '#6b7a99'} 0 ${s.confidence}%, rgba(255,255,255,.08) ${s.confidence}% 100%)`;
}

function renderHistory() {
  const items = sampleHistory().filter(i => filterType === 'all' ? true : i.type.toLowerCase() === filterType);
  historyEl.innerHTML = items.length ? items.map(i => `
    <div class="history-item">
      <div><span class="badge ${i.type.toLowerCase()}">${i.type}</span><p>${i.message}</p><small>${i.time}</small></div>
      <div style="text-align:right"><strong>${i.cashout}</strong><br><small>${i.confidence}% confidence</small></div>
    </div>`).join('') : '<p class="brand span">No matching signals found.</p>';
}

function pushSignal(s) {
  const entry = { ...s, time: new Date().toLocaleString() };
  const items = [entry, ...sampleHistory()];
  saveHistory(items);
  applySignal(s);
  renderHistory();
  lastUpdateEl.textContent = 'Just now';
  winRateEl.textContent = `${Math.round(items.filter(x => x.win).length / items.length * 100) || 0}%`;
}

function updateClock() {
  const now = new Date();
  clockEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

newSignalBtn.addEventListener('click', () => pushSignal(pickSignal()));
signalForm.addEventListener('submit', e => {
  e.preventDefault();
  pushSignal({
    type: document.getElementById('typeInput').value,
    confidence: Number(document.getElementById('confidenceInput').value),
    cashout: document.getElementById('cashoutInput').value.trim() || 'x1.00',
    message: document.getElementById('messageInput').value.trim() || 'Manual admin update.',
    win: document.getElementById('typeInput').value === 'HIGH' || document.getElementById('typeInput').value === 'MEDIUM'
  });
});

document.querySelectorAll('.tab').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  filterType = btn.dataset.type;
  renderHistory();
}));

setInterval(() => {
  updateClock();
  refreshCountEl.textContent = `${countdown--}s`;
  if (countdown < 0) {
    countdown = 60;
    pushSignal(pickSignal());
    sessionStatus.textContent = 'Connected';
  }
}, 1000);

if (!sampleHistory().length) {
  pushSignal({ type: 'WAIT', confidence: 55, cashout: 'x1.00', message: 'Engine ready and waiting for market data.', win: false });
} else {
  applySignal(sampleHistory()[0]);
  renderHistory();
  winRateEl.textContent = `${Math.round(sampleHistory().filter(x => x.win).length / sampleHistory().length * 100) || 0}%`;
}
updateClock();