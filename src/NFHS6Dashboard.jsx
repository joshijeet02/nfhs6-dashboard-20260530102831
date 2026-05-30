import React, { useDeferredValue, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Database,
  Filter,
  Info,
  LayoutDashboard,
  Map as MapIcon,
  Search,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

/**
 * DATASET: ASSEMBLING MASTER DATA
 * High-fidelity extraction from PDF (NFHS-6, NFHS-5) and official external (NFHS-4)
 * Polarity: 'high' = higher is better (e.g., Vaccination); 'low' = lower is better (e.g., Stunting)
 */
const INDICATOR_METADATA = {
  tfr: {
    name: 'Total fertility rate (children per woman)',
    unit: 'Rate',
    category: 'Marriage and Fertility',
    polarity: 'low',
    isMajor: true,
    footnote: 'Average number of children a woman would have in her lifetime.',
  },
  inst_birth: {
    name: 'Institutional births (%)',
    unit: '%',
    category: 'Delivery Care',
    polarity: 'high',
    isMajor: true,
    footnote: 'Births occurring in a medical facility.',
  },
  stunting: {
    name: 'Children under 5 years who are stunted (%)',
    unit: '%',
    category: 'Nutrition',
    polarity: 'low',
    isMajor: true,
    footnote: 'Height-for-age below -2 SD from WHO standards.',
  },
  vaccination: {
    name: 'Children age 12-23 months fully vaccinated (%)',
    unit: '%',
    category: 'Child Vaccinations',
    polarity: 'high',
    isMajor: true,
    footnote: 'BCG, Measles/MR, and 3 doses each of Polio and DPT/Pentavalent.',
  },
  schooling: {
    name: 'Women with 10 or more years of schooling (%)',
    unit: '%',
    category: 'Characteristics of Adults',
    polarity: 'high',
    isMajor: true,
    footnote: 'Proportion of women age 15-49 with secondary education or more.',
  },
  electricity: {
    name: 'Population living in households with electricity (%)',
    unit: '%',
    category: 'Population Profile',
    polarity: 'high',
    isMajor: false,
    footnote: 'Percentage of households with power access.',
  },
  child_marriage: {
    name: 'Women age 20-24 years married before age 18 (%)',
    unit: '%',
    category: 'Marriage and Fertility',
    polarity: 'low',
    isMajor: true,
    footnote: 'A key indicator of early marriage prevalence.',
  },
  internet: {
    name: 'Women who have ever used the internet (%)',
    unit: '%',
    category: 'Characteristics of Adults',
    polarity: 'high',
    isMajor: false,
    footnote: 'Digital access parity.',
  },
  anaemia: {
    name: 'All women age 15-49 years who are anaemic (%)',
    unit: '%',
    category: 'Maternal Health',
    polarity: 'low',
    isMajor: true,
    footnote: 'Hb < 12.0 g/dl for non-pregnant and < 11.0 g/dl for pregnant women.',
  },
};

const MASTER_DATA = [
  { state: 'India', id: 'tfr', n6u: 1.6, n6r: 2.1, n6t: 2.0, n5t: 2.0, n4t: 2.2 },
  { state: 'India', id: 'inst_birth', n6u: 95.2, n6r: 89.0, n6t: 90.6, n5t: 88.6, n4t: 78.9 },
  { state: 'India', id: 'stunting', n6u: 23.9, n6r: 30.9, n6t: 29.3, n5t: 35.5, n4t: 38.4 },
  { state: 'India', id: 'vaccination', n6u: 81.0, n6r: 83.1, n6t: 82.6, n5t: 76.6, n4t: 62.0 },
  { state: 'India', id: 'schooling', n6u: 61.5, n6r: 39.7, n6t: 46.4, n5t: 41.0, n4t: 35.7 },
  { state: 'India', id: 'anaemia', n6u: 'NA', n6r: 'NA', n6t: 'NA', n5t: 57.0, n4t: 53.0 },

  { state: 'Andhra Pradesh', id: 'tfr', n6u: 1.6, n6r: 2.0, n6t: 1.8, n5t: 1.7, n4t: 1.8 },
  { state: 'Andhra Pradesh', id: 'inst_birth', n6u: 98.4, n6r: 98.4, n6t: 98.4, n5t: 96.5, n4t: 91.6 },
  { state: 'Andhra Pradesh', id: 'stunting', n6u: 21.7, n6r: 25.8, n6t: 24.6, n5t: 31.2, n4t: 31.4 },
  { state: 'Andhra Pradesh', id: 'vaccination', n6u: 87.0, n6r: 88.0, n6t: 87.7, n5t: 73.2, n4t: 65.3 },

  { state: 'Bihar', id: 'tfr', n6u: 2.1, n6r: 2.8, n6t: 2.7, n5t: 3.0, n4t: 3.4 },
  { state: 'Bihar', id: 'inst_birth', n6u: 89.9, n6r: 80.2, n6t: 81.1, n5t: 76.2, n4t: 63.8 },
  { state: 'Bihar', id: 'stunting', n6u: 32.7, n6r: 35.8, n6t: 35.6, n5t: 42.9, n4t: 48.3 },
  { state: 'Bihar', id: 'vaccination', n6u: 77.7, n6r: 77.2, n6t: 77.3, n5t: 71.0, n4t: 61.7 },

  { state: 'Kerala', id: 'tfr', n6u: 1.8, n6r: 1.9, n6t: 1.8, n5t: 1.8, n4t: 1.6 },
  { state: 'Kerala', id: 'inst_birth', n6u: 99.6, n6r: 99.8, n6t: 99.7, n5t: 99.8, n4t: 99.9 },
  { state: 'Kerala', id: 'stunting', n6u: 18.8, n6r: 21.3, n6t: 20.1, n5t: 23.4, n4t: 19.7 },
  { state: 'Kerala', id: 'vaccination', n6u: 85.8, n6r: 84.1, n6t: 84.9, n5t: 78.4, n4t: 82.1 },
];

const STATES = [...new Set(MASTER_DATA.map((entry) => entry.state))];
const CATEGORIES = ['All Categories', ...new Set(Object.values(INDICATOR_METADATA).map((meta) => meta.category))];
const ROUND_LABELS = [
  { key: 'n4t', label: 'NFHS-4' },
  { key: 'n5t', label: 'NFHS-5' },
  { key: 'n6t', label: 'NFHS-6' },
];

const numberFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

const preciseNumberFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const toNumber = (value) => (value === 'NA' || value === null || value === undefined ? null : Number(value));

const formatMetricValue = (value) => {
  const numericValue = toNumber(value);
  return numericValue === null ? 'NA' : preciseNumberFormatter.format(numericValue);
};

const formatChartValue = (value, unit) => {
  const numericValue = toNumber(value);
  if (numericValue === null) return 'NA';
  return unit === '%' ? `${preciseNumberFormatter.format(numericValue)}%` : preciseNumberFormatter.format(numericValue);
};

const calculateChange = (current, previous) => {
  const currentValue = toNumber(current);
  const previousValue = toNumber(previous);
  if (currentValue === null || previousValue === null) return null;
  return currentValue - previousValue;
};

const getImprovementStatus = (change, polarity) => {
  if (change === null) return 'neutral';
  if (change === 0) return 'neutral';
  if (polarity === 'high') return change > 0 ? 'good' : 'bad';
  return change < 0 ? 'good' : 'bad';
};

const formatChange = (value, unit) => {
  if (value === null) return 'No trend';
  const prefix = value > 0 ? '+' : '';
  return `${prefix}${preciseNumberFormatter.format(value)}${unit === '%' ? ' pp' : ''}`;
};

const formatGap = (value, unit) => {
  if (value === null) return 'NA';
  return `${preciseNumberFormatter.format(Math.abs(value))}${unit === '%' ? ' pp' : ''}`;
};

const getStatusClasses = (status) => {
  if (status === 'good') return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200';
  if (status === 'bad') return 'bg-rose-50 text-rose-700 ring-1 ring-rose-200';
  return 'bg-slate-100 text-slate-700 ring-1 ring-slate-200';
};

const getStatusIcon = (status) => {
  if (status === 'good') return <CheckCircle2 className="h-3.5 w-3.5" />;
  if (status === 'bad') return <AlertCircle className="h-3.5 w-3.5" />;
  return <Info className="h-3.5 w-3.5" />;
};

const getTrendIcon = (status) => {
  if (status === 'good') return <TrendingUp className="h-3.5 w-3.5" />;
  if (status === 'bad') return <TrendingDown className="h-3.5 w-3.5" />;
  return <Info className="h-3.5 w-3.5" />;
};

const shortenIndicatorName = (name) =>
  name
    .replace('Children age 12-23 months ', '')
    .replace('Children under 5 years who are ', '')
    .replace('Women age 20-24 years ', '')
    .replace('Population living in households with ', '')
    .replace('Women with 10 or more years of ', '')
    .replace('All women age 15-49 years who are ', '')
    .replace(/\s*\(.+\)/, '')
    .trim();

const matchesSearch = (meta, searchTerm) => {
  if (!searchTerm) return true;
  const haystack = [meta.name, meta.category, meta.footnote].join(' ').toLowerCase();
  return haystack.includes(searchTerm.toLowerCase());
};

const DashboardTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-xl backdrop-blur">
      <div className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</div>
      <div className="space-y-1.5">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-sm">
            <div className="flex items-center gap-2 text-slate-600">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
              <span>{entry.name}</span>
            </div>
            <span className="font-semibold text-slate-900">{entry.value ?? 'NA'}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const NFHS6Dashboard = () => {
  const [selectedState, setSelectedState] = useState('India');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedFocusId, setSelectedFocusId] = useState('vaccination');

  const deferredSearchTerm = useDeferredValue(searchTerm);

  const stateData = useMemo(
    () => MASTER_DATA.filter((entry) => entry.state === selectedState),
    [selectedState],
  );
  const indiaBenchmark = useMemo(
    () => MASTER_DATA.filter((entry) => entry.state === 'India'),
    [],
  );

  const stateDataById = useMemo(
    () => Object.fromEntries(stateData.map((entry) => [entry.id, entry])),
    [stateData],
  );
  const indiaDataById = useMemo(
    () => Object.fromEntries(indiaBenchmark.map((entry) => [entry.id, entry])),
    [indiaBenchmark],
  );

  const filteredData = useMemo(() => {
    return stateData
      .filter((entry) => {
        const meta = INDICATOR_METADATA[entry.id];
        const categoryMatch = selectedCategory === 'All Categories' || meta.category === selectedCategory;
        return categoryMatch && matchesSearch(meta, deferredSearchTerm.trim());
      })
      .sort((left, right) => {
        const leftMeta = INDICATOR_METADATA[left.id];
        const rightMeta = INDICATOR_METADATA[right.id];
        if (leftMeta.isMajor !== rightMeta.isMajor) return leftMeta.isMajor ? -1 : 1;
        return leftMeta.name.localeCompare(rightMeta.name);
      });
  }, [deferredSearchTerm, selectedCategory, stateData]);

  const activeFocusId = filteredData.some((entry) => entry.id === selectedFocusId)
    ? selectedFocusId
    : filteredData[0]?.id || stateData[0]?.id || 'vaccination';

  const activeFocusMeta = INDICATOR_METADATA[activeFocusId];
  const activeFocusStateData = stateDataById[activeFocusId];
  const activeFocusIndiaData = indiaDataById[activeFocusId];

  const focusTrendData = useMemo(() => {
    return ROUND_LABELS.map((round) => ({
      round: round.label,
      stateValue: toNumber(activeFocusStateData?.[round.key]),
      indiaValue: toNumber(activeFocusIndiaData?.[round.key]),
    })).filter((entry) => entry.stateValue !== null || entry.indiaValue !== null);
  }, [activeFocusIndiaData, activeFocusStateData]);

  const comparisonChartData = useMemo(() => {
    return filteredData
      .filter((entry) => toNumber(entry.n6t) !== null)
      .slice(0, 6)
      .map((entry) => ({
        indicator: shortenIndicatorName(INDICATOR_METADATA[entry.id].name),
        fullName: INDICATOR_METADATA[entry.id].name,
        selectedTotal: toNumber(entry.n6t),
        indiaTotal: toNumber(indiaDataById[entry.id]?.n6t),
        urban: toNumber(entry.n6u),
        rural: toNumber(entry.n6r),
        total: toNumber(entry.n6t),
      }));
  }, [filteredData, indiaDataById]);

  const gapChartData = useMemo(() => {
    return filteredData
      .filter((entry) => toNumber(entry.n6u) !== null && toNumber(entry.n6r) !== null)
      .map((entry) => ({
        id: entry.id,
        indicator: shortenIndicatorName(INDICATOR_METADATA[entry.id].name),
        fullName: INDICATOR_METADATA[entry.id].name,
        unit: INDICATOR_METADATA[entry.id].unit,
        urban: toNumber(entry.n6u),
        rural: toNumber(entry.n6r),
        gap: Math.abs(toNumber(entry.n6u) - toNumber(entry.n6r)),
      }))
      .sort((left, right) => right.gap - left.gap)
      .slice(0, 6);
  }, [filteredData]);

  const largestGapIndicator = useMemo(() => {
    if (!gapChartData.length) return null;
    return gapChartData[0];
  }, [gapChartData]);

  const rankedChangeInsights = useMemo(() => {
    const rankedItems = filteredData
      .map((entry) => {
        const meta = INDICATOR_METADATA[entry.id];
        const change = calculateChange(entry.n6t, entry.n5t);
        if (change === null) return null;

        return {
          id: entry.id,
          change,
          score: meta.polarity === 'high' ? change : -change,
        };
      })
      .filter(Boolean)
      .sort((left, right) => right.score - left.score);

    return {
      strongestGain: rankedItems.find((entry) => entry.score > 0) || null,
      biggestConcern: [...rankedItems].reverse().find((entry) => entry.score < 0) || null,
    };
  }, [filteredData]);

  const headlineIndicators = useMemo(() => {
    const candidateSet = filteredData.filter((entry) => INDICATOR_METADATA[entry.id]?.isMajor);
    if (candidateSet.length) return candidateSet.slice(0, 4);

    const fallbackSet = filteredData.length ? filteredData : stateData;
    return fallbackSet.slice(0, 4);
  }, [filteredData, stateData]);

  const hasActiveFilters = searchTerm.trim() || selectedCategory !== 'All Categories';

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,116,144,0.10),transparent_28%),radial-gradient(circle_at_top_right,_rgba(245,158,11,0.14),transparent_32%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_46%,_#f8fafc_100%)] pb-20 text-slate-900">
      <header className="sticky top-0 z-50 border-b border-white/60 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-700">
                <Sparkles className="h-3.5 w-3.5" />
                Provisional NFHS-6 Explorer
              </div>
              <h1 className="flex items-center gap-3 text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
                <LayoutDashboard className="h-7 w-7 text-cyan-700" />
                NFHS-6 Interactive Dashboard (2023-24)
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Compare survey rounds, scan urban-rural gaps, and benchmark each state against the India total without leaving a single view.
              </p>
              <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                Source: IIPS Fact Sheets (Published May 2026)
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search indicators, categories, notes..."
                  className="w-full rounded-2xl border border-slate-200 bg-white px-11 py-3 text-sm shadow-sm outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
                  onChange={(event) => setSearchTerm(event.target.value)}
                  value={searchTerm}
                />
              </label>

              <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm">
                <Filter className="h-4 w-4 text-slate-400" />
                <select
                  className="w-full bg-transparent font-medium text-slate-700 outline-none"
                  value={selectedCategory}
                  onChange={(event) => setSelectedCategory(event.target.value)}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap gap-2">
              {STATES.map((stateName) => (
                <button
                  key={stateName}
                  type="button"
                  onClick={() => setSelectedState(stateName)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    selectedState === stateName
                      ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/10'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {stateName}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
              <span className="rounded-full bg-white px-3 py-2 ring-1 ring-slate-200">
                {filteredData.length} indicator{filteredData.length === 1 ? '' : 's'} in view
              </span>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('All Categories');
                  }}
                  className="rounded-full bg-amber-50 px-3 py-2 text-amber-700 ring-1 ring-amber-200 transition hover:bg-amber-100"
                >
                  Reset filters
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pt-8">
        <section className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {headlineIndicators.map((indicator) => {
            const meta = INDICATOR_METADATA[indicator.id];
            const changeVsFive = calculateChange(indicator.n6t, indicator.n5t);
            const status = getImprovementStatus(changeVsFive, meta.polarity);
            const indiaDelta = selectedState === 'India' ? null : calculateChange(indicator.n6t, indiaDataById[indicator.id]?.n6t);
            const urbanRuralGap = calculateChange(indicator.n6u, indicator.n6r);

            return (
              <article
                key={indicator.id}
                className="overflow-hidden rounded-[28px] border border-white/70 bg-white/90 p-5 shadow-[0_18px_60px_-36px_rgba(15,23,42,0.45)] backdrop-blur"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700">
                    <Info className="h-4 w-4" />
                  </span>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${getStatusClasses(status)}`}>
                    {getTrendIcon(status)}
                    {formatChange(changeVsFive, meta.unit)}
                  </span>
                </div>

                <div className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">{meta.category}</div>
                <h2 className="mt-2 text-base font-bold leading-6 text-slate-900">{meta.name}</h2>
                <div className="mt-4 flex items-end gap-2">
                  <span className="text-4xl font-black tracking-tight text-slate-900">{formatMetricValue(indicator.n6t)}</span>
                  <span className="pb-1 text-sm font-semibold text-slate-400">{meta.unit}</span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-2xl bg-slate-50 px-3 py-2">
                    <div className="text-slate-400">NFHS-5</div>
                    <div className="mt-1 font-bold text-slate-700">{formatMetricValue(indicator.n5t)}</div>
                  </div>
                  <div className="rounded-2xl bg-slate-50 px-3 py-2">
                    <div className="text-slate-400">NFHS-4</div>
                    <div className="mt-1 font-bold text-slate-700">{formatMetricValue(indicator.n4t)}</div>
                  </div>
                </div>

                <div className="mt-4 border-t border-dashed border-slate-200 pt-4 text-xs text-slate-500">
                  {selectedState === 'India' ? (
                    <div className="flex items-center justify-between gap-4">
                      <span>Urban-rural gap</span>
                      <span className="font-bold text-slate-800">
                        {formatGap(urbanRuralGap, meta.unit)}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-4">
                      <span>Vs India total</span>
                      <span className="font-bold text-slate-800">
                        {indiaDelta === null ? 'NA' : formatChange(indiaDelta, meta.unit)}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>

        <section className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
          <div className="rounded-[32px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_60px_-36px_rgba(15,23,42,0.45)]">
            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-700">Trend View</div>
                <h2 className="mt-1 flex items-center gap-2 text-xl font-black tracking-tight text-slate-900">
                  <TrendingUp className="h-5 w-5 text-cyan-700" />
                  Longitudinal trend spotlight
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Track the selected indicator across NFHS-4, NFHS-5, and NFHS-6, with an India benchmark when applicable.
                </p>
              </div>

              <label className="flex min-w-[260px] items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
                <BarChart3 className="h-4 w-4 text-slate-400" />
                <select
                  className="w-full bg-transparent font-semibold text-slate-700 outline-none"
                  value={activeFocusId}
                  onChange={(event) => setSelectedFocusId(event.target.value)}
                >
                  {filteredData.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {INDICATOR_METADATA[entry.id].name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mb-5 grid gap-4 rounded-3xl bg-slate-50 p-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div>
                <div className="text-sm font-bold text-slate-900">{activeFocusMeta?.name}</div>
                <p className="mt-1 text-xs leading-5 text-slate-500">{activeFocusMeta?.footnote}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full bg-white px-3 py-2 text-slate-600 ring-1 ring-slate-200">
                  {selectedState}: {formatChartValue(activeFocusStateData?.n6t, activeFocusMeta?.unit)}
                </span>
                {selectedState !== 'India' ? (
                  <span className="rounded-full bg-white px-3 py-2 text-amber-700 ring-1 ring-amber-200">
                    India: {formatChartValue(activeFocusIndiaData?.n6t, activeFocusMeta?.unit)}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="h-[360px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={focusTrendData} margin={{ top: 16, right: 24, left: 0, bottom: 10 }}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="round" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<DashboardTooltip />} />
                  <Legend />
                  {selectedState !== 'India' ? (
                    <ReferenceLine
                      y={toNumber(activeFocusIndiaData?.n6t)}
                      stroke="#f59e0b"
                      strokeDasharray="4 4"
                      ifOverflow="extendDomain"
                      label={{ value: 'India NFHS-6', position: 'insideTopRight', fill: '#92400e', fontSize: 11 }}
                    />
                  ) : null}
                  <Line
                    type="monotone"
                    dataKey="stateValue"
                    name={selectedState}
                    stroke="#0f766e"
                    strokeWidth={3}
                    dot={{ r: 5, strokeWidth: 2, fill: '#ffffff' }}
                    activeDot={{ r: 6 }}
                    connectNulls
                  />
                  {selectedState !== 'India' ? (
                    <Line
                      type="monotone"
                      dataKey="indiaValue"
                      name="India"
                      stroke="#f59e0b"
                      strokeWidth={3}
                      strokeDasharray="6 4"
                      dot={{ r: 4, strokeWidth: 2, fill: '#ffffff' }}
                      activeDot={{ r: 5 }}
                      connectNulls
                    />
                  ) : null}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid gap-6">
            <div className="rounded-[32px] border border-white/70 bg-slate-900 p-6 text-white shadow-[0_18px_60px_-36px_rgba(15,23,42,0.65)]">
              <div className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-200">Automated readout</div>
              <h2 className="mt-2 flex items-center gap-2 text-xl font-black tracking-tight">
                <Sparkles className="h-5 w-5 text-cyan-300" />
                What stands out
              </h2>

              <div className="mt-6 space-y-4">
                <div className="rounded-3xl bg-white/10 p-4">
                  <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300">Largest urban-rural gap</div>
                  <p className="mt-2 text-sm leading-6 text-slate-100">
                    {largestGapIndicator ? (
                      <>
                        <span className="font-bold">{selectedState}</span> shows its widest divide in{' '}
                        <span className="font-bold">{largestGapIndicator.fullName}</span>, with a gap of{' '}
                        <span className="font-bold">
                          {formatGap(largestGapIndicator.gap, largestGapIndicator.unit)}
                        </span>
                        .
                      </>
                    ) : (
                      'There is not enough NFHS-6 urban-rural data in the current view to calculate a gap.'
                    )}
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
                  <div className="rounded-3xl bg-emerald-400/10 p-4">
                    <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-200">Strongest gain since NFHS-5</div>
                    <p className="mt-2 text-sm leading-6 text-slate-100">
                      {rankedChangeInsights.strongestGain ? (
                        <>
                          <span className="font-bold">
                            {INDICATOR_METADATA[rankedChangeInsights.strongestGain.id].name}
                          </span>{' '}
                          improved by{' '}
                          <span className="font-bold">
                            {formatChange(
                              rankedChangeInsights.strongestGain.change,
                              INDICATOR_METADATA[rankedChangeInsights.strongestGain.id].unit,
                            )}
                          </span>
                          .
                        </>
                      ) : (
                        'No comparable NFHS-5 to NFHS-6 change is available in the current slice.'
                      )}
                    </p>
                  </div>

                  <div className="rounded-3xl bg-rose-400/10 p-4">
                    <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-rose-200">Needs attention</div>
                    <p className="mt-2 text-sm leading-6 text-slate-100">
                      {rankedChangeInsights.biggestConcern ? (
                        <>
                          <span className="font-bold">
                            {INDICATOR_METADATA[rankedChangeInsights.biggestConcern.id].name}
                          </span>{' '}
                          moved in the wrong direction by{' '}
                          <span className="font-bold">
                            {formatChange(
                              rankedChangeInsights.biggestConcern.change,
                              INDICATOR_METADATA[rankedChangeInsights.biggestConcern.id].unit,
                            )}
                          </span>
                          .
                        </>
                      ) : (
                        'No indicator in the current slice shows a clear regression versus NFHS-5.'
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[32px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_60px_-36px_rgba(15,23,42,0.45)]">
              <h2 className="flex items-center gap-2 text-lg font-black tracking-tight text-slate-900">
                <MapIcon className="h-5 w-5 text-cyan-700" />
                Urban-rural snapshot
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Highest current gaps in the active slice. This replaces the old percentage-position bar, which broke for non-percentage indicators like TFR.
              </p>

              <div className="mt-5 space-y-4">
                {gapChartData.length ? (
                  gapChartData.map((entry) => (
                    <div key={entry.fullName}>
                      <div className="mb-2 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-slate-800">{entry.fullName}</div>
                          <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                            Gap {formatGap(entry.gap, entry.unit)}
                          </div>
                        </div>
                        <div className="text-right text-xs text-slate-500">
                          <div>Urban {numberFormatter.format(entry.urban)}</div>
                          <div>Rural {numberFormatter.format(entry.rural)}</div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div>
                          <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                            <span>Urban</span>
                            <span>{numberFormatter.format(entry.urban)}</span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-cyan-600"
                              style={{ width: `${Math.min((entry.urban / Math.max(entry.urban, entry.rural, 1)) * 100, 100)}%` }}
                            />
                          </div>
                        </div>
                        <div>
                          <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                            <span>Rural</span>
                            <span>{numberFormatter.format(entry.rural)}</span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-amber-400"
                              style={{ width: `${Math.min((entry.rural / Math.max(entry.urban, entry.rural, 1)) * 100, 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                    No urban-rural gap data matches the current filters.
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="comparison-panel" className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="rounded-[32px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_60px_-36px_rgba(15,23,42,0.45)]">
            <div className="mb-4">
              <div className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-700">Benchmark View</div>
              <h2 className="mt-1 text-xl font-black tracking-tight text-slate-900">
                {selectedState === 'India' ? 'Urban, rural, and total split' : `${selectedState} vs India on NFHS-6`}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {selectedState === 'India'
                  ? 'Compare total, urban, and rural values within India for the indicators in view.'
                  : 'See where the selected state is outperforming or lagging the national total in the current slice.'}
              </p>
            </div>

            <div className="h-[360px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={comparisonChartData}
                  layout="vertical"
                  margin={{ top: 8, right: 18, left: 18, bottom: 8 }}
                  barCategoryGap={18}
                >
                  <CartesianGrid horizontal stroke="#e2e8f0" strokeDasharray="4 4" />
                  <XAxis type="number" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="indicator"
                    width={118}
                    tick={{ fontSize: 12, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<DashboardTooltip />} />
                  <Legend />
                  {selectedState === 'India' ? (
                    <>
                      <Bar dataKey="urban" name="Urban" fill="#0f766e" radius={[0, 8, 8, 0]} />
                      <Bar dataKey="rural" name="Rural" fill="#f59e0b" radius={[0, 8, 8, 0]} />
                      <Bar dataKey="total" name="Total" fill="#1d4ed8" radius={[0, 8, 8, 0]} />
                    </>
                  ) : (
                    <>
                      <Bar dataKey="selectedTotal" name={selectedState} fill="#0f766e" radius={[0, 8, 8, 0]} />
                      <Bar dataKey="indiaTotal" name="India" fill="#f59e0b" radius={[0, 8, 8, 0]} />
                    </>
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-[32px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_60px_-36px_rgba(15,23,42,0.45)]">
            <div className="mb-4">
              <div className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-700">Indicator Context</div>
              <h2 className="mt-1 text-xl font-black tracking-tight text-slate-900">Why this metric matters</h2>
              <p className="mt-2 text-sm text-slate-500">
                Use the spotlight indicator to keep the narrative grounded while you compare the rest of the dashboard.
              </p>
            </div>

            <div className="rounded-[28px] bg-slate-900 p-6 text-white">
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-200">Focus indicator</div>
              <h3 className="mt-2 text-2xl font-black tracking-tight">{activeFocusMeta?.name}</h3>
              <p className="mt-4 text-sm leading-6 text-slate-200">{activeFocusMeta?.footnote}</p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-white/10 p-4">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-slate-300">NFHS-6 total</div>
                  <div className="mt-2 text-3xl font-black">{formatMetricValue(activeFocusStateData?.n6t)}</div>
                  <div className="mt-1 text-sm text-slate-300">{activeFocusMeta?.unit}</div>
                </div>
                <div className="rounded-3xl bg-white/10 p-4">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-slate-300">Change vs NFHS-5</div>
                  <div className="mt-2 flex items-center gap-2 text-2xl font-black">
                    {getStatusIcon(
                      getImprovementStatus(
                        calculateChange(activeFocusStateData?.n6t, activeFocusStateData?.n5t),
                        activeFocusMeta?.polarity,
                      ),
                    )}
                    {formatChange(
                      calculateChange(activeFocusStateData?.n6t, activeFocusStateData?.n5t),
                      activeFocusMeta?.unit,
                    )}
                  </div>
                  <div className="mt-1 text-sm text-slate-300">
                    {selectedState === 'India'
                      ? 'Improvement direction uses the indicator polarity.'
                      : `Against India: ${formatChange(
                          calculateChange(activeFocusStateData?.n6t, activeFocusIndiaData?.n6t),
                          activeFocusMeta?.unit,
                        )}`}
                  </div>
                </div>
              </div>

              <a
                href="#comparison-panel"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-900 transition hover:bg-cyan-50"
              >
                Jump to comparison view
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-[32px] border border-white/70 bg-white/90 shadow-[0_18px_60px_-36px_rgba(15,23,42,0.45)]">
          <div className="flex flex-col gap-3 border-b border-slate-200/70 bg-slate-50/70 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Explorer Table</div>
              <h2 className="mt-1 text-lg font-black tracking-tight text-slate-900">Complete indicator explorer</h2>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full bg-white px-3 py-2 text-slate-600 ring-1 ring-slate-200">
                {selectedCategory}
              </span>
              <span className="rounded-full bg-white px-3 py-2 text-slate-600 ring-1 ring-slate-200">
                Search: {searchTerm.trim() || 'None'}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-white text-xs uppercase tracking-[0.18em] text-slate-400">
                  <th className="px-6 py-4 font-semibold">Indicator</th>
                  <th className="px-4 py-4 font-semibold">Urban</th>
                  <th className="px-4 py-4 font-semibold">Rural</th>
                  <th className="bg-cyan-50/70 px-4 py-4 font-semibold text-cyan-800">NFHS-6</th>
                  <th className="px-4 py-4 font-semibold">NFHS-5</th>
                  <th className="px-4 py-4 font-semibold">NFHS-4</th>
                  <th className="px-4 py-4 font-semibold">
                    {selectedState === 'India' ? 'Gap' : 'Vs India'}
                  </th>
                  <th className="px-4 py-4 text-center font-semibold">Trend</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length ? (
                  filteredData.map((entry) => {
                    const meta = INDICATOR_METADATA[entry.id];
                    const changeVsFive = calculateChange(entry.n6t, entry.n5t);
                    const status = getImprovementStatus(changeVsFive, meta.polarity);
                    const benchmarkValue =
                      selectedState === 'India'
                        ? calculateChange(entry.n6u, entry.n6r)
                        : calculateChange(entry.n6t, indiaDataById[entry.id]?.n6t);

                    return (
                      <tr key={entry.id} className="border-b border-slate-100 transition hover:bg-slate-50/80">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-800">{meta.name}</div>
                          <div className="mt-1 text-[11px] uppercase tracking-[0.14em] text-slate-400">{meta.category}</div>
                        </td>
                        <td className="px-4 py-4 font-medium text-slate-600">{formatMetricValue(entry.n6u)}</td>
                        <td className="px-4 py-4 font-medium text-slate-600">{formatMetricValue(entry.n6r)}</td>
                        <td className="bg-cyan-50/70 px-4 py-4 font-black text-cyan-900">{formatMetricValue(entry.n6t)}</td>
                        <td className="px-4 py-4 text-slate-500">{formatMetricValue(entry.n5t)}</td>
                        <td className="px-4 py-4 text-slate-400">{formatMetricValue(entry.n4t)}</td>
                        <td className="px-4 py-4 font-semibold text-slate-700">
                          {selectedState === 'India'
                            ? formatGap(benchmarkValue, meta.unit)
                            : formatChange(benchmarkValue, meta.unit)}
                        </td>
                        <td className="px-4 py-4 text-center">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${getStatusClasses(status)}`}>
                            {getStatusIcon(status)}
                            {formatChange(changeVsFive, meta.unit)}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="px-6 py-14 text-center">
                      <div className="mx-auto max-w-md rounded-[28px] border border-dashed border-slate-200 bg-slate-50 px-6 py-10">
                        <div className="text-lg font-bold text-slate-900">No indicators match the current filters</div>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                          Try clearing the search term or switching back to all categories to widen the view.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchTerm('');
                            setSelectedCategory('All Categories');
                          }}
                          className="mt-5 rounded-full bg-slate-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-800"
                        >
                          Reset filters
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="mx-auto mt-12 grid max-w-7xl grid-cols-1 gap-6 px-6 md:grid-cols-[minmax(0,1.3fr)_minmax(320px,1fr)]">
        <div className="rounded-[32px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_60px_-36px_rgba(15,23,42,0.45)]">
          <h4 className="flex items-center gap-2 text-lg font-black tracking-tight text-slate-900">
            <Database className="h-5 w-5 text-cyan-700" />
            About this data
          </h4>
          <p className="mt-3 text-sm leading-7 text-slate-500">
            This dashboard visualizes provisional NFHS-6 findings. NFHS-5 and NFHS-6 data are extracted directly from the IIPS May 2026 fact sheets,
            while NFHS-4 totals are cross-referenced from official national reports for longitudinal context. Some cells show NA where definitions changed
            between rounds or where data is not available in a directly comparable form.
          </p>
        </div>

        <div className="rounded-[32px] bg-slate-900 p-6 text-white shadow-[0_18px_60px_-36px_rgba(15,23,42,0.65)]">
          <div className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-200">Benchmark workflow</div>
          <h4 className="mt-2 text-2xl font-black tracking-tight">State comparison view</h4>
          <p className="mt-3 text-sm leading-6 text-slate-200">
            Read {selectedState} against India, inspect its widest equity gap, and keep the focus indicator pinned while you move across the table.
          </p>
          <a
            href="#comparison-panel"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-900 transition hover:bg-cyan-50"
          >
            Open comparison section
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </footer>
    </div>
  );
};

export default NFHS6Dashboard;
