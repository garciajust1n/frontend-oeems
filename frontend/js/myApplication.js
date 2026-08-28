document.addEventListener('components:allLoaded', () => {
  const scheduleDone = localStorage.getItem('oeemsScheduleDone') === 'true';
  const docsDone = localStorage.getItem('oeemsDocsDone') === 'true';

  const step1 = document.getElementById('mapStep1');
  const step2 = document.getElementById('mapStep2');
  const step3 = document.getElementById('mapStep3');
  const step4 = document.getElementById('mapStep4');
  const line12 = document.getElementById('mapLine12');
  const line34 = document.getElementById('mapLine34');

  if (scheduleDone) { step1.classList.add('done'); line12.classList.add('done'); }
  if (docsDone) {
    step2.classList.add('done');
    step3.classList.add('active');
    step4.classList.add('active');
  }
});
