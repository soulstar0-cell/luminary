document.getElementById('year').textContent = new Date().getFullYear();

/* Project estimate calculator.
   Total = base(type) x complexity x timeline + $25 per revision beyond the first.
   Defaults (Full Branding / Simple / Rush / 3 revisions): 350 x 1 x 1.5 + 50 = $575. */
const ESTIMATE_BASE = { logo: 200, branding: 350, website: 450, app: 550 };
const ESTIMATE_COMPLEXITY = { simple: 1, medium: 1.5, complex: 2.2 };
const ESTIMATE_TIMELINE = { rush: 1.5, standard: 1, flexible: 0.9 };
const REVISION_FEE = 25;

const estimateState = { type: 'branding', complexity: 'simple', timeline: 'rush', revisions: 3 };

const ESTIMATE_LABELS = {
  type: { logo: 'Logo Design', branding: 'Full Branding', website: 'Website', app: 'App Design' },
  complexity: { simple: 'Simple', medium: 'Medium', complex: 'Complex' },
  timeline: { rush: 'Rush', standard: 'Standard', flexible: 'Flexible' }
};

function updateEstimateEmail(total) {
  const body = [
    'Project type: ' + ESTIMATE_LABELS.type[estimateState.type],
    'Complexity: ' + ESTIMATE_LABELS.complexity[estimateState.complexity],
    'Timeline: ' + ESTIMATE_LABELS.timeline[estimateState.timeline],
    'Revisions: ' + estimateState.revisions,
    '',
    'Estimated total: $' + total.toLocaleString()
  ].join('\n');
  const url = 'https://mail.google.com/mail/?view=cm&fs=1&to=adrianpascanu30@gmail.com'
    + '&su=' + encodeURIComponent('Project estimate - $' + total.toLocaleString())
    + '&body=' + encodeURIComponent(body);
  document.getElementById('estimate-cta').href = url;
}

let displayedTotal = null;
let totalAnimFrame = null;

function bump(el) {
  el.classList.remove('bump');
  void el.offsetWidth; /* restart the CSS animation */
  el.classList.add('bump');
}

function animateTotal(totalEl, target) {
  const from = displayedTotal === null ? target : displayedTotal;
  displayedTotal = target;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || from === target) {
    totalEl.textContent = target.toLocaleString();
    return;
  }
  cancelAnimationFrame(totalAnimFrame);
  const start = performance.now(), dur = 350;
  const step = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    totalEl.textContent = Math.round(from + (target - from) * eased).toLocaleString();
    if (t < 1) totalAnimFrame = requestAnimationFrame(step);
  };
  totalAnimFrame = requestAnimationFrame(step);
}

function updateEstimate() {
  const total = Math.round(
    ESTIMATE_BASE[estimateState.type] *
    ESTIMATE_COMPLEXITY[estimateState.complexity] *
    ESTIMATE_TIMELINE[estimateState.timeline] +
    Math.max(0, estimateState.revisions - 1) * REVISION_FEE
  );
  updateEstimateEmail(total);
  const priceEl = document.querySelector('.estimate-price');
  const changed = displayedTotal !== null && displayedTotal !== total;
  animateTotal(document.getElementById('estimate-total'), total);
  if (changed) bump(priceEl);
  const prevRev = document.getElementById('rev-count').textContent;
  document.getElementById('rev-count').textContent = estimateState.revisions;
  if (String(estimateState.revisions) !== prevRev) bump(document.querySelector('.rev-value'));
  document.getElementById('rev-minus').disabled = estimateState.revisions <= 0;
  document.getElementById('rev-plus').disabled = estimateState.revisions >= 10;
}

document.querySelectorAll('.opt-row').forEach((row) => {
  const group = row.dataset.group;
  row.querySelectorAll('.opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      row.querySelectorAll('.opt').forEach((b) => {
        b.classList.remove('selected');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('selected');
      btn.setAttribute('aria-pressed', 'true');
      estimateState[group] = btn.dataset.value;
      updateEstimate();
    });
  });
});

document.getElementById('rev-minus').addEventListener('click', () => {
  estimateState.revisions = Math.max(0, estimateState.revisions - 1);
  updateEstimate();
});
document.getElementById('rev-plus').addEventListener('click', () => {
  estimateState.revisions = Math.min(10, estimateState.revisions + 1);
  updateEstimate();
});

updateEstimate();
