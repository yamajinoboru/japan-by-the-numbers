'use strict';

/*
 * Japan by the Numbers — the site itself.
 *
 * Five views on hash routes (Overview, Population, Economy, Prices & life,
 * Sources), rendered into #app from the figures in data.js and the SVG
 * charts in charts.js. The prefecture table searches and sorts in place.
 * Everything runs from these files alone: no network, no storage, no
 * cookies. User input (the table search box) is only ever matched against,
 * never inserted as markup.
 */
(function () {
  var DATA = window.JBN;
  var Charts = window.JBNCharts;

  /* ------------------------------------------------------------ helpers */

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function fmtInt(n) {
    return n.toLocaleString('en-US');
  }

  function fmtMillions(n) {
    return (n / 1000000).toFixed(1) + 'm';
  }

  function censusTotal() {
    return DATA.prefectures.reduce(function (s, p) { return s + p.population; }, 0);
  }

  function headline(key) {
    for (var i = 0; i < DATA.headlines.length; i++) {
      if (DATA.headlines[i].key === key) return DATA.headlines[i];
    }
    return null;
  }

  function regionTotals() {
    var sums = {};
    DATA.prefectures.forEach(function (p) {
      sums[p.region] = (sums[p.region] || 0) + p.population;
    });
    return Object.keys(sums).map(function (name) {
      return { label: name, value: sums[name] };
    }).sort(function (a, b) { return b.value - a.value; });
  }

  function kpiCard(item) {
    var card = el('article', 'kpi');
    card.appendChild(el('p', 'kpi-label', item.label));
    card.appendChild(el('p', 'kpi-value', item.display));
    card.appendChild(el('p', 'kpi-unit', item.unit));
    card.appendChild(el('p', 'kpi-source', item.source + ' · ' + item.year));
    return card;
  }

  function chartBox(html) {
    var box = el('div', 'chart');
    box.innerHTML = html;
    return box;
  }

  function viewShell(title, lede) {
    var section = el('section', 'view');
    section.appendChild(el('h1', 'view-title', title));
    if (lede) section.appendChild(el('p', 'lede', lede));
    return section;
  }

  function linkCard(route, title, text) {
    var a = document.createElement('a');
    a.className = 'link-card';
    a.href = '#/' + route;
    a.appendChild(el('h3', null, title));
    a.appendChild(el('p', null, text));
    return a;
  }

  function sourceLine(item) {
    return item.source + ' · ' + item.year;
  }

  /* ------------------------------------------------------------ overview */

  function renderOverview(app) {
    var section = viewShell(
      'Japan, in six numbers',
      'The figures most people come looking for, each with the official ' +
      'source and year behind it. Everything on this site is drawn from ' +
      "Japan's public statistics — no estimates, no guesses."
    );

    var kpis = el('div', 'kpis');
    DATA.headlines.forEach(function (item) { kpis.appendChild(kpiCard(item)); });
    section.appendChild(kpis);

    var top10 = DATA.prefectures.slice(0, 10).map(function (p) {
      return { label: p.name, value: p.population / 1000000 };
    });
    section.appendChild(chartBox(Charts.barChart(
      'The ten largest prefectures',
      'Population in millions, 2020 Population Census, Statistics Bureau of Japan.',
      top10,
      function (v) { return v.toFixed(1) + 'm'; }
    )));

    section.appendChild(chartBox(Charts.shareBar(
      'Where people live, by region',
      'Share of the 2020 census population. Regions follow the Statistics Bureau grouping.',
      regionTotals()
    )));

    var cards = el('div', 'link-cards');
    cards.appendChild(linkCard('population', 'Population',
      'All 47 prefectures in one searchable, sortable table, plus the shape of the country.'));
    cards.appendChild(linkCard('economy', 'Economy',
      'Nominal GDP, GDP per person and the unemployment rate, with what each one counts.'));
    cards.appendChild(linkCard('prices', 'Prices & daily life',
      'Consumer prices, life expectancy and the fertility rate — and what they mean.'));
    section.appendChild(cards);

    app.appendChild(section);
  }

  /* ---------------------------------------------------------- population */

  var tableState = { query: '', key: 'population', dir: -1 };

  function filteredPrefectures() {
    var q = tableState.query.trim().toLowerCase();
    var rows = DATA.prefectures.filter(function (p) {
      if (!q) return true;
      return p.name.toLowerCase().indexOf(q) >= 0 ||
        p.kanji.indexOf(q) >= 0 ||
        p.region.toLowerCase().indexOf(q) >= 0;
    });
    var key = tableState.key;
    var dir = tableState.dir;
    rows.sort(function (a, b) {
      if (key === 'name') return dir * a.name.localeCompare(b.name);
      if (key === 'region') return dir * (a.region.localeCompare(b.region) || b.population - a.population);
      return dir * (a.population - b.population);
    });
    return rows;
  }

  function renderPrefectureTable(section, total) {
    var wrap = el('div', 'table-tools');
    var search = document.createElement('input');
    search.type = 'search';
    search.id = 'pref-search';
    search.placeholder = 'Search a prefecture or region…';
    search.setAttribute('aria-label', 'Search prefectures');
    search.value = tableState.query;
    var count = el('p', 'table-count', '');
    wrap.appendChild(search);
    wrap.appendChild(count);
    section.appendChild(wrap);

    var scroller = el('div', 'table-scroll');
    var table = document.createElement('table');
    table.className = 'pref-table';
    var thead = document.createElement('thead');
    var headRow = document.createElement('tr');
    var columns = [
      { key: null, label: '#' },
      { key: 'name', label: 'Prefecture' },
      { key: 'region', label: 'Region' },
      { key: 'population', label: 'Population (2020)' },
      { key: 'population', label: 'Share of Japan' }
    ];
    columns.forEach(function (col, idx) {
      var th = document.createElement('th');
      if (col.key) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sort-btn';
        var arrow = tableState.key === col.key ? (tableState.dir === -1 ? ' ▼' : ' ▲') : '';
        btn.textContent = col.label + arrow;
        btn.addEventListener('click', function () {
          if (tableState.key === col.key) {
            tableState.dir = -tableState.dir;
          } else {
            tableState.key = col.key;
            tableState.dir = col.key === 'population' ? -1 : 1;
          }
          renderPopulationInto(section, total);
        });
        th.appendChild(btn);
      } else {
        th.textContent = col.label;
      }
      if (idx >= 3) th.className = 'num';
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = document.createElement('tbody');
    var rows = filteredPrefectures();
    rows.forEach(function (p, i) {
      var tr = document.createElement('tr');
      tr.appendChild(el('td', 'num', String(i + 1)));
      var nameCell = document.createElement('td');
      nameCell.appendChild(el('strong', null, p.name + ' '));
      nameCell.appendChild(el('span', 'kanji', p.kanji));
      tr.appendChild(nameCell);
      tr.appendChild(el('td', null, p.region));
      tr.appendChild(el('td', 'num', fmtInt(p.population)));
      tr.appendChild(el('td', 'num', (p.population / total * 100).toFixed(2) + '%'));
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    scroller.appendChild(table);
    section.appendChild(scroller);

    count.textContent = 'Showing ' + rows.length + ' of 47 prefectures · 2020 Population Census';
    search.addEventListener('input', function () {
      tableState.query = search.value;
      renderPopulationInto(section, total);
      var again = section.querySelector('#pref-search');
      if (again) {
        again.focus();
        again.setSelectionRange(again.value.length, again.value.length);
      }
    });
  }

  function renderPopulationInto(body, total) {
    body.innerHTML = '';
    var top10 = DATA.prefectures.slice(0, 10).map(function (p) {
      return { label: p.name, value: p.population / 1000000 };
    });
    body.appendChild(chartBox(Charts.barChart(
      'The ten largest prefectures',
      'Population in millions, 2020 Population Census.',
      top10,
      function (v) { return v.toFixed(1) + 'm'; }
    )));
    body.appendChild(chartBox(Charts.lineChart(
      'One country, one long tail',
      'Every prefecture in order, largest to smallest. A few giants, then a long tail of small ones.',
      DATA.prefectures.map(function (p) { return p.population / 1000000; }),
      function (v) { return v.toFixed(0) + 'm'; },
      'Tokyo ' + fmtMillions(DATA.prefectures[0].population),
      'Tottori ' + fmtMillions(DATA.prefectures[46].population)
    )));
    body.appendChild(chartBox(Charts.shareBar(
      'Share by region',
      'Share of the 2020 census population. Regions follow the Statistics Bureau grouping.',
      regionTotals()
    )));
    renderPrefectureTable(body, total);
  }

  function renderPopulation(app) {
    var section = viewShell(
      'Population',
      'Japan had 123.80 million people in 2024 (Statistics Bureau of Japan, ' +
      'Population Estimates). The table below is the last full count — the ' +
      '2020 Population Census, all 47 prefectures. Search it, or sort it.'
    );
    var total = censusTotal();
    var note = el('p', 'figure-note',
      'The 47 prefectures sum to ' + fmtInt(total) + ' people in the 2020 census. ' +
      'Shares below are shares of that census total.');
    section.appendChild(note);
    var body = el('div', 'pop-body');
    section.appendChild(body);
    renderPopulationInto(body, total);
    app.appendChild(section);
  }

  /* ------------------------------------------------------------ economy */

  function renderEconomy(app) {
    var section = viewShell(
      'Economy',
      'The size of the economy, what it means per person, and how many ' +
      'people are looking for work. All three figures are the latest annual ' +
      'averages from the Cabinet Office and the Statistics Bureau.'
    );

    var gdp = headline('gdp');
    var perPerson = Math.round(gdp.value * 1e12 / (headline('population').value * 1e6) / 10000) / 100;
    var kpis = el('div', 'kpis');
    kpis.appendChild(kpiCard(gdp));
    kpis.appendChild(kpiCard({
      label: 'GDP per person',
      display: '¥' + perPerson.toFixed(2) + ' million',
      unit: 'computed: GDP ÷ population',
      source: 'Cabinet Office and Statistics Bureau figures',
      year: 2024
    }));
    kpis.appendChild(kpiCard(headline('unemployment')));
    section.appendChild(kpis);

    section.appendChild(chartBox(Charts.shareBar(
      'The labour force, in two slices',
      'Unemployment rate 2.5% (2024, Labour Force Survey). The employed share is 100 minus the rate.',
      [
        { label: 'Employed', value: 97.5 },
        { label: 'Unemployed', value: 2.5, color: '#c08a2d' }
      ]
    )));

    section.appendChild(chartBox(Charts.barChart(
      'Two rates, side by side',
      'Annual averages for 2024, Statistics Bureau of Japan.',
      [
        { label: 'Unemployment', value: 2.5 },
        { label: 'Consumer prices', value: 2.7, highlight: true }
      ],
      function (v) { return v.toFixed(1) + '%'; }
    )));

    var notes = el('div', 'explain');
    var n1 = el('div', 'explain-card');
    n1.appendChild(el('h3', null, 'What nominal GDP counts'));
    n1.appendChild(el('p', null,
      'The market value of everything produced in Japan in a year, at current ' +
      'prices. ¥609.4 trillion in 2024 makes Japan one of the world’s largest ' +
      'economies; divided by 123.80 million people it is about ¥4.92 million per person.'));
    notes.appendChild(n1);
    var n2 = el('div', 'explain-card');
    n2.appendChild(el('h3', null, 'What the unemployment rate counts'));
    n2.appendChild(el('p', null,
      'The share of the labour force — people working or actively looking for ' +
      'work — without a job. At 2.5% in 2024, about one person in forty in the ' +
      'labour force was unemployed.'));
    notes.appendChild(n2);
    section.appendChild(notes);

    var more = el('p', 'figure-note');
    more.appendChild(document.createTextNode('Consumer prices in detail — what rose, and what the rate means — are on '));
    var a = document.createElement('a');
    a.href = '#/prices';
    a.textContent = 'Prices & daily life';
    more.appendChild(a);
    more.appendChild(document.createTextNode('.'));
    section.appendChild(more);

    app.appendChild(section);
  }

  /* --------------------------------------------------------- prices & life */

  function renderPrices(app) {
    var section = viewShell(
      'Prices & daily life',
      'What things cost, how long people live, and how many children they ' +
      'have. Three numbers that say a lot about everyday life in Japan.'
    );

    var kpis = el('div', 'kpis');
    kpis.appendChild(kpiCard(headline('cpi')));
    kpis.appendChild(kpiCard(headline('life')));
    kpis.appendChild(kpiCard(headline('fertility')));
    section.appendChild(kpis);

    var ref = DATA.references.replacementFertility;
    var tfr = headline('fertility').value;
    section.appendChild(chartBox(Charts.shareBar(
      'Fertility against replacement level',
      DATA.references.replacementFertilityNote,
      [
        { label: 'Actual fertility, ' + tfr.toFixed(2), value: tfr },
        { label: 'Gap to replacement, ' + (ref - tfr).toFixed(2), value: ref - tfr, color: '#c08a2d' }
      ]
    )));

    var notes = el('div', 'explain');
    var cards = [
      ['Consumer prices, +2.7%',
       'The Consumer Price Index rose 2.7% in 2024 on a year earlier — prices ' +
       'in general cost 2.7% more than the year before. The index tracks a fixed ' +
       'basket of goods and services households actually buy.'],
      ['Life expectancy, 84.0 years',
       'A child born in 2023 could expect to live 84.0 years, among the longest ' +
       'in the world. It is an average over the whole population, not a promise ' +
       'for any one person — and it keeps rising as health improves.'],
      ['Fertility, 1.15 children',
       'The total fertility rate is the average number of children a woman would ' +
       'have over her lifetime at current birth rates. At 1.15 in 2024 it sits ' +
       'well below the replacement level of about 2.1, which is why the ' +
       'population is shrinking even as people live longer.']
    ];
    cards.forEach(function (c) {
      var card = el('div', 'explain-card');
      card.appendChild(el('h3', null, c[0]));
      card.appendChild(el('p', null, c[1]));
      notes.appendChild(card);
    });
    section.appendChild(notes);

    app.appendChild(section);
  }

  /* -------------------------------------------------------------- sources */

  function renderSources(app) {
    var section = viewShell(
      'Sources',
      'Every figure on this site, the publication it comes from, and the year. ' +
      'If a number has no row here, it does not appear on the site.'
    );

    var scroller = el('div', 'table-scroll');
    var table = document.createElement('table');
    table.className = 'source-table';
    var thead = document.createElement('thead');
    var headRow = document.createElement('tr');
    ['Figure', 'Value', 'Year', 'Publisher and publication'].forEach(function (label) {
      headRow.appendChild(el('th', null, label));
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    var tbody = document.createElement('tbody');
    DATA.headlines.forEach(function (item) {
      var tr = document.createElement('tr');
      tr.appendChild(el('td', null, item.label));
      tr.appendChild(el('td', 'num', item.display));
      tr.appendChild(el('td', 'num', String(item.year)));
      tr.appendChild(el('td', null, item.source));
      tbody.appendChild(tr);
    });
    var extra = [
      ['Prefecture populations (47 rows)', '553,407 – 14,047,594', '2020', 'Statistics Bureau of Japan, Population Census'],
      ['GDP per person', '¥4.92 million', '2024', 'Computed: nominal GDP ÷ population (figures above)'],
      ['Employed share of the labour force', '97.5%', '2024', 'Computed: 100 minus the unemployment rate'],
      ['Regional population shares', 'see Population view', '2020', 'Computed: census rows summed by Statistics Bureau region grouping']
    ];
    extra.forEach(function (row) {
      var tr = document.createElement('tr');
      tr.appendChild(el('td', null, row[0]));
      tr.appendChild(el('td', 'num', row[1]));
      tr.appendChild(el('td', 'num', row[2]));
      tr.appendChild(el('td', null, row[3]));
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    scroller.appendChild(table);
    section.appendChild(scroller);

    var methods = el('div', 'methods');
    methods.appendChild(el('h2', null, 'Methods and notes'));
    var list = document.createElement('ul');
    [
      'Shares in the prefecture table are shares of the 47 rows’ census total (' + fmtInt(censusTotal()) + ' people), not of the 2024 population estimate.',
      'GDP per person is nominal GDP divided by the 2024 population estimate, rounded to two decimals.',
      'The employed share is 100 minus the unemployment rate; it is a restatement of the same survey, not a separate count.',
      'The replacement fertility level of about 2.1 children per woman is the conventional reference point demographers use, not a published statistic.',
      'Regions follow the Statistics Bureau grouping: Mie is counted in Chubu, and Okinawa with Kyushu.',
      'Figures are shown as published. Where a publication revises a figure, this site shows the latest published value and its year.'
    ].forEach(function (text) {
      list.appendChild(el('li', null, text));
    });
    methods.appendChild(list);
    section.appendChild(methods);

    app.appendChild(section);
  }

  /* --------------------------------------------------------------- router */

  var routes = {
    '': renderOverview,
    'population': renderPopulation,
    'economy': renderEconomy,
    'prices': renderPrices,
    'sources': renderSources
  };

  var titles = {
    '': 'Japan by the Numbers — Japan’s official statistics, plainly',
    'population': 'Population — Japan by the Numbers',
    'economy': 'Economy — Japan by the Numbers',
    'prices': 'Prices & daily life — Japan by the Numbers',
    'sources': 'Sources — Japan by the Numbers'
  };

  function route() {
    var hash = window.location.hash.replace(/^#\/?/, '');
    if (!Object.prototype.hasOwnProperty.call(routes, hash)) hash = '';
    var app = document.getElementById('app');
    app.innerHTML = '';
    routes[hash](app);
    document.title = titles[hash];
    var links = document.querySelectorAll('.site-nav a');
    links.forEach(function (link) {
      var target = link.getAttribute('href').replace(/^#\/?/, '');
      if (target === hash) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', route);
  route();
})();
