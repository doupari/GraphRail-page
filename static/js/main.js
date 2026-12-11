// ---------- Tabs for static tables ----------
document.querySelectorAll('.tabs[data-tabs]').forEach(function (group) {
  if (group.dataset.tabs === 'online') return; // handled separately
  var buttons = group.querySelectorAll('.tab');
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      buttons.forEach(function (b) {
        b.classList.remove('active');
        var t = document.getElementById(b.dataset.target);
        if (t) t.classList.add('hidden');
      });
      btn.classList.add('active');
      document.getElementById(btn.dataset.target).classList.remove('hidden');
    });
  });
});

// ---------- Online results (EM / F1) ----------
// "**x" = best (bold), "_x" = second best (underline), as in the paper.
var ONLINE = {
  'on-sr1': { name: 'Search-R1', rows: [
    ['Vanilla', '56.6', '63.0', '38.8', '42.3', '11.2', '17.4'],
    ['Ours 0.5B', '_57.4', '63.5', '_46.2', '_49.3', '13.4', '_20.0'],
    ['Ours 4B', '_57.4', '**63.9', '45.8', '48.8', '**14.6', '**20.5'],
    ['Ours 7B', '**57.8', '_63.8', '**46.4', '**49.4', '_13.6', '19.7']
  ]},
  'on-res': { name: 'ReSearch', rows: [
    ['Vanilla', '56.4', '64.0', '49.4', '52.0', '_19.4', '**28.0'],
    ['Ours 0.5B', '_58.0', '_64.8', '**53.6', '55.7', '**19.6', '**28.0'],
    ['Ours 4B', '**59.6', '**66.8', '**53.6', '**55.8', '17.6', '26.2'],
    ['Ours 7B', '55.6', '63.9', '_53.0', '_55.4', '_19.4', '_27.7']
  ]},
  'on-react7': { name: 'ReAct (7B)', rows: [
    ['Vanilla', '**42.0', '**47.9', '**42.8', '**45.2', '7.6', '13.0'],
    ['Ours 0.5B', '40.2', '46.1', '_41.4', '_44.1', '9.2', '14.2'],
    ['Ours 4B', '39.0', '46.0', '39.8', '43.1', '_10.0', '_14.3'],
    ['Ours 7B', '_40.4', '_46.5', '41.0', '43.6', '**11.0', '**14.8']
  ]},
  'on-react20': { name: 'ReAct (GPT-OSS-20B)', rows: [
    ['Vanilla', '55.8', '64.2', '46.0', '51.1', '16.2', '23.8'],
    ['Ours 0.5B', '56.0', '65.5', '**48.8', '_54.4', '17.0', '24.8'],
    ['Ours 4B', '_57.0', '**65.8', '**48.8', '**54.8', '**18.4', '**26.3'],
    ['Ours 7B', '**57.2', '_65.7', '_48.2', '53.8', '_17.2', '_24.9']
  ]}
};

function num(s) { return parseFloat(String(s).replace(/^[*_]+/, '')); }
function cell(s) {
  if (s.indexOf('**') === 0) return '<b>' + s.slice(2) + '</b>';
  if (s.indexOf('_') === 0) return '<u>' + s.slice(1) + '</u>';
  return s;
}

