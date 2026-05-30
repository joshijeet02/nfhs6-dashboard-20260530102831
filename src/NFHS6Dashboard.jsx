import React, { useDeferredValue, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Database,
  Download,
  ExternalLink,
  FileWarning,
  Filter,
  Info,
  Landmark,
  MapPinned,
  Search,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingUp,
  UsersRound,
} from 'lucide-react';
import nfhsData from './data/nfhs6-policy-data.json';

const TOPICS = [
  'All topics',
  'Social determinants',
  'Marriage and fertility',
  'Maternal care',
  'Child health and nutrition',
  'NCD risk',
  "Women's agency and safety",
];

const INDICATORS = {
  health_insurance: {
    name: 'Households covered under a health insurance or financing scheme',
    short: 'Health insurance coverage',
    topic: 'Social determinants',
    unit: '%',
    polarity: 'high',
    question: 'Which population groups remain outside financial protection, and what explains the enrolment gap?',
  },
  women_schooling: {
    name: 'Women with 10 or more years of schooling',
    short: "Women's secondary schooling",
    topic: 'Social determinants',
    unit: '%',
    polarity: 'high',
    question: 'Where are adolescent girls leaving school, and which transitions need district-level follow-up?',
  },
  women_internet: {
    name: 'Women who have ever used the internet',
    short: "Women's internet use",
    topic: 'Social determinants',
    unit: '%',
    polarity: 'high',
    question: 'Is the digital access gap concentrated by rural residence, age, or household resources?',
  },
  child_marriage: {
    name: 'Women age 20-24 years married before age 18',
    short: 'Child marriage',
    topic: 'Marriage and fertility',
    unit: '%',
    polarity: 'low',
    question: 'Which districts and communities require closer examination of schooling, protection, and marriage timing?',
  },
  tfr: {
    name: 'Total fertility rate',
    short: 'Total fertility rate',
    topic: 'Marriage and fertility',
    unit: 'rate',
    polarity: 'context',
    question: 'How should population planning respond to the local age structure and reproductive health context?',
  },
  anc4: {
    name: 'Mothers who had at least 4 antenatal care visits',
    short: 'At least 4 ANC visits',
    topic: 'Maternal care',
    unit: '%',
    polarity: 'high',
    question: 'At which point in the care pathway are mothers missing repeat antenatal visits?',
  },
  ifa180: {
    name: 'Mothers who consumed iron folic acid for 180 days or more during pregnancy',
    short: 'IFA for 180+ days',
    topic: 'Maternal care',
    unit: '%',
    polarity: 'high',
    question: 'Is the bottleneck availability, counselling, adherence, or continuity of antenatal contact?',
  },
  institutional_births: {
    name: 'Institutional births',
    short: 'Institutional births',
    topic: 'Maternal care',
    unit: '%',
    polarity: 'high',
    question: 'Where do access, referral, transport, or quality barriers still limit facility delivery?',
  },
  vaccination: {
    name: 'Children age 12-23 months fully vaccinated',
    short: 'Full vaccination',
    topic: 'Child health and nutrition',
    unit: '%',
    polarity: 'high',
    question: 'Which doses, districts, and outreach channels explain the remaining immunisation gap?',
  },
  adequate_diet: {
    name: 'Children age 6-23 months receiving an adequate diet',
    short: 'Adequate child diet',
    topic: 'Child health and nutrition',
    unit: '%',
    polarity: 'high',
    question: 'What are the local constraints on meal frequency and dietary diversity for young children?',
  },
  stunting: {
    name: 'Children under 5 years who are stunted',
    short: 'Child stunting',
    topic: 'Child health and nutrition',
    unit: '%',
    polarity: 'low',
    question: 'Which districts combine persistent stunting with weak maternal care, feeding, water, or sanitation indicators?',
  },
  wasting: {
    name: 'Children under 5 years who are wasted',
    short: 'Child wasting',
    topic: 'Child health and nutrition',
    unit: '%',
    polarity: 'low',
    question: 'Where is acute malnutrition concentrated, and what seasonal or service-delivery factors need investigation?',
  },
  underweight: {
    name: 'Children under 5 years who are underweight',
    short: 'Children underweight',
    topic: 'Child health and nutrition',
    unit: '%',
    polarity: 'low',
    question: 'Which areas show overlapping chronic and acute nutrition risks requiring deeper district analysis?',
  },
  women_overweight: {
    name: 'Women age 15-49 years who are overweight or obese',
    short: 'Women overweight or obese',
    topic: 'NCD risk',
    unit: '%',
    polarity: 'low',
    question: 'How does the nutrition transition vary by urban-rural residence and socioeconomic group?',
  },
  women_high_blood_sugar: {
    name: 'Women with high or very high blood sugar or taking medicine',
    short: 'High blood sugar among women',
    topic: 'NCD risk',
    unit: '%',
    polarity: 'low',
    question: 'Where should screening, treatment continuity, and prevention pathways be examined more closely?',
  },
  women_hypertension: {
    name: 'Women with elevated blood pressure or taking medicine',
    short: 'Hypertension among women',
    topic: 'NCD risk',
    unit: '%',
    polarity: 'low',
    question: 'Which areas need a closer review of screening, treatment, and primary-care follow-up?',
  },
  women_mobile: {
    name: 'Women having a mobile phone that they themselves use',
    short: "Women's mobile access",
    topic: "Women's agency and safety",
    unit: '%',
    polarity: 'high',
    question: 'Where does limited personal phone access constrain information, safety, or digital service delivery?',
  },
  spousal_violence: {
    name: 'Ever-married women age 18-49 who have experienced spousal violence',
    short: 'Spousal violence',
    topic: "Women's agency and safety",
    unit: '%',
    polarity: 'low',
    question: 'What survivor-centred, confidential analysis is needed before designing protection and support responses?',
  },
};

