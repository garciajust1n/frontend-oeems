import { apiService } from './apiService.js';

const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
let currentSchedule = null;
let currentFacility = null;
let editSelectedDays = new Set();
let editBatches = [];

function buildCalendar(container, schedule, { multiSelect } = {}) {
  container.innerHTML = '';
  const daysInMonth = new Date(schedule.year, schedule.month, 0).getDate();
  const firstWeekday = new Date(schedule.year, schedule.month - 1, 1).getDay();

  for (let i = 0; i < firstWeekday; i += 1) {
    const blank = document.createElement('div');
    blank.className = 'grc-calendar-day blank';
    container.appendChild(blank);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.textContent = String(day);
    const isExamDay = schedule.examDays.includes(day);
    cell.className = `grc-calendar-day ${isExamDay ? 'available' : 'unavailable'}`;
    if (!multiSelect && day === schedule.selectedDay) cell.classList.add('selected');
    if (multiSelect && editSelectedDays.has(day)) cell.classList.add('selected');

    cell.addEventListener('click', () => {
      if (multiSelect) {
        if (editSelectedDays.has(day)) editSelectedDays.delete(day); else editSelectedDays.add(day);
        buildCalendar(container, schedule, { multiSelect: true });
      } else if (isExamDay) {
        schedule.selectedDay = day;
        buildCalendar(container, schedule, {});
        updateScheduleInfoPanel(schedule);
      }
    });
    container.appendChild(cell);
  }
}

function updateScheduleInfoPanel(schedule) {
  document.getElementById('scheduleInfoDate').textContent = `${monthNames[schedule.month - 1]} ${schedule.selectedDay}, ${schedule.year}`;
  document.getElementById('scheduleInfoYear').textContent = schedule.schoolYear;
  document.getElementById('scheduleInfoFacilities').textContent = schedule.facilities.join(', ');
  document.getElementById('scheduleInfoPcs').textContent = String(schedule.noOfPcs);
}

function getPcsForFacility(schedule, facility) {
  if (!schedule.pcsByFacility[facility]) {
    schedule.pcsByFacility[facility] = Array.from({ length: schedule.noOfPcs }, (_, i) => ({ num: i + 1, status: 'working' }));
  }
  return schedule.pcsByFacility[facility];
}

function renderPcGrid(schedule, facility) {
  currentFacility = facility;
  const pcs = getPcsForFacility(schedule, facility);
  const grid = document.getElementById('pcStatusGrid');
  grid.innerHTML = '';
  pcs.forEach((pc) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `grc-pc-tile ${pc.status}`;
    tile.textContent = String(pc.num);
    tile.addEventListener('click', () => {
      const order = ['working', 'unavailable', 'maintenance'];
      pc.status = order[(order.indexOf(pc.status) + 1) % order.length];
      renderPcGrid(schedule, facility);
      renderPcSummaryDonut(pcs);
    });
    grid.appendChild(tile);
  });
  renderPcSummaryDonut(pcs);
}

function renderPcSummaryDonut(pcs) {
  const working = pcs.filter((pc) => pc.status === 'working').length;
  const unavailable = pcs.length - working;
  const canvas = document.getElementById('pcStatusDonut');
  if (canvas.chartInstance) canvas.chartInstance.destroy();
  canvas.chartInstance = new Chart(canvas, {
    type: 'doughnut',
    data: { labels: ['Unavailable', 'Working'], datasets: [{ data: [unavailable, working], backgroundColor: ['#AB0A0A', '#00BF63'] }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } } },
  });
}

function renderExamScheduleDonut(schedule) {
  const daysInMonth = new Date(schedule.year, schedule.month, 0).getDate();
  const examDayCount = schedule.examDays.length;
  const canvas = document.getElementById('examScheduleDonut');
  new Chart(canvas, {
    type: 'doughnut',
    data: { labels: ['Unavailable', 'Exam Day'], datasets: [{ data: [daysInMonth - examDayCount, examDayCount], backgroundColor: ['#AB0A0A', '#00BF63'] }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } } },
  });
}

function renderBatchTable() {
  const tbody = document.getElementById('editBatchTableBody');
  tbody.innerHTML = '';
  editBatches.forEach((batch, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>Batch ${batch.id}</td>
      <td><input type="time" class="form-control form-control-sm" value="${batch.start}" data-index="${index}" data-field="start"></td>
      <td><input type="time" class="form-control form-control-sm" value="${batch.end}" data-index="${index}" data-field="end"></td>
    `;
    tbody.appendChild(row);
  });
  tbody.querySelectorAll('input').forEach((input) => {
    input.addEventListener('change', () => {
      editBatches[Number(input.dataset.index)][input.dataset.field] = input.value;
    });
  });
}

document.addEventListener('components:allLoaded', async () => {
  const readonlyCalendar = document.getElementById('scheduleCalendarReadonly');
  if (!readonlyCalendar) return;

  const response = await apiService.getSchedule();
  if (!response.success) return;
  currentSchedule = response.data;
  if (!currentSchedule.selectedDay) currentSchedule.selectedDay = currentSchedule.examDays[0];

  buildCalendar(readonlyCalendar, currentSchedule, {});
  updateScheduleInfoPanel(currentSchedule);

  const facilityDropdown = document.getElementById('pcFacilityDropdown');
  facilityDropdown.innerHTML = currentSchedule.facilities.map((f) => `<option value="${f}">${f}</option>`).join('');
  facilityDropdown.addEventListener('change', () => renderPcGrid(currentSchedule, facilityDropdown.value));
  renderPcGrid(currentSchedule, currentSchedule.facilities[0]);
  renderExamScheduleDonut(currentSchedule);

  const viewPanel = document.getElementById('scheduleViewPanel');
  const editPanel = document.getElementById('scheduleEditPanel');

  document.getElementById('editScheduleBtn').addEventListener('click', () => {
    viewPanel.classList.remove('active');
    editPanel.classList.add('active');
    editSelectedDays = new Set(currentSchedule.examDays);
    editBatches = currentSchedule.batches.map((b) => ({ ...b }));
    const editCalendar = document.getElementById('scheduleCalendarEdit');
    buildCalendar(editCalendar, currentSchedule, { multiSelect: true });
    renderBatchTable();
  });

  document.getElementById('addBatchRowBtn').addEventListener('click', () => {
    const nextId = editBatches.length ? Math.max(...editBatches.map((b) => b.id)) + 1 : 1;
    editBatches.push({ id: nextId, start: '13:00', end: '15:00' });
    renderBatchTable();
  });

  document.getElementById('saveScheduleChangesBtn').addEventListener('click', async () => {
    const dates = Array.from(editSelectedDays);
    const saveResponse = await apiService.saveScheduleBatches(dates, editBatches);
    if (saveResponse.success) {
      currentSchedule.batches = editBatches.map((b) => ({ ...b }));
      currentSchedule.examDays = Array.from(new Set([...currentSchedule.examDays, ...dates])).sort((a, b) => a - b);
      buildCalendar(readonlyCalendar, currentSchedule, {});
      updateScheduleInfoPanel(currentSchedule);
      editPanel.classList.remove('active');
      viewPanel.classList.add('active');
    }
  });
});