function renderOnline(key) {
  var data = ONLINE[key];
  // table
  var tbody = document.querySelector('#online-table tbody');
  tbody.innerHTML = data.rows.map(function (r, i) {
    var cls = i === 0 ? '' : ' class="ours"';
    return '<tr' + cls + '><td>' + r[0] + '</td>' + r.slice(1).map(function (c) { return '<td>' + cell(c) + '</td>'; }).join('') + '</tr>';
  }).join('');

  // chart: EM, vanilla vs best GraphRail extractor
  var datasets = ['HotpotQA', '2Wiki', 'MuSiQue'];
  var vals = datasets.map(function (_, d) {
    var idx = 1 + d * 2;
    var van = num(data.rows[0][idx]);
    var best = Math.max.apply(null, data.rows.slice(1).map(function (r) { return num(r[idx]); }));
    return { van: van, best: best };
  });
  var W = 420, H = 260, pad = { l: 34, r: 10, t: 22, b: 34 };
  var maxV = 70;
  var gw = (W - pad.l - pad.r) / 3, bw = 34;
  var y = function (v) { return pad.t + (H - pad.t - pad.b) * (1 - v / maxV); };
  var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img">';
  [0, 20, 40, 60].forEach(function (g) {
    svg += '<line x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + y(g) + '" y2="' + y(g) + '" stroke="#eceef1"/>';
    svg += '<text x="' + (pad.l - 6) + '" y="' + (y(g) + 4) + '" font-size="11" fill="#8a909c" text-anchor="end">' + g + '</text>';
  });
  vals.forEach(function (v, i) {
    var cx = pad.l + gw * i + gw / 2;
    var x1 = cx - bw - 3, x2 = cx + 3;
    svg += '<rect x="' + x1 + '" y="' + y(v.van) + '" width="' + bw + '" height="' + (y(0) - y(v.van)) + '" rx="4" fill="#c9ced6"><title>Vanilla: ' + v.van + '</title></rect>';
    svg += '<rect x="' + x2 + '" y="' + y(v.best) + '" width="' + bw + '" height="' + (y(0) - y(v.best)) + '" rx="4" fill="#1f6f43"><title>GraphRail (best): ' + v.best + '</title></rect>';
    svg += '<text x="' + (x1 + bw / 2) + '" y="' + (y(v.van) - 5) + '" font-size="11" fill="#6b7280" text-anchor="middle">' + v.van.toFixed(1) + '</text>';
    svg += '<text x="' + (x2 + bw / 2) + '" y="' + (y(v.best) - 5) + '" font-size="11.5" font-weight="700" fill="#1f6f43" text-anchor="middle">' + v.best.toFixed(1) + '</text>';
    var d = v.best - v.van;
    var col = d >= 0 ? '#1f6f43' : '#c63b3b';
    svg += '<text x="' + cx + '" y="' + (H - 16) + '" font-size="12.5" font-weight="600" fill="#1b1f27" text-anchor="middle">' + datasets[i] + '</text>';
    svg += '<text x="' + cx + '" y="' + (H - 2) + '" font-size="11.5" font-weight="700" fill="' + col + '" text-anchor="middle">' + (d >= 0 ? '+' : '') + d.toFixed(1) + ' EM</text>';
  });
  svg += '</svg>';
  svg += '<div class="legend"><span><i style="background:#c9ced6"></i>Vanilla ' + data.name + '</span><span><i style="background:#1f6f43"></i>+ GraphRail feedback (best)</span></div>';
  document.getElementById('online-chart').innerHTML = svg;
}

(function () {
  var group = document.querySelector('.tabs[data-tabs="online"]');
  var buttons = group.querySelectorAll('.tab');
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      buttons.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      renderOnline(btn.dataset.target);
    });
  });
  renderOnline('on-sr1');
})();

// ---------- Copy BibTeX ----------
document.getElementById('copy-bib').addEventListener('click', function () {
  var btn = this;
  var text = document.getElementById('bib-text').innerText;
  var done = function () { btn.textContent = 'Copied!'; setTimeout(function () { btn.textContent = 'Copy'; }, 1600); };
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(done).catch(function () { btn.textContent = 'Select & copy'; });
  else {
    var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta);
    ta.select(); document.execCommand('copy'); document.body.removeChild(ta); done();
  }
});

// ---------- Lightbox for figures ----------
document.querySelectorAll('.wide-fig img, .teaser-fig img').forEach(function (img) {
  img.style.cursor = 'zoom-in';
  img.addEventListener('click', function () {
    var box = document.createElement('div');
    box.className = 'lightbox';
    box.innerHTML = '<img src="' + img.src + '" alt="' + img.alt + '">';
    box.addEventListener('click', function () { box.remove(); });
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { box.remove(); document.removeEventListener('keydown', esc); } });
    document.body.appendChild(box);
  });
});
