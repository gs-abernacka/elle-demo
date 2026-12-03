document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.chub-filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.chub-filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });
});