const GEOGRAPHIES = nfhsData.geographies;
const INDIA = GEOGRAPHIES.find((entry) => entry.name === 'India');
const REGION_COUNT = GEOGRAPHIES.filter((entry) => entry.type !== 'national').length;

const valueOf = (metric, key) => metric?.[key]?.value ?? null;
const qualityOf = (metric, key) => metric?.[key]?.quality ?? 'standard';
const isNumber = (value) => Number.isFinite(value);
const formatNumber = (value) => (isNumber(value) ? value.toFixed(1) : 'NA');
const formatValue = (value, unit) => (isNumber(value) ? `${value.toFixed(1)}${unit === '%' ? '%' : ''}` : 'NA');
const formatDelta = (value, unit) => {
  if (!isNumber(value)) return 'NA';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}${unit === '%' ? ' pp' : ''}`;
};

const compareDirection = (current, reference, polarity) => {
  if (!isNumber(current) || !isNumber(reference) || polarity === 'context') return null;
  return polarity === 'high' ? reference - current : current - reference;
};

const trendDirection = (current, previous, polarity) => {
  if (!isNumber(current) || !isNumber(previous) || polarity === 'context') return null;
  return polarity === 'high' ? previous - current : current - previous;
};

const topicColor = {
  'Social determinants': 'bg-sky-100 text-sky-800',
  'Marriage and fertility': 'bg-amber-100 text-amber-800',
  'Maternal care': 'bg-rose-100 text-rose-800',
  'Child health and nutrition': 'bg-emerald-100 text-emerald-800',
  'NCD risk': 'bg-orange-100 text-orange-800',
  "Women's agency and safety": 'bg-cyan-100 text-cyan-800',
};

const qualityBadge = (quality) => {
  if (quality === 'small_sample') return 'Small sample';
  if (quality === 'suppressed') return 'Suppressed';
  return null;
};

const signalTone = (entry) => {
  if (entry.polarity === 'context') return 'neutral';
  return entry.score > 0 ? 'concern' : 'positive';
};

const signalLabel = (entry) => {
  if (entry.polarity === 'context') return 'Context only';
  return entry.score > 0 ? 'Investigate' : 'Favourable signal';
};

const StatusPill = ({ tone = 'neutral', children }) => {
  const classes = {
    concern: 'bg-rose-50 text-rose-700 ring-rose-200',
    positive: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    watch: 'bg-amber-50 text-amber-700 ring-amber-200',
    neutral: 'bg-stone-100 text-stone-700 ring-stone-200',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold ring-1 ${classes[tone]}`}>
      {children}
    </span>
  );
};

