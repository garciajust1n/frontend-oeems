import { apiService } from './apiService.js';
import { getCurrentApplicantId } from './session.js';

const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function renderCalendar(schedule) {
  const grid = document.getElementById('scheduleCalendarGrid');
  const monthLabel = document.getElementById('scheduleMonthLabel');
  monthLabel.textContent = `${monthNames[schedule.month - 1]} ${schedule.year}`;

  const daysInMonth = new Date(schedule.year, schedule.month, 0).getDate();
  const firstWeekday = new Date(schedule.year, schedule.month - 1, 1).getDay();

  grid.innerHTML = '';
  for (let i = 0; i < firstWeekday; i += 1) {
    const blank = document.createElement('div');
    blank.className = 'grc-calendar-day blank';
    grid.appendChild(blank);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.textContent = String(day);
    const isExamDay = schedule.examDays.includes(day);
    cell.className = `grc-calendar-day ${isExamDay ? 'available' : 'unavailable'}`;
    if (day === schedule.selectedDay) cell.classList.add('selected');
    if (isExamDay) {
      cell.addEventListener('click', () => selectDay(schedule, day));
    } else {
      cell.disabled = true;
    }
    cell.id = `calDay${day}`;
    grid.appendChild(cell);
  }
}

function selectDay(schedule, day) {
  schedule.selectedDay = day;
  renderCalendar(schedule);
  document.getElementById('selectDayDropdown').value = String(day);
  updateSummary(schedule);
}

function updateSummary(schedule) {
  const batchId = Number(document.getElementById('selectBatchDropdown').value);
  const batch = schedule.batches.find((b) => b.id === batchId);
  document.getElementById('summaryMonth').textContent = monthNames[schedule.month - 1];
  document.getElementById('summaryExamDay').textContent = String(schedule.selectedDay);
  document.getElementById('summaryYear').textContent = String(schedule.year);
  document.getElementById('summaryBatch').textContent = batch ? `Batch ${batch.id}` : '—';
  document.getElementById('summaryTime').textContent = batch ? `${batch.start} - ${batch.end}` : '—';
}

function populateDropdowns(schedule) {
  const dayDropdown = document.getElementById('selectDayDropdown');
  dayDropdown.innerHTML = schedule.examDays.map((d) => `<option value="${d}">${d}</option>`).join('');
  dayDropdown.value = String(schedule.selectedDay);
  dayDropdown.addEventListener('change', () => selectDay(schedule, Number(dayDropdown.value)));

  const batchDropdown = document.getElementById('selectBatchDropdown');
  batchDropdown.innerHTML = schedule.batches.map((b) => `<option value="${b.id}">Batch ${b.id}</option>`).join('');
  batchDropdown.addEventListener('change', () => updateSummary(schedule));
}

document.addEventListener('components:allLoaded', async () => {
  const grid = document.getElementById('scheduleCalendarGrid');
  if (!grid) return;

  const response = await apiService.getSchedule();
  if (!response.success) return;
  const schedule = response.data;
  if (!schedule.selectedDay) schedule.selectedDay = schedule.examDays[0];

  renderCalendar(schedule);
  populateDropdowns(schedule);
  updateSummary(schedule);

  document.getElementById('saveScheduleBtn').addEventListener('click', async () => {
    const batchId = Number(document.getElementById('selectBatchDropdown').value);
    const saveResponse = await apiService.bookExamSlot(getCurrentApplicantId(), schedule.selectedDay, batchId);
    if (saveResponse.success) {
      localStorage.setItem('oeemsScheduleDone', 'true');
      window.location.href = '/pages/applicant/myApplicationPage.html';
    }
  });
});
