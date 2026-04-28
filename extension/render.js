/**
 * Render NoteAtom JSON array to HTML string.
 */
export function renderAtoms(atoms) {
  return atoms.map(renderAtom).join('');
}

function renderAtom(atom) {
  switch (atom.type) {
    case 'paragraph':
      return `<p>${renderChildren(atom.content)}</p>`;
    case 'text':
      return renderText(atom);
    case 'image':
      return `<figure><img src="${esc(atom.attrs.uuid)}" alt="${esc(atom.attrs.alt)}"><figcaption>${esc(atom.attrs.alt)}</figcaption></figure>`;
    case 'quote':
      return `<blockquote>${renderChildren(atom.content)}</blockquote>`;
    case 'codeblock':
      return `<pre><code class="language-${esc(atom.attrs?.language || '')}">${esc(renderChildren(atom.content))}</code></pre>`;
    case 'horizontal_rule':
      return '<hr>';
    case 'doc':
      return renderChildren(atom.content);
    default:
      return '';
  }
}

function renderText(atom) {
  let html = esc(atom.text);
  if (atom.marks) {
    for (const mark of atom.marks) {
      switch (mark.type) {
        case 'bold':
          html = `<strong>${html}</strong>`;
          break;
        case 'link':
          html = `<a href="${esc(mark.attrs.href)}" target="_blank">${html}</a>`;
          break;
      }
    }
  }
  return html;
}

function renderChildren(content) {
  if (!content || !Array.isArray(content)) return '';
  return content.map(renderAtom).join('');
}

function esc(s) {
  if (!s) return '';
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
