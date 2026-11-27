/* All sensor readings are generated in the browser. */
const UPDATE_INTERVAL = 5000;
const SPACES_PER_ROW = 4;

// Percent coordinates along each of the five parking islands in the aerial image.
const parkingRows = [
  { start: [18, 48], end: [36, 87] },
  { start: [32, 40], end: [49, 79] },
  { start: [45, 31], end: [62, 70] },
  { start: [58, 24], end: [74, 61] },
  { start: [71, 16], end: [86, 52] }
];

const parking = document.querySelector('#parking');
const toggleButton = document.querySelector('#toggle-simulation');
const simulationStatus = document.querySelector('#simulation-status');
const sensorReading = document.querySelector('#sensor-reading');
const manualStatus = document.querySelector('#manual-status');
const spaces = [];
let timer = null;

function renderSpace(space) {
  const status = space.occupied ? 'Occupied' : 'Available';
  space.button.classList.toggle('occupied', space.occupied);
  space.button.classList.toggle('available', !space.occupied);
  space.button.setAttribute('aria-label', 'Mark space ' + space.number + ' occupied');
  space.button.setAttribute('aria-pressed', String(space.occupied));
  space.button.title = 'Space ' + space.number + ': ' + status;
}

function updateDashboard() {
  const occupied = spaces.filter(space => space.occupied).length;
  document.querySelector('#total').textContent = spaces.length;
  document.querySelector('#occupied').textContent = occupied;
  document.querySelector('#available').textContent = spaces.length - occupied;
  document.querySelector('#occupancy').textContent = Math.round(occupied / spaces.length * 100) + '%';
}

function changeSpace(space, manual) {
  space.occupied = !space.occupied;
  renderSpace(space);
  updateDashboard();
  const event = space.occupied ? 'vehicle arrived' : 'vehicle left';
  const message = 'Space ' + space.number + ': ' + event + '.';
  sensorReading.textContent = (manual ? 'Manual update' : 'Sensor reading') + ' — ' + message;
  if (manual) manualStatus.textContent = message;
}

for (const row of parkingRows) {
  for (let index = 0; index < SPACES_PER_ROW; index++) {
    const position = index / (SPACES_PER_ROW - 1);
    const x = row.start[0] + (row.end[0] - row.start[0]) * position;
    const y = row.start[1] + (row.end[1] - row.start[1]) * position;
    const button = document.createElement('button');
    const space = { number: spaces.length + 1, occupied: Math.random() < 0.5, button };
    button.type = 'button';
    button.className = 'space';
    button.textContent = space.number;
    button.style.setProperty('--x', x + '%');
    button.style.setProperty('--y', y + '%');
    button.addEventListener('click', () => changeSpace(space, true));
    spaces.push(space);
    renderSpace(space);
    parking.append(button);
  }
}

function startSimulation() {
  timer = window.setInterval(() => {
    const randomSpace = spaces[Math.floor(Math.random() * spaces.length)];
    changeSpace(randomSpace, false);
  }, UPDATE_INTERVAL);
  toggleButton.textContent = 'Pause automatic updates';
  simulationStatus.textContent = 'A simulated sensor changes one space every 5 seconds.';
}

toggleButton.addEventListener('click', () => {
  if (timer === null) {
    startSimulation();
  } else {
    window.clearInterval(timer);
    timer = null;
    toggleButton.textContent = 'Resume automatic updates';
    simulationStatus.textContent = 'Automatic updates paused. You can still change any space.';
  }
});

updateDashboard();
startSimulation();
