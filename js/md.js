/* Tiny safe Markdown: ## / ### headings, - lists, **bold**, *italic*, [link](url), ![img or video](url). Blank line between blocks. */
function md(src) {
  const E = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const U = "(https?:[^)\\s]+|[^):\\s]+)";
  const vid = u => /\.(mp4|webm|mov)(\?|$)/i.test(u);
  const inl = s => E(s)
    .replace(new RegExp("!\\[([^\\]]*)\\]\\(" + U + "\\)", "g"), (m, a, u) => vid(u) ? `<video src="${u}" controls preload="metadata"></video>` : `<img src="${u}" alt="${a}" loading="lazy">`)
    .replace(new RegExp("\\[([^\\]]+)\\]\\(" + U + "\\)", "g"), '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return String(src || "").replace(/\r/g, "").replace(/^(#{2,3} .+)$/gm, "\n\n$1\n\n").split(/\n{2,}/).map(b => {
    b = b.trim(); if (!b) return "";
    const m = b.match(/^(#{2,3}) (.+)$/);
    if (m) return `<h${m[1].length}>${inl(m[2])}</h${m[1].length}>`;
    if (/^[-*] /.test(b)) return "<ul>" + b.split("\n").map(l => `<li>${inl(l.replace(/^[-*] /, ""))}</li>`).join("") + "</ul>";
    return "<p>" + inl(b).replace(/\n/g, "<br>") + "</p>";
  }).join("\n");
}
