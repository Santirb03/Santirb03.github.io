/* Lab 3: all space states and sensor events are generated locally. */
(() => {
  'use strict';
  const ZONES = ['A', 'B', 'C', 'D', 'E'];
  const SPACES_PER_ZONE = 24;
  const UPDATE_INTERVAL = 5000;
  const spaces = [];
  const zoneCounts = new Map();
  const byId = id => document.getElementById(id);
  const clock = new Intl.DateTimeFormat('en', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  let timer = null;
  let running = true;

  function updateDashboard() {
    const occupied = spaces.filter(space => space.occupied).length;
    const available = spaces.length - occupied;
    const percentage = Math.round(occupied / spaces.length * 100);
    byId('total').textContent = String(spaces.length);
    byId('available').textContent = String(available);
    byId('occupied').textContent = String(occupied);
    byId('occupancy').textContent = String(percentage);
    byId('occupancy-meter').setAttribute('aria-valuenow', String(percentage));
    byId('occupancy-fill').style.width = `${percentage}%`;
    for (const zone of ZONES) {
      const free = spaces.filter(space => space.zone === zone && !space.occupied).length;
      zoneCounts.get(zone).textContent = `${free} free`;
    }
    byId('last-updated').textContent = `Updated ${clock.format(new Date())}`;
  }

  function renderSpace(space, animate = false) {
    const status = space.occupied ? 'Occupied' : 'Available';
    space.button.classList.toggle('occupied', space.occupied);
    space.button.setAttribute('aria-pressed', String(space.occupied));
    space.button.setAttribute('aria-label', `${space.id}: ${status}. Click to mark ${space.occupied ? 'available' : 'occupied'}.`);
    space.button.title = `${space.id} · ${status}`;
    if (animate) {
      space.button.classList.remove('changed');
      // Restart the brief sensor-reading highlight for consecutive changes.
      void space.button.offsetWidth;
      space.button.classList.add('changed');
    }
  }

  function logActivity(label, detail, occupied = null) {
    const item = document.createElement('li');
    item.className = `activity-item ${occupied === null ? '' : occupied ? 'arrival' : 'departure'}`;
    const symbol = document.createElement('span');
    symbol.className = 'activity-symbol';
    symbol.setAttribute('aria-hidden', 'true');
    symbol.textContent = occupied === null ? '↻' : occupied ? '↙' : '↗';
    const text = document.createElement('span');
    text.className = 'activity-text';
    const title = document.createElement('strong');
    title.textContent = label;
    const description = document.createElement('small');
    description.textContent = detail;
    text.append(title, description);
    const time = document.createElement('time');
    const now = new Date();
    time.dateTime = now.toISOString();
    time.textContent = clock.format(now);
    item.append(symbol, text, time);
    const list = byId('activity-list');
    list.prepend(item);
    while (list.children.length > 4) list.lastElementChild.remove();
  }

  function toggleSpace(space, manual = false) {
    space.occupied = !space.occupied;
    renderSpace(space, true);
    const message = `${space.id} · ${space.occupied ? 'Vehicle arrived' : 'Space available'}`;
    logActivity(message, manual ? 'Manual sensor override' : 'Simulated sensor reading', space.occupied);
    return message;
  }

  function simulateSensors() {
    // A small sample changes each cycle, without toggling a space twice.
    const candidates = [...spaces];
    const count = 1 + Math.floor(Math.random() * 3);
    for (let index = 0; index < count; index++) {
      const selected = Math.floor(Math.random() * candidates.length);
      toggleSpace(candidates.splice(selected, 1)[0]);
    }
    updateDashboard();
  }

  function syncTimer() {
    if (timer !== null) window.clearInterval(timer);
    timer = null;
    // Do not generate unseen activity while the browser tab is in the background.
    if (running && !document.hidden) timer = window.setInterval(simulateSensors, UPDATE_INTERVAL);
  }

  for (const zone of ZONES) {
    const section = document.createElement('section');
    section.className = 'zone';
    section.setAttribute('aria-label', `Parking zone ${zone}`);
    const heading = document.createElement('div');
    heading.className = 'zone-heading';
    const label = document.createElement('span');
    label.textContent = `ZONE ${zone}`;
    const count = document.createElement('span');
    count.className = 'zone-count';
    zoneCounts.set(zone, count);
    heading.append(label, count);
    const grid = document.createElement('div');
    grid.className = 'zone-grid';
    for (let index = 1; index <= SPACES_PER_ZONE; index++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'space';
      const id = `${zone}${String(index).padStart(2, '0')}`;
      const space = { id, zone, occupied: Math.random() < 0.62, button };
      const number = document.createElement('span');
      number.className = 'space-id';
      number.textContent = id;
      button.append(number);
      button.addEventListener('click', () => {
        const message = toggleSpace(space, true);
        updateDashboard();
        byId('announcement').textContent = `${message}. ${byId('available').textContent} spaces available.`;
      });
      button.addEventListener('animationend', () => button.classList.remove('changed'));
      spaces.push(space);
      renderSpace(space);
      grid.append(button);
    }
    section.append(heading, grid);
    byId('parking-lot').append(section);
  }

  byId('toggle-simulation').addEventListener('click', () => {
    running = !running;
    syncTimer();
    byId('toggle-simulation').setAttribute('aria-pressed', String(running));
    byId('toggle-label').textContent = running ? 'Pause simulation' : 'Resume simulation';
    byId('toggle-icon').textContent = running ? 'Ⅱ' : '▷';
    byId('simulation-label').textContent = running ? 'Running · every 5 seconds' : 'Paused · manual control available';
    byId('map-status').textContent = running ? 'Simulation active' : 'Simulation paused';
    byId('live-dot').classList.toggle('paused', !running);
    logActivity(running ? 'Simulation resumed' : 'Simulation paused', 'Manual space controls remain active');
    byId('announcement').textContent = running ? 'Automatic sensor updates resumed.' : 'Automatic sensor updates paused. You can still change individual spaces.';
  });

  byId('randomize').addEventListener('click', () => {
    for (const space of spaces) {
      space.occupied = Math.random() < 0.62;
      renderSpace(space);
    }
    updateDashboard();
    logActivity('Fresh sensor readings', 'All 120 spaces randomized');
    byId('announcement').textContent = `All spaces randomized. ${byId('available').textContent} available, ${byId('occupied').textContent} occupied.`;
  });

  document.addEventListener('visibilitychange', syncTimer);
  updateDashboard();
  logActivity('Sensors connected', '120 virtual sensors · 5 parking zones');
  syncTimer();
})();
