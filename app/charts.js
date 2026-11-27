'use strict';

/*
 * Japan by the Numbers — hand-drawn SVG charts.
 *
 * No chart library, no canvas, no network: each function takes plain data
 * and returns an inline SVG string sized by viewBox, so it scales from a
 * phone to a desktop without a redraw. Colours come from the site palette:
 * navy for the lead value, steel blue for the rest, gold for a highlight.
 */
window.JBNCharts = (function () {
  var NAVY = '#1c3d5a';
  var STEEL = '#5b7a99';
  var PALE = '#a9c0d4';
  var GOLD = '#c08a2d';
  var GRID = '#d8e0e6';
  var INK = '#1f2a33';
  var MUTED = '#5c6b78';

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function niceMax(max) {
    if (max <= 0) return 1;
    var pow = Math.pow(10, Math.floor(Math.log10(max)));
    var scaled = max / pow;
    var nice = scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 2.5 ? 2.5 : scaled <= 5 ? 5 : 10;
    return nice * pow;
  }

  function frame(title, subtitle, inner, width, height) {
    var head = '<h3 class="chart-title">' + esc(title) + '</h3>';
    if (subtitle) head += '<p class="chart-sub">' + esc(subtitle) + '</p>';
    return head +
      '<svg class="chart-svg" viewBox="0 0 ' + width + ' ' + height + '" role="img" ' +
      'aria-label="' + esc(title) + '">' + inner + '</svg>';
  }

  /*
   * Vertical bar chart. items: [{label, value, highlight?}].
   * formatValue turns a raw value into its label text.
   */
  function barChart(title, subtitle, items, formatValue) {
    var W = 660;
    var H = 340;
    var padL = 58;
    var padB = 58;
    var padT = 14;
    var plotW = W - padL - 18;
    var plotH = H - padT - padB;
    var max = niceMax(Math.max.apply(null, items.map(function (d) { return d.value; })));
    var slot = plotW / items.length;
    var barW = Math.min(46, slot * 0.62);
    var out = '';
    var g;
    for (g = 0; g <= 4; g++) {
      var gy = padT + (plotH * g) / 4;
      var gv = max * (1 - g / 4);
      out += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - 18) + '" y2="' + gy +
        '" stroke="' + GRID + '" stroke-width="1"/>';
      out += '<text x="' + (padL - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" fill="' + MUTED + '">' +
        esc(formatValue(gv)) + '</text>';
    }
    items.forEach(function (d, i) {
      var h = (d.value / max) * plotH;
      var x = padL + slot * i + (slot - barW) / 2;
      var y = padT + plotH - h;
      var color = d.highlight ? GOLD : (i === 0 ? NAVY : STEEL);
      out += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) +
        '" height="' + Math.max(h, 1).toFixed(1) + '" rx="3" fill="' + color + '"/>';
      out += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) +
        '" text-anchor="middle" font-size="11.5" font-weight="600" fill="' + INK + '">' +
        esc(formatValue(d.value)) + '</text>';
      out += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (padT + plotH + 18) + '"' +
        ' text-anchor="middle" font-size="11.5" fill="' + INK + '">' + esc(d.label) + '</text>';
    });
    return frame(title, subtitle, out, W, H);
  }

  /*
   * Line chart over an ordered series of values. points: [number, ...].
   * firstLabel / lastLabel annotate the ends of the line.
   */
  function lineChart(title, subtitle, points, formatValue, firstLabel, lastLabel) {
    var W = 660;
    var H = 320;
    var padL = 58;
    var padB = 40;
    var padT = 18;
    var plotW = W - padL - 18;
    var plotH = H - padT - padB;
    var max = niceMax(Math.max.apply(null, points));
    var min = 0;
    var xAt = function (i) { return padL + (plotW * i) / (points.length - 1); };
    var yAt = function (v) { return padT + plotH - ((v - min) / (max - min)) * plotH; };
    var out = '';
    var g;
    for (g = 0; g <= 4; g++) {
      var gy = padT + (plotH * g) / 4;
      var gv = max * (1 - g / 4);
      out += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - 18) + '" y2="' + gy +
        '" stroke="' + GRID + '" stroke-width="1"/>';
      out += '<text x="' + (padL - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" fill="' + MUTED + '">' +
        esc(formatValue(gv)) + '</text>';
    }
    var area = 'M' + xAt(0).toFixed(1) + ',' + yAt(points[0]).toFixed(1);
    var line = area;
    for (var i = 1; i < points.length; i++) {
      line += ' L' + xAt(i).toFixed(1) + ',' + yAt(points[i]).toFixed(1);
    }
    area = line + ' L' + xAt(points.length - 1).toFixed(1) + ',' + (padT + plotH) +
      ' L' + xAt(0).toFixed(1) + ',' + (padT + plotH) + ' Z';
    out += '<path d="' + area + '" fill="' + PALE + '" opacity="0.35"/>';
    out += '<path d="' + line + '" fill="none" stroke="' + NAVY + '" stroke-width="2.5" stroke-linejoin="round"/>';
    out += '<circle cx="' + xAt(0).toFixed(1) + '" cy="' + yAt(points[0]).toFixed(1) +
      '" r="4" fill="' + GOLD + '"/>';
    out += '<circle cx="' + xAt(points.length - 1).toFixed(1) + '" cy="' + yAt(points[points.length - 1]).toFixed(1) +
      '" r="4" fill="' + NAVY + '"/>';
    out += '<text x="' + (xAt(0) + 10).toFixed(1) + '" y="' + (yAt(points[0]) - 10).toFixed(1) +
      '" font-size="12" font-weight="600" fill="' + INK + '">' + esc(firstLabel) + '</text>';
    var lx = xAt(points.length - 1) - 10;
    out += '<text x="' + lx.toFixed(1) + '" y="' + (yAt(points[points.length - 1]) - 10).toFixed(1) +
      '" text-anchor="end" font-size="12" font-weight="600" fill="' + INK + '">' + esc(lastLabel) + '</text>';
    out += '<text x="' + padL + '" y="' + (H - 8) + '" font-size="11" fill="' + MUTED + '">' +
      esc('1st') + '</text>';
    out += '<text x="' + (W - 18) + '" y="' + (H - 8) + '" text-anchor="end" font-size="11" fill="' + MUTED + '">' +
      esc('47th') + '</text>';
    return frame(title, subtitle, out, W, H);
  }

  /*
   * A 100% stacked share bar. segments: [{label, value, color?}].
   * Values are shares of their own total; the bar always sums to 100%.
   */
  function shareBar(title, subtitle, segments) {
    var total = segments.reduce(function (s, d) { return s + d.value; }, 0);
    var W = 660;
    var barH = 34;
    var legendY = 62;
    var rows = Math.ceil(segments.length / 2);
    var H = legendY + rows * 24 + 8;
    var palette = [NAVY, STEEL, PALE, GOLD, '#7d9b6a', '#8a6d9b', '#b06a5a', '#4f7d7a'];
    var out = '';
    var x = 0;
    segments.forEach(function (d, i) {
      var w = (d.value / total) * W;
      var color = d.color || palette[i % palette.length];
      out += '<rect x="' + x.toFixed(1) + '" y="8" width="' + Math.max(w - 1.5, 0).toFixed(1) +
        '" height="' + barH + '" rx="3" fill="' + color + '"/>';
      var pct = (d.value / total) * 100;
      if (w > 64) {
        out += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (8 + barH / 2 + 4.5) +
          '" text-anchor="middle" font-size="12" font-weight="600" fill="#ffffff">' +
          pct.toFixed(1) + '%</text>';
      }
      x += w;
    });
    segments.forEach(function (d, i) {
      var lx = (i % 2) * (W / 2) + 2;
      var ly = legendY + Math.floor(i / 2) * 24;
      var color = d.color || palette[i % palette.length];
      var pct = (d.value / total) * 100;
      out += '<rect x="' + lx + '" y="' + (ly - 10) + '" width="11" height="11" rx="2" fill="' + color + '"/>';
      out += '<text x="' + (lx + 17) + '" y="' + ly + '" font-size="12" fill="' + INK + '">' +
        esc(d.label) + ' — ' + pct.toFixed(1) + '%</text>';
    });
    return frame(title, subtitle, out, W, H);
  }

  return { barChart: barChart, lineChart: lineChart, shareBar: shareBar };
})();