const Card = ({ children, className = '', surface = 'white' }) => {
  const surfaceClass = surface === 'none' ? '' : 'bg-white';

  return (
    <section className={`rounded-[26px] border border-stone-200/80 ${surfaceClass} shadow-[0_18px_55px_-36px_rgba(41,37,36,0.36)] ${className}`}>
      {children}
    </section>
  );
};

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl border border-stone-200 bg-white/95 px-4 py-3 shadow-xl backdrop-blur">
      <div className="mb-2 text-xs font-extrabold uppercase tracking-[0.15em] text-stone-400">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex min-w-[180px] items-center justify-between gap-4 py-1 text-sm">
          <span className="flex items-center gap-2 text-stone-600">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <strong className="text-stone-900">{formatNumber(entry.value)}</strong>
        </div>
      ))}
    </div>
  );
};

const NFHS6Dashboard = () => {
  const [selectedGeography, setSelectedGeography] = useState('Bihar');
  const [selectedIndicator, setSelectedIndicator] = useState('stunting');
  const [selectedTopic, setSelectedTopic] = useState('All topics');
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);

  const geography = GEOGRAPHIES.find((entry) => entry.name === selectedGeography) || INDIA;
  const geographyMetrics = geography.indicators;
  const indicatorMeta = INDICATORS[selectedIndicator];
  const selectedMetric = geographyMetrics[selectedIndicator];
  const indiaMetric = INDIA.indicators[selectedIndicator];

  const filteredIndicatorIds = useMemo(() => {
    const needle = deferredSearch.trim().toLowerCase();
    return Object.keys(INDICATORS).filter((id) => {
      const meta = INDICATORS[id];
      const topicMatch = selectedTopic === 'All topics' || meta.topic === selectedTopic;
      const textMatch = !needle || `${meta.name} ${meta.short} ${meta.topic} ${meta.question}`.toLowerCase().includes(needle);
      return topicMatch && textMatch;
    });
  }, [deferredSearch, selectedTopic]);

  const signals = useMemo(() => {
    return filteredIndicatorIds
      .map((id) => {
        const meta = INDICATORS[id];
        const metric = geographyMetrics[id];
        const total = valueOf(metric, 'total');
        const nfhs5 = valueOf(metric, 'nfhs5');
        const india = valueOf(INDIA.indicators[id], 'total');
        const benchmarkConcern = geography.type === 'national' ? null : compareDirection(total, india, meta.polarity);
        const trendConcern = trendDirection(total, nfhs5, meta.polarity);
        const score = Math.max(0, benchmarkConcern || 0) + Math.max(0, trendConcern || 0) * 1.25;
        return {
          id,
          ...meta,
          total,
          nfhs5,
          india,
          benchmarkConcern,
          change: isNumber(total) && isNumber(nfhs5) ? total - nfhs5 : null,
          trendConcern,
          score,
          quality: qualityOf(metric, 'total'),
        };
      })
      .sort((left, right) => right.score - left.score || left.name.localeCompare(right.name));
  }, [filteredIndicatorIds, geography.type, geographyMetrics]);

  const concernCount = signals.filter((entry) => entry.score > 0).length;
  const improvingCount = signals.filter((entry) => isNumber(entry.trendConcern) && entry.trendConcern < 0).length;

  const equityGaps = useMemo(() => {
    return filteredIndicatorIds
      .map((id) => {
        const meta = INDICATORS[id];
        const metric = geographyMetrics[id];
        const urban = valueOf(metric, 'urban');
        const rural = valueOf(metric, 'rural');
        return {
          id,
          ...meta,
          urban,
          rural,
          gap: isNumber(urban) && isNumber(rural) ? Math.abs(urban - rural) : null,
        };
      })
      .filter((entry) => isNumber(entry.gap))
      .sort((left, right) => right.gap - left.gap);
  }, [filteredIndicatorIds, geographyMetrics]);

  const largestGap = equityGaps[0];

  const trendData = useMemo(() => {
    return [
      {
        round: 'NFHS-5',
        selected: valueOf(selectedMetric, 'nfhs5'),
        india: valueOf(indiaMetric, 'nfhs5'),
      },
      {
        round: 'NFHS-6',
        selected: valueOf(selectedMetric, 'total'),
        india: valueOf(indiaMetric, 'total'),
      },
    ];
  }, [indiaMetric, selectedMetric]);

  const regionRanking = useMemo(() => {
    const meta = INDICATORS[selectedIndicator];
    return GEOGRAPHIES.filter((entry) => entry.type !== 'national')
      .map((entry) => ({
        name: entry.name,
        value: valueOf(entry.indicators[selectedIndicator], 'total'),
      }))
      .filter((entry) => isNumber(entry.value))
      .sort((left, right) => {
        if (meta.polarity === 'high') return right.value - left.value;
        return left.value - right.value;
      });
  }, [selectedIndicator]);

  const selectedRank = regionRanking.findIndex((entry) => entry.name === geography.name) + 1;
  const rankingPreview = useMemo(() => {
    if (!regionRanking.length) return [];
    const concernOrder = indicatorMeta.polarity === 'high' ? [...regionRanking].reverse() : [...regionRanking].reverse();
    const rows = concernOrder.slice(0, 7);
    const selected = regionRanking.find((entry) => entry.name === geography.name);
    if (selected && !rows.some((entry) => entry.name === selected.name)) rows.push(selected);
    return rows;
  }, [geography.name, indicatorMeta.polarity, regionRanking]);

  const exportCsv = () => {
    const header = ['Indicator', 'Topic', 'Urban NFHS-6', 'Rural NFHS-6', 'Total NFHS-6', 'NFHS-5 total', 'India NFHS-6 total'];
    const rows = signals.map((entry) => {
      const metric = geographyMetrics[entry.id];
      return [
        entry.name,
        entry.topic,
        formatNumber(valueOf(metric, 'urban')),
        formatNumber(valueOf(metric, 'rural')),
        formatNumber(valueOf(metric, 'total')),
        formatNumber(valueOf(metric, 'nfhs5')),
        formatNumber(valueOf(INDIA.indicators[entry.id], 'total')),
      ];
    });
    const csv = [header, ...rows]
      .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `nfhs6-${geography.name.toLowerCase().replaceAll(' ', '-')}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const setFocus = (id) => {
    setSelectedIndicator(id);
    document.getElementById('indicator-focus')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(13,148,136,0.10),transparent_30%),radial-gradient(circle_at_top_right,_rgba(217,119,6,0.10),transparent_24%),linear-gradient(180deg,_#fafaf9_0%,_#f5f5f4_100%)] text-stone-900">
      <header className="border-b border-stone-200/80 bg-[#123a3a] text-white">
        <div className="mx-auto max-w-7xl px-6 py-8 lg:py-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-4xl">
              <div className="mb-4 flex flex-wrap gap-2">
                <StatusPill tone="watch">
                  <FileWarning className="h-3.5 w-3.5" />
                  Provisional estimates
                </StatusPill>
                <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-extrabold tracking-wide text-teal-50 ring-1 ring-white/20">
                  NFHS-6 · 2023-24
                </span>
              </div>
              <h1 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                NFHS-6 Policy Explorer
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-teal-50/90 sm:text-base">
                A policy-oriented reading of selected NFHS-6 indicators across India, States, and Union Territories.
                Compare outcomes, spot equity gaps, and identify the questions that deserve deeper district-level investigation.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15">
                <div className="text-2xl font-extrabold">{REGION_COUNT}</div>
                <div className="mt-1 text-xs text-teal-100">States and UTs</div>
              </div>
              <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15">
                <div className="text-2xl font-extrabold">{nfhsData.source.selectedIndicatorCount}</div>
                <div className="mt-1 text-xs text-teal-100">Policy indicators</div>
              </div>
              <div className="col-span-2 rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15 sm:col-span-1">
                <div className="text-2xl font-extrabold">{nfhsData.source.sourceIndicatorCount}</div>
                <div className="mt-1 text-xs text-teal-100">Indicators in source</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Card className="mb-6 overflow-hidden">
          <div className="grid gap-0 lg:grid-cols-[1.35fr_1fr]">
            <div className="p-6">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-teal-700">
                <BookOpenCheck className="h-4 w-4" />
                Evidence guardrails
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold text-stone-900">Use the signals as a starting point, not a verdict.</h2>
              <p className="mt-3 text-sm leading-7 text-stone-600">
                NFHS estimates describe population patterns. They can surface where to investigate, but they do not establish causality or replace
                district analysis, programme monitoring, implementation evidence, or community consultation.
              </p>
            </div>
            <div className="grid gap-3 bg-amber-50 p-6 text-sm text-amber-950">
              <div className="flex gap-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <p>The IIPS fact sheets label NFHS-6 results as provisional and advise caution when sample sizes are smaller.</p>
              </div>
              <div className="flex gap-3">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <p>This explorer covers {nfhsData.source.selectedIndicatorCount} selected policy indicators from the {nfhsData.source.sourceIndicatorCount}-indicator source. Manipur is not included in the source fact sheets.</p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="sticky top-3 z-40 mb-6 p-4 shadow-lg shadow-stone-900/5">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.35fr)_auto]">
            <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
              <MapPinned className="h-4 w-4 shrink-0 text-teal-700" />
              <select
                value={selectedGeography}
                onChange={(event) => setSelectedGeography(event.target.value)}
                className="w-full bg-transparent text-sm font-bold text-stone-800 outline-none"
              >
                {GEOGRAPHIES.map((entry) => (
                  <option key={entry.name} value={entry.name}>
                    {entry.name}{entry.type === 'ut' ? ' · UT' : ''}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
              <Filter className="h-4 w-4 shrink-0 text-teal-700" />
              <select
                value={selectedTopic}
                onChange={(event) => setSelectedTopic(event.target.value)}
                className="w-full bg-transparent text-sm font-bold text-stone-800 outline-none"
              >
                {TOPICS.map((topic) => <option key={topic}>{topic}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-teal-700" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search indicators or policy questions"
                className="w-full bg-transparent text-sm text-stone-800 outline-none placeholder:text-stone-400"
              />
            </label>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-700 px-4 py-3 text-sm font-extrabold text-white transition hover:bg-teal-800"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
          </div>
        </Card>

        <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-stone-400">Geography</div>
              <Landmark className="h-5 w-5 text-teal-700" />
            </div>
            <div className="mt-4 text-2xl font-extrabold tracking-tight text-stone-900">{geography.name}</div>
            <div className="mt-2 text-sm text-stone-500">{geography.type === 'national' ? 'National benchmark' : geography.type === 'ut' ? 'Union Territory' : 'State'}</div>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-stone-400">Attention signals</div>
              <ShieldAlert className="h-5 w-5 text-rose-600" />
            </div>
            <div className="mt-4 text-3xl font-extrabold tracking-tight text-stone-900">{concernCount}</div>
            <div className="mt-2 text-sm text-stone-500">Worse than India and/or moving adversely</div>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-stone-400">Improving indicators</div>
              <TrendingUp className="h-5 w-5 text-emerald-600" />
            </div>
            <div className="mt-4 text-3xl font-extrabold tracking-tight text-stone-900">{improvingCount}</div>
            <div className="mt-2 text-sm text-stone-500">Moving in a favourable direction since NFHS-5</div>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-stone-400">Largest urban-rural gap</div>
              <UsersRound className="h-5 w-5 text-amber-600" />
            </div>
            <div className="mt-4 text-3xl font-extrabold tracking-tight text-stone-900">{largestGap ? formatDelta(largestGap.gap, largestGap.unit) : 'NA'}</div>
            <div className="mt-2 truncate text-sm text-stone-500">{largestGap?.short || 'No comparable value'}</div>
          </Card>
        </section>

        <section className="mb-6 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.8fr)]">
          <Card className="overflow-hidden">
            <div className="border-b border-stone-200 px-6 py-5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-rose-700">
                <Target className="h-4 w-4" />
                Priority signals for investigation
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold">What deserves a closer look in {geography.name}?</h2>
              <p className="mt-2 text-sm leading-6 text-stone-500">
                Signals are ordered using a transparent heuristic: distance from the India total plus adverse movement since NFHS-5.
                The list is a triage aid, not an official ranking.
              </p>
            </div>
            <div className="divide-y divide-stone-100">
              {signals.slice(0, 7).map((entry) => {
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setFocus(entry.id)}
                    className="grid w-full gap-3 px-6 py-4 text-left transition hover:bg-stone-50 sm:grid-cols-[minmax(0,1fr)_auto]"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-stone-900">{entry.short}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${topicColor[entry.topic]}`}>{entry.topic}</span>
                        {qualityBadge(entry.quality) ? <StatusPill tone="watch">{qualityBadge(entry.quality)}</StatusPill> : null}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs font-semibold text-stone-500">
                        <span>NFHS-6: <strong className="text-stone-800">{formatValue(entry.total, entry.unit)}</strong></span>
                        <span>Since NFHS-5: <strong className="text-stone-800">{formatDelta(entry.change, entry.unit)}</strong></span>
                        {geography.type !== 'national' ? <span>Vs India: <strong className="text-stone-800">{formatDelta(isNumber(entry.total) && isNumber(entry.india) ? entry.total - entry.india : null, entry.unit)}</strong></span> : null}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <StatusPill tone={signalTone(entry)}>
                        {entry.polarity === 'context' ? <Info className="h-3.5 w-3.5" /> : entry.score > 0 ? <AlertTriangle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                        {signalLabel(entry)}
                      </StatusPill>
                      <ChevronRight className="h-4 w-4 text-stone-400" />
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card surface="none" className="overflow-hidden bg-[#123a3a] text-white">
            <div className="p-6">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-teal-200">
                <Sparkles className="h-4 w-4" />
                Research prompt
              </div>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight">
                Start with the pattern. Then ask what explains it.
              </h2>
              <p className="mt-4 text-sm leading-7 text-teal-50/85">
                {signals[0]?.question || 'Adjust the filters to surface a policy question for the selected indicator set.'}
              </p>
            </div>
            <div className="grid gap-3 border-t border-white/10 bg-white/5 p-6 text-sm">
              <div className="flex gap-3">
                <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>Disaggregate at district level where the indicator is available.</span>
              </div>
              <div className="flex gap-3">
                <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>Pair survey estimates with programme, facility, and budget evidence.</span>
              </div>
              <div className="flex gap-3">
                <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>Test explanations with local implementers and affected communities.</span>
              </div>
            </div>
          </Card>
        </section>

        <Card id="indicator-focus" className="mb-6 scroll-mt-28 overflow-hidden">
          <div className="grid gap-0 xl:grid-cols-[minmax(0,1.3fr)_minmax(360px,0.7fr)]">
            <div className="p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-teal-700">Indicator focus</div>
                  <h2 className="mt-2 font-display text-3xl font-bold">{indicatorMeta.name}</h2>
                  <p className="mt-2 text-sm text-stone-500">{indicatorMeta.topic}</p>
                </div>
                <label className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
                  <select
                    value={selectedIndicator}
                    onChange={(event) => setSelectedIndicator(event.target.value)}
                    className="max-w-[280px] bg-transparent text-sm font-bold text-stone-800 outline-none"
                  >
                    {Object.entries(INDICATORS).map(([id, meta]) => <option key={id} value={id}>{meta.short}</option>)}
                  </select>
                </label>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-4">
                {[
                  ['Urban', 'urban'],
                  ['Rural', 'rural'],
                  ['NFHS-6 total', 'total'],
                  ['NFHS-5 total', 'nfhs5'],
                ].map(([label, key]) => (
                  <div key={key} className="rounded-2xl bg-stone-50 p-4">
                    <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-stone-400">{label}</div>
                    <div className="mt-2 text-2xl font-extrabold text-stone-900">{formatValue(valueOf(selectedMetric, key), indicatorMeta.unit)}</div>
                    {qualityBadge(qualityOf(selectedMetric, key)) ? <div className="mt-2 text-[11px] font-bold text-amber-700">{qualityBadge(qualityOf(selectedMetric, key))}</div> : null}
                  </div>
                ))}
              </div>

              <div className="mt-8 h-[290px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 18, right: 24, bottom: 8, left: 0 }}>
                    <CartesianGrid stroke="#e7e5e4" strokeDasharray="4 4" vertical={false} />
                    <XAxis dataKey="round" tick={{ fill: '#78716c', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#78716c', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Legend />
                    <Line type="monotone" dataKey="selected" name={geography.name} stroke="#0f766e" strokeWidth={4} dot={{ r: 5, fill: '#fff', strokeWidth: 3 }} />
                    {geography.type !== 'national' ? <Line type="monotone" dataKey="india" name="India" stroke="#d97706" strokeWidth={3} strokeDasharray="6 5" dot={{ r: 4, fill: '#fff', strokeWidth: 2 }} /> : null}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="border-t border-stone-200 bg-stone-50 p-6 xl:border-l xl:border-t-0">
              <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-teal-700">Interpretation notes</div>
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl bg-white p-4 ring-1 ring-stone-200">
                  <div className="text-xs font-extrabold uppercase tracking-[0.12em] text-stone-400">Policy question</div>
                  <p className="mt-2 text-sm leading-6 text-stone-700">{indicatorMeta.question}</p>
                </div>
                <div className="rounded-2xl bg-white p-4 ring-1 ring-stone-200">
                  <div className="text-xs font-extrabold uppercase tracking-[0.12em] text-stone-400">Benchmark</div>
                  <div className="mt-3 flex items-end justify-between gap-3">
                    <div>
                      <div className="text-2xl font-extrabold">{formatValue(valueOf(indiaMetric, 'total'), indicatorMeta.unit)}</div>
                      <div className="mt-1 text-xs text-stone-500">India NFHS-6 total</div>
                    </div>
                    {geography.type !== 'national' && indicatorMeta.polarity !== 'context' ? (
                      <StatusPill tone={(compareDirection(valueOf(selectedMetric, 'total'), valueOf(indiaMetric, 'total'), indicatorMeta.polarity) || 0) > 0 ? 'concern' : 'positive'}>
                        {(compareDirection(valueOf(selectedMetric, 'total'), valueOf(indiaMetric, 'total'), indicatorMeta.polarity) || 0) > 0 ? 'Needs attention' : 'Favourable'}
                      </StatusPill>
                    ) : <StatusPill>Context indicator</StatusPill>}
                  </div>
                </div>
                <div className="rounded-2xl bg-white p-4 ring-1 ring-stone-200">
                  <div className="text-xs font-extrabold uppercase tracking-[0.12em] text-stone-400">Regional position</div>
                  <div className="mt-2 text-2xl font-extrabold">{geography.type === 'national' ? 'National' : selectedRank ? `${selectedRank} of ${regionRanking.length}` : 'NA'}</div>
                  <p className="mt-2 text-xs leading-5 text-stone-500">
                    Rank is directional for this indicator and should not be used as a performance league table.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <section className="mb-6 grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
          <Card className="p-6">
            <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-teal-700">Cross-region context</div>
            <h2 className="mt-2 font-display text-2xl font-bold">Regions requiring a closer look</h2>
            <p className="mt-2 text-sm leading-6 text-stone-500">
              A directional view for {indicatorMeta.short.toLowerCase()}. Use it to identify follow-up questions, then move to district and programme evidence.
            </p>
            <div className="mt-6 h-[340px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rankingPreview} layout="vertical" margin={{ top: 0, right: 22, bottom: 0, left: 12 }}>
                  <CartesianGrid stroke="#e7e5e4" strokeDasharray="4 4" horizontal={false} />
                  <XAxis type="number" tick={{ fill: '#78716c', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={130} tick={{ fill: '#57534e', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <ReferenceLine x={valueOf(indiaMetric, 'total')} stroke="#d97706" strokeDasharray="5 5" label={{ value: 'India', position: 'insideTopRight', fill: '#92400e', fontSize: 11 }} />
                  <Bar dataKey="value" name={indicatorMeta.short} radius={[0, 7, 7, 0]}>
                    {rankingPreview.map((entry) => <Cell key={entry.name} fill={entry.name === geography.name ? '#0f766e' : '#a8a29e'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-6">
            <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-teal-700">Urban-rural lens</div>
            <h2 className="mt-2 font-display text-2xl font-bold">Largest gaps in {geography.name}</h2>
            <p className="mt-2 text-sm leading-6 text-stone-500">
              Residence gaps are prompts for disaggregation. They do not identify the underlying mechanism by themselves.
            </p>
            <div className="mt-5 space-y-4">
              {equityGaps.slice(0, 6).map((entry) => (
                <button key={entry.id} type="button" onClick={() => setFocus(entry.id)} className="block w-full text-left">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="truncate font-extrabold text-stone-700">{entry.short}</span>
                    <span className="shrink-0 font-extrabold text-teal-700">{formatDelta(entry.gap, entry.unit)}</span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div className="rounded-full bg-sky-100 px-3 py-1.5 text-[11px] font-bold text-sky-800">Urban {formatValue(entry.urban, entry.unit)}</div>
                    <div className="rounded-full bg-amber-100 px-3 py-1.5 text-[11px] font-bold text-amber-800">Rural {formatValue(entry.rural, entry.unit)}</div>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        </section>

        <Card className="mb-6 overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-stone-200 px-6 py-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-teal-700">Data table</div>
              <h2 className="mt-2 font-display text-2xl font-bold">Selected policy indicator explorer</h2>
            </div>
            <div className="text-xs font-semibold text-stone-500">{signals.length} indicators in current view</div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-extrabold uppercase tracking-[0.12em] text-stone-500">
                  <th className="px-6 py-4">Indicator</th>
                  <th className="px-4 py-4">Urban</th>
                  <th className="px-4 py-4">Rural</th>
                  <th className="px-4 py-4">NFHS-6</th>
                  <th className="px-4 py-4">NFHS-5</th>
                  <th className="px-4 py-4">Change</th>
                  <th className="px-4 py-4">Vs India</th>
                  <th className="px-4 py-4">Signal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {signals.map((entry) => {
                  const metric = geographyMetrics[entry.id];
                  const quality = qualityBadge(qualityOf(metric, 'total'));
                  return (
                    <tr key={entry.id} className="cursor-pointer transition hover:bg-stone-50" onClick={() => setFocus(entry.id)}>
                      <td className="min-w-[280px] px-6 py-4">
                        <div className="font-extrabold text-stone-800">{entry.short}</div>
                        <div className="mt-1 text-xs text-stone-500">{entry.topic}</div>
                      </td>
                      <td className="px-4 py-4 font-semibold text-stone-600">{formatValue(valueOf(metric, 'urban'), entry.unit)}</td>
                      <td className="px-4 py-4 font-semibold text-stone-600">{formatValue(valueOf(metric, 'rural'), entry.unit)}</td>
                      <td className="px-4 py-4 font-extrabold text-stone-900">{formatValue(entry.total, entry.unit)}</td>
                      <td className="px-4 py-4 font-semibold text-stone-600">{formatValue(entry.nfhs5, entry.unit)}</td>
                      <td className="px-4 py-4 font-semibold text-stone-700">{formatDelta(entry.change, entry.unit)}</td>
                      <td className="px-4 py-4 font-semibold text-stone-700">{geography.type === 'national' ? 'Benchmark' : formatDelta(isNumber(entry.total) && isNumber(entry.india) ? entry.total - entry.india : null, entry.unit)}</td>
                      <td className="px-4 py-4">
                        {quality ? <StatusPill tone="watch">{quality}</StatusPill> : <StatusPill tone={signalTone(entry)}>{signalLabel(entry)}</StatusPill>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(330px,0.7fr)]">
          <Card className="p-6">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-teal-700">
              <Database className="h-4 w-4" />
              Method and source
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold">{nfhsData.source.title}</h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              This explorer uses a reproducibly extracted subset of {nfhsData.source.selectedIndicatorCount} indicators from the {nfhsData.source.sourceIndicatorCount}-indicator
              IIPS fact sheets published in {nfhsData.source.publication}. NFHS-6 totals and urban-rural splits are shown alongside NFHS-5 totals where the fact sheet provides them.
            </p>
            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-2xl bg-stone-50 p-4">
                <strong className="text-stone-800">Small-sample notation</strong>
                <p className="mt-1 leading-6 text-stone-500">Parenthesised values are based on 25-49 unweighted cases. Asterisks are suppressed because they are based on fewer than 25 unweighted cases.</p>
              </div>
              <div className="rounded-2xl bg-stone-50 p-4">
                <strong className="text-stone-800">What comes next</strong>
                <p className="mt-1 leading-6 text-stone-500">Use district estimates, RSEs, administrative data, budgets, and qualitative evidence before committing to a programme response.</p>
              </div>
            </div>
          </Card>
          <Card surface="none" className="bg-amber-50 p-6">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-amber-800">
              <Info className="h-4 w-4" />
              Official reference
            </div>
            <p className="mt-3 text-sm leading-7 text-amber-950">
              Source publisher: {nfhsData.source.publisher}. The PDF citation specifies India and State/UT Fact Sheets and marks results as provisional.
            </p>
            <a
              href="https://www.nfhsiips.in/"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-amber-900 px-4 py-2 text-sm font-extrabold text-white transition hover:bg-amber-950"
            >
              Visit NFHS portal
              <ExternalLink className="h-4 w-4" />
            </a>
          </Card>
        </section>
      </main>

      <footer className="mt-10 border-t border-stone-200 bg-white/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-6 text-xs leading-5 text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <span>NFHS-6 Policy Explorer · descriptive decision support for further investigation</span>
          <span>Source: IIPS NFHS-6 India and State/UT Fact Sheets · May 2026</span>
        </div>
      </footer>
    </div>
  );
};

export default NFHS6Dashboard;
