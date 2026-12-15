import { useMemo, useState } from 'react';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import YearSelect from './YearSelect';
import { CUSTOMER_BASE_TREND_BY_YEAR, CUSTOMER_TREND_YEARS } from './reportsAnalyticsData';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

const SERIES = [
  { key: 'healthy', label: 'Healthy (loyal, active, new)', color: '#4B0FD0' },
  { key: 'attention', label: 'Needs attention (at-risk)', color: '#EA6A1E' },
  { key: 'lost', label: 'Lost or lapsing (inactive, churned)', color: '#E6DFF5' },
];

const pointTotal = (point) => point.healthy + point.attention + point.lost;
const healthyShare = (point) => Math.round((point.healthy / pointTotal(point)) * 100);
const formatK = (value) => `${(value / 1000).toFixed(1)}k`;
// Twelve bars get crowded in narrow cards; below this slot width, label every other month.
const MIN_LABEL_SLOT = 38;

// Draws each month's total above its stacked bar. Totals travel via plugin options because
// react-chartjs-2 strips unknown keys from `data`.
const totalLabelsPlugin = {
  id: 'stackTotals',
  afterDatasetsDraw(chart) {
    const { ctx, data } = chart;
    const totals = chart.options.plugins.stackTotals?.totals;
    if (!totals) return;
    const lastMeta = chart.getDatasetMeta(data.datasets.length - 1);
    const sparse = chart.width / data.labels.length < MIN_LABEL_SLOT;

    ctx.save();
    ctx.font = '600 11px sans-serif';
    ctx.fillStyle = '#0B1354';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    lastMeta.data.forEach((bar, index) => {
      if (sparse && index % 2 === 1) return;
      ctx.fillText(formatK(totals[index]), bar.x, bar.y - 6);
    });
    ctx.restore();
  },
};

function buildChartData(points) {
  return {
    labels: points.map((point) => point.month),
    datasets: SERIES.map((series) => ({
      label: series.label,
      data: points.map((point) => point[series.key]),
      backgroundColor: series.color,
      borderWidth: 0,
      barPercentage: 0.68,
      categoryPercentage: 0.9,
    })),
  };
}

const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  layout: { padding: { top: 22 } },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#0B1354',
      padding: 12,
      cornerRadius: 4,
      callbacks: {
        label: (item) => ` ${item.dataset.label}: ${item.parsed.y.toLocaleString()}`,
        footer: (items) =>
          `Total: ${items.reduce((sum, item) => sum + item.parsed.y, 0).toLocaleString()}`,
      },
    },
  },
  scales: {
    x: {
      stacked: true,
      grid: { display: false },
      border: { display: false },
      ticks: { color: '#717171', font: { size: 12 } },
    },
    y: {
      stacked: true,
      beginAtZero: true,
      suggestedMax: 60000,
      border: { display: false },
      grid: { color: 'rgba(11,19,84,0.06)' },
      ticks: {
        color: '#717171',
        font: { size: 11 },
        stepSize: 25000,
        callback: (value) => (value === 0 ? '0' : `${value / 1000}k`),
      },
    },
  },
};

export default function CustomerBaseTrendChart() {
  const [year, setYear] = useState(CUSTOMER_TREND_YEARS[0]);
  const points = CUSTOMER_BASE_TREND_BY_YEAR[year];
  const chartData = useMemo(() => buildChartData(points), [points]);
  const options = useMemo(
    () => ({
      ...baseOptions,
      plugins: { ...baseOptions.plugins, stackTotals: { totals: points.map(pointTotal) } },
    }),
    [points],
  );
  const first = points[0];
  const last = points[points.length - 1];

  return (
    <section className="flex flex-col rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">
            Your customer base over time
          </h2>
          <p className="mt-1 text-sm text-[#717171]">
            Healthy customers went from {healthyShare(first)}% to {healthyShare(last)}% of your
            base between January and December {year}.
          </p>
        </div>

        <YearSelect value={year} years={CUSTOMER_TREND_YEARS} onChange={setYear} />
      </div>

      <div className="mt-4 h-64 flex-1 sm:h-72">
        <Bar
          data={chartData}
          options={options}
          plugins={[totalLabelsPlugin]}
          aria-label="Stacked bar chart of customers by health group per month"
          role="img"
        />
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
        {SERIES.map((series) => (
          <li key={series.key} className="inline-flex items-center gap-2 text-xs text-[#5B6275]">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: series.color }}
              aria-hidden="true"
            />
            {series.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
