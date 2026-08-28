document.addEventListener('components:allLoaded', () => {
  const downloadBtn = document.getElementById('downloadSummaryBtn');
  if (!downloadBtn) return;

  downloadBtn.addEventListener('click', () => {
    const summaryText = document.getElementById('applicationSummaryCard').innerText;
    const blob = new Blob([summaryText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Statement-of-Application-012345.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });
});
