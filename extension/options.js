const container = document.getElementById('options');

chrome.storage.sync.get(null, (saved) => {
  for (const { key, label } of TARGETS) {
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = saved[key] !== false;
    box.addEventListener('change', () => chrome.storage.sync.set({ [key]: box.checked }));

    const row = document.createElement('label');
    row.append(box, ' ', label);
    container.append(row);
  }
});
