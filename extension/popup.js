import { MowenParser } from './mowen.js';
import { renderAtoms } from './render.js';

let parser = null;

function showStatus(msg, type) {
  const el = document.getElementById('status');
  el.textContent = msg;
  el.className = 'status ' + type;
}

async function init() {
  try {
    const wasmUrl = chrome.runtime.getURL('mowen.wasm');
    const resp = await fetch(wasmUrl);
    const bytes = await resp.arrayBuffer();
    parser = await MowenParser.loadFromBytes(bytes);
    showStatus('✅ 就绪', 'success');
    setTimeout(() => document.getElementById('status').style.display = 'none', 1500);
    updatePreview();
  } catch (e) {
    console.error('[mowen] init failed:', e);
    showStatus('❌ WASM 加载失败: ' + e.message, 'error');
  }
}

async function getConfig() {
  return new Promise((resolve) => {
    chrome.storage.sync.get({ apiKey: '', apiEndpoint: 'https://open.mowen.cn/api/open/api/v1' }, resolve);
  });
}

function updatePreview() {
  const md = document.getElementById('markdown').value;
  const el = document.getElementById('preview');
  if (!parser) { el.innerHTML = '<span class="empty">WASM 加载中...</span>'; return; }
  if (!md.trim()) { el.innerHTML = '<span class="empty">输入 Markdown 后实时预览...</span>'; return; }
  try {
    el.innerHTML = renderAtoms(parser.markdownToJson(md));
  } catch (e) {
    el.innerHTML = '<span class="empty">解析错误: ' + e.message + '</span>';
  }
}

// Upload a remote image via /upload/url, returns fileId
async function uploadImageByUrl(apiEndpoint, apiKey, imageUrl) {
  const fileName = imageUrl.split('?')[0].split('/').pop() || 'image';
  const resp = await fetch(apiEndpoint + '/upload/url', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + apiKey,
    },
    body: JSON.stringify({ fileType: 1, url: imageUrl, fileName }),
  });
  if (!resp.ok) throw new Error('图片上传失败: HTTP ' + resp.status);
  const data = await resp.json();
  // CLI extracts from path ["file","fileId"]
  const fileId = data?.file?.fileId || data?.fileId;
  if (!fileId) throw new Error('图片上传返回无 fileId: ' + JSON.stringify(data));
  return fileId;
}

// Process atoms: upload remote images, skip local images
async function resolveImages(atoms, apiEndpoint, apiKey) {
  const resolved = [];
  for (const atom of atoms) {
    if (atom.type === 'image' && atom.attrs) {
      const src = atom.attrs.uuid;
      if (src.startsWith('http://') || src.startsWith('https://')) {
        try {
          showStatus('正在上传图片: ' + (atom.attrs.alt || src.split('/').pop()), 'info');
          const fileId = await uploadImageByUrl(apiEndpoint, apiKey, src);
          resolved.push({ ...atom, attrs: { ...atom.attrs, uuid: fileId, align: atom.attrs.align || 'center' } });
        } catch (e) {
          console.warn('[mowen] image upload failed:', src, e);
          // Fallback: convert to text link
          resolved.push({ type: 'paragraph', content: [
            { type: 'text', text: atom.attrs.alt || '图片', marks: [{ type: 'link', attrs: { href: src } }] }
          ]});
        }
      } else {
        // Local path - can't upload from browser, convert to text
        resolved.push({ type: 'paragraph', content: [
          { type: 'text', text: '📷 ' + (atom.attrs.alt || src) + '（本地图片，需手动上传）' }
        ]});
      }
    } else {
      if (atom.content) {
        atom.content = await resolveImages(atom.content, apiEndpoint, apiKey);
      }
      if (atom.type === 'image' && atom.attrs && !atom.attrs.align) atom.attrs.align = 'center';
      resolved.push(atom);
    }
  }
  return resolved;
}

async function publish() {
  if (!parser) { showStatus('WASM 未加载', 'error'); return; }
  const md = document.getElementById('markdown').value;
  if (!md.trim()) { showStatus('请输入 Markdown 内容', 'error'); return; }

  const config = await getConfig();
  if (!config.apiKey) { showStatus('请先在设置页面配置 API Key', 'error'); return; }

  const btn = document.getElementById('publishBtn');
  btn.disabled = true;
  btn.textContent = '发布中...';
  showStatus('正在解析...', 'info');

  try {
    const atoms = parser.markdownToJson(md);
    const content = await resolveImages(atoms, config.apiEndpoint, config.apiKey);
    const tags = document.getElementById('tags').value.split(',').map(t => t.trim()).filter(Boolean);
    const autoPublish = document.getElementById('autoPublish').checked;

    showStatus('正在创建笔记...', 'info');
    const payload = { body: { type: 'doc', content }, settings: { autoPublish, tags } };
    console.log('[mowen] payload:', JSON.stringify(payload));

    const resp = await fetch(config.apiEndpoint + '/note/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + config.apiKey },
      body: JSON.stringify(payload),
    });

    const text = await resp.text();
    console.log('[mowen] response:', resp.status, text);

    if (!resp.ok) { showStatus('❌ HTTP ' + resp.status + ': ' + text, 'error'); return; }

    const result = JSON.parse(text);
    const noteId = result.noteId || result.data;
    if (noteId) {
      showStatus('✅ 发布成功！Note ID: ' + noteId, 'success');
    } else {
      showStatus('⚠️ 响应: ' + text, 'error');
    }
  } catch (e) {
    showStatus('❌ ' + e.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = '发布到墨问';
  }
}

document.getElementById('publishBtn').addEventListener('click', publish);
document.getElementById('markdown').addEventListener('input', updatePreview);
document.getElementById('markdown').addEventListener('keyup', updatePreview);
document.getElementById('openOptions').addEventListener('click', (e) => {
  e.preventDefault();
  chrome.runtime.openOptionsPage();
});

init();
