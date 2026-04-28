document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.sync.get({ apiKey: '', apiEndpoint: 'https://open.mowen.cn/api/open/api/v1' }, (config) => {
    document.getElementById('apiKey').value = config.apiKey;
    document.getElementById('apiEndpoint').value = config.apiEndpoint;
  });

  document.getElementById('saveBtn').addEventListener('click', () => {
    const apiKey = document.getElementById('apiKey').value.trim();
    const apiEndpoint = document.getElementById('apiEndpoint').value.trim();

    if (!apiKey) {
      showStatus('请输入 API Key', '#c5221f');
      return;
    }

    chrome.storage.sync.set({ apiKey, apiEndpoint }, () => {
      showStatus('✅ 保存成功，即将关闭...', '#1e7e34');
      setTimeout(() => window.close(), 1000);
    });
  });
});

function showStatus(msg, color) {
  const el = document.getElementById('status');
  el.textContent = msg;
  el.style.display = 'block';
  el.style.color = color;
  setTimeout(() => el.style.display = 'none', 2000);
}
