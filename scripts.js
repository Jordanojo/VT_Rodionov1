const tickers = ['LKOH', 'ROSN', 'GMKN', 'NVTK', 'TATN'];

const badgeColors = {
  LKOH: '#dc2626',
  ROSN: '#eab308',
  GMKN: '#2563eb',
  NVTK: '#0284c7',
  TATN: '#16a34a'
};

const MOEX_BASE = 'https://moex.com';

let chartInstance = null;
const chartsCache = {};

function formatMarketCap(cap) {
  if (cap >= 1e12) {
    return (cap / 1e12).toFixed(2).replace('.', ',') + ' трлн ₽';
  }
  return (cap / 1e9).toFixed(2).replace('.', ',') + ' млрд ₽';
}

// Запрос с таймаутом 10 секунд, чтобы не висел вечно
async function fetchWithTimeout(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function initCompanies() {
  const url = `${MOEX_BASE}.json?securities=${tickers.join(',')}&iss.only=securities,marketdata&iss.meta=off`;

  try {
    const json = await fetchWithTimeout(url);

    const secBlock = json.securities;
    const mktBlock = json.marketdata;

    const secIdIdx = secBlock.columns.indexOf('SECID');
    const nameIdx = secBlock.columns.indexOf('SHORTNAME');
    const issueSizeIdx = secBlock.columns.indexOf('ISSUESIZE');

    const securitiesInfo = {};
    secBlock.data.forEach(row => {
      const ticker = row[secIdIdx];
      securitiesInfo[ticker] = {
        name: row[nameIdx],
        issueSize: row[issueSizeIdx]
      };
    });

    const mktSecIdIdx = mktBlock.columns.indexOf('SECID');
    const lastIdx = mktBlock.columns.indexOf('LAST');
    const prevPriceIdx = mktBlock.columns.indexOf('PREVPRICE');
    const marketPriceIdx = mktBlock.columns.indexOf('MARKETPRICE');

    const companiesMap = {};
    mktBlock.data.forEach(row => {
      const ticker = row[mktSecIdIdx];
      const info = securitiesInfo[ticker];
      if (!info || !info.issueSize) return;

      let price = row[lastIdx];
      if (!price || price <= 0) price = row[marketPriceIdx];
      if (!price || price <= 0) price = row[prevPriceIdx];

      if (price) {
        companiesMap[ticker] = {
          ticker,
          name: info.name,
          marketCap: price * info.issueSize
        };
      }
    });

    const listEl = document.getElementById('company-list');
    listEl.innerHTML = '';

    tickers.forEach((ticker, index) => {
      const company = companiesMap[ticker];
      if (!company) return;

      const btn = document.createElement('button');
      btn.className = 'company-btn';
      btn.dataset.ticker = company.ticker;

      btn.innerHTML = `
        <div class="company-badge" style="background-color: ${badgeColors[ticker] || '#3b82f6'}">
          ${company.ticker.slice(0, 2)}
        </div>
        <div class="company-info">
          <span class="company-ticker">${company.ticker}</span>
          <span class="company-name">${company.name}</span>
          <span class="company-cap">${formatMarketCap(company.marketCap)}</span>
        </div>
      `;

      btn.addEventListener('click', () => {
        document.querySelectorAll('.company-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        loadChart(company.ticker);
      });

      listEl.appendChild(btn);

      if (index === 0) {
        btn.classList.add('active');
        loadChart(company.ticker);
      }
    });
  } catch (error) {
    console.error('Ошибка загрузки:', error);
    document.getElementById('company-list').innerHTML = 
      '<div class="loading">Биржа не отвечает или включён VPN. Попробуйте обновить страницу.</div>';
  }
}

async function loadChart(ticker) {
  const dateRangeEl = document.getElementById('date-range');
  dateRangeEl.textContent = `Загрузка графика ${ticker}...`;

  const till = new Date();
  const from = new Date();
  from.setMonth(till.getMonth() - 1);

  const formatDate = (d) => d.toISOString().slice(0, 10);
  const fromStr = formatDate(from);
  const tillStr = formatDate(till);

  try {
    let block;
    if (chartsCache[ticker]) {
      block = chartsCache[ticker];
    } else {
      const url = `${MOEX_BASE}/${ticker}/candles.json?from=${fromStr}&till=${tillStr}&interval=24&iss.meta=off`;
      const data = await fetchWithTimeout(url);
      block = data.candles;
      chartsCache[ticker] = block;
    }

    const closeIndex = block.columns.indexOf('close');
    const beginIndex = block.columns.indexOf('begin');

    const labels = block.data.map(row => row[beginIndex].slice(0, 10));
    const prices = block.data.map(row => row[closeIndex]);

    if (labels.length > 0) {
      dateRangeEl.textContent = `Данные за ${labels[0]} — ${labels[labels.length - 1]}`;
    } else {
      dateRangeEl.textContent = `Нет данных за период ${fromStr} — ${tillStr}`;
    }

    if (chartInstance) {
      chartInstance.destroy();
    }

    const ctx = document.getElementById('myChart');
    chartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: `${ticker} — цена закрытия, ₽`,
          data: prices,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.12)',
          borderWidth: 2.5,
          pointRadius: 3,
          pointBackgroundColor: '#3b82f6',
          fill: true,
          tension: 0.25
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            title: {
              display: true,
              text: 'Дата',
              color: '#64748b'
            },
            ticks: {
              maxRotation: 45,
              minRotation: 45
            }
          },
          y: {
            beginAtZero: false,
            title: {
              display: true,
              text: 'Цена, ₽',
              color: '#64748b'
            }
          }
        }
      }
    });
  } catch (error) {
    console.error('Ошибка графика:', error);
    dateRangeEl.textContent = `Не удалось загрузить график ${ticker}`;
  }
}

initCompanies();
