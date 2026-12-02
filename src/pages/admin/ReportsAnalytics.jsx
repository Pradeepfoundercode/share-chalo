import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Download,
  ChevronDown,
  FileText,
  Loader2
} from 'lucide-react';
import DateFilterPills from '../../components/common/DateFilterPills';
import { getAnalyticsApi } from '../../services/analytics.services';

import overviewBarIcon from '../../assets/common/Group (3).svg';
import carGreenIcon from '../../assets/common/car-green.svg';
import teamBlueIcon from '../../assets/reports/team-blue.svg';
import assignedDriverIcon from '../../assets/common/assigned-driver.svg';
import moneyBagIcon from '../../assets/reports/money-bag-icon.svg';
import rupeeCircleIcon from '../../assets/reports/rupee-circle-icon.svg';
import passengersGreenIcon from '../../assets/reports/passengers-green.svg';
import stackedCoinsIcon from '../../assets/reports/stacked-coins-icon.svg';
import stackedLayersBlueIcon from '../../assets/reports/stacked-layers-blue-icon.svg';
import paymentCardIcon from '../../assets/reports/payment-card-icon.svg';
import cashBanknoteIcon from '../../assets/reports/cash-banknote-icon.svg';
import steeringWheelIcon from '../../assets/reports/steering-wheel-icon.svg';
import teamMembersPurpleIcon from '../../assets/reports/team-members-purple-icon.svg';
import blockedCancelledIcon from '../../assets/common/blocked-cancelled.svg';
import topRoutesIcon from '../../assets/common/b526c866-7ce7-4c15-848e-ed8378b03085 38.svg';

const formatINR = (val) =>
  `₹ ${Number(val ?? 0).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

export default function ReportsAnalytics() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overview');
  const [trendRange, setTrendRange] = useState('Daily');
  const [exportOpen, setExportOpen] = useState(false);
  const [dateRange, setDateRange] = useState('Today');
  const [customRange, setCustomRange] = useState({ dateFrom: '', dateTo: '' });

  // Build server-side query params
  const queryParams = useMemo(() => {
    if (dateRange === 'Custom Range' && customRange.dateFrom && customRange.dateTo) {
      return {
        timeframe: 'custom',
        tab: 'all',
        dateFrom: customRange.dateFrom,
        dateTo: customRange.dateTo,
      };
    }
    const timeframeMap = {
      Today: 'today',
      'This Week': 'this_week',
      'This Month': 'this_month',
    };
    return {
      timeframe: timeframeMap[dateRange] || 'today',
      tab: 'all',
      dateFrom: '',
      dateTo: '',
    };
  }, [dateRange, customRange]);

  const { data: analyticsResponse, isLoading } = useQuery({
    queryKey: ['admin-analytics', queryParams],
    queryFn: () => getAnalyticsApi(queryParams),
  });

  const apiData = analyticsResponse?.data;
  const summary = apiData?.summary || {};
  const ridesSummary = apiData?.rides?.summary || {};
  const revenueSummary = apiData?.revenue?.summary || {};
  const usersSummary = apiData?.users?.summary || {};
  const driversSummary = apiData?.drivers?.summary || {};

  // Dynamic Ride Trend Chart
  const rideTrendItems = useMemo(() => {
    const rawChart = Array.isArray(apiData?.rides?.chart) ? apiData.rides.chart : [];
    return rawChart.map((item) => {
      const d = new Date(item.date);
      const label = !isNaN(d.getTime())
        ? d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
        : item.date;
      const total =
        Number(item.published || 0) +
        Number(item.completed || 0) +
        Number(item.cancelled || 0);
      return {
        date: label,
        total,
      };
    });
  }, [apiData?.rides?.chart]);

  const rideTrendConfig = useMemo(() => {
    const n = rideTrendItems.length;
    if (n === 0) {
      return {
        points: [],
        polyline: '',
        polygon: '',
        yLabels: [100, 80, 60, 40, 20, 0],
        totalRides: 0,
      };
    }

    const maxVal = Math.max(...rideTrendItems.map((i) => i.total), 10);
    const stepBase = Math.pow(10, Math.max(Math.floor(Math.log10(maxVal)), 0));
    const ceilMax = Math.ceil(maxVal / stepBase) * stepBase || 10;
    const getY = (val) => 170 - (val / ceilMax) * 140;

    let points = [];
    if (n === 1) {
      const y = getY(rideTrendItems[0].total);
      points = [
        { x: 55, y },
        { x: 342, y },
        { x: 630, y },
      ];
    } else {
      const step = (630 - 55) / (n - 1);
      points = rideTrendItems.map((item, idx) => ({
        x: Math.round(55 + idx * step),
        y: Math.round(getY(item.total)),
      }));
    }

    const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
    const polygon = `${polyline} ${points[points.length - 1].x},170 ${points[0].x},170`;
    const yLabels = [
      ceilMax,
      Math.round(ceilMax * 0.8),
      Math.round(ceilMax * 0.6),
      Math.round(ceilMax * 0.4),
      Math.round(ceilMax * 0.2),
      0,
    ];
    const totalRides = rideTrendItems.reduce((acc, i) => acc + i.total, 0);

    return { points, polyline, polygon, yLabels, totalRides };
  }, [rideTrendItems]);

  // Dynamic Ride Status Donut
  const rideStatusConfig = useMemo(() => {
    const completed = Number(ridesSummary.completedRides ?? 0);
    const upcoming = Number(ridesSummary.publishedRides ?? 0);
    const cancelled = Number(ridesSummary.cancelledRides ?? 0);
    const ongoing = Number(ridesSummary.activeRides ?? 0);
    const total = Number(ridesSummary.totalRides ?? completed + upcoming + cancelled + ongoing);
    const denom = total > 0 ? total : 1;
    const circ = 238.76;

    const segments = [
      { label: 'Completed', count: completed, color: '#16a34a' },
      { label: 'Published', count: upcoming, color: '#0284c7' },
      { label: 'Active', count: ongoing, color: '#fed011' },
      { label: 'Cancelled', count: cancelled, color: '#dc2626' },
    ];

    let offset = 0;
    const computed = segments.map((seg) => {
      const pct = total > 0 ? (seg.count / denom) * 100 : 0;
      const dash = (pct / 100) * circ;
      const item = {
        ...seg,
        percentage: `${pct.toFixed(1)}%`,
        dash,
        offset: -offset,
      };
      offset += dash;
      return item;
    });

    return { total, items: computed };
  }, [ridesSummary]);

  // Top Routes merged from revenue.topRevenueRoutes & rides.topCorridors
  const topRoutesList = useMemo(() => {
    const revRoutes = Array.isArray(apiData?.revenue?.topRevenueRoutes)
      ? apiData.revenue.topRevenueRoutes
      : [];
    const corridors = Array.isArray(apiData?.rides?.topCorridors)
      ? apiData.rides.topCorridors
      : [];

    if (revRoutes.length > 0) {
      return revRoutes.map((r, idx) => {
        const matchCorridor = corridors.find((c) => c.route === r.route);
        return {
          id: idx + 1,
          route: r.route || '-',
          totalRides: matchCorridor?.tripsCount ?? r.bookingsCount ?? 0,
          revenue: formatINR(r.revenue ?? 0),
        };
      });
    }

    return corridors.map((c, idx) => ({
      id: idx + 1,
      route: c.route || '-',
      totalRides: c.tripsCount ?? 0,
      revenue: formatINR(0),
    }));
  }, [apiData?.revenue?.topRevenueRoutes, apiData?.rides?.topCorridors]);

  const topPassengersList = useMemo(() => {
    return Array.isArray(apiData?.users?.topPassengers) ? apiData.users.topPassengers : [];
  }, [apiData?.users?.topPassengers]);

  // Tabs across the top (Overview only)
  const tabs = [
    { id: 'Overview', label: 'Overview', iconSrc: overviewBarIcon },
  ];

  return (
    <div className="space-y-4 pb-12">
      {/* =========================================================
          1. TOP TAB BUTTONS + DATE RANGE + EXPORT BAR
          ========================================================= */}
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
        {/* Left 4 Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                type="button"
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer shadow-2xs ${
                  isActive
                    ? 'bg-emerald-700 text-white shadow-xs font-black'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <img
                  src={tab.iconSrc}
                  alt={tab.label}
                  className={`w-4 h-4 object-contain shrink-0 ${
                    isActive ? 'brightness-0 invert' : ''
                  }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Date Filter Pills + Green Export Dropdown */}
        <div className="flex items-center gap-2 flex-wrap shrink-0 self-end xl:self-auto">
          <DateFilterPills
            value={dateRange}
            customRange={customRange}
            onChange={setDateRange}
            onCustomRangeChange={setCustomRange}
            variant="emerald"
          />

          {/* Export Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setExportOpen(!exportOpen)}
              className="h-10 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs sm:text-sm font-black shadow-xs flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {exportOpen && (
              <div className="absolute right-0 mt-1.5 w-40 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 z-30 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    alert('Exporting PDF Report...');
                    setExportOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-xl flex items-center gap-2"
                >
                  <FileText className="w-3.5 h-3.5 text-rose-500" /> Export PDF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    alert('Exporting CSV / Excel...');
                    setExportOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-xl flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" /> Export CSV / Excel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================
          2. FIVE TOP METRIC CARDS
          ========================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Total Rides */}
        <div className="bg-emerald-50/40 border border-emerald-200/60 rounded-2xl p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="w-12 h-12 rounded-full bg-emerald-100/70 border border-emerald-200/50 flex items-center justify-center shrink-0">
            <img src={carGreenIcon} alt="Total Rides" className="w-6 h-6 object-contain" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none mb-1">
              {Number(summary.totalRides ?? 0).toLocaleString('en-IN')}
            </div>
            <div className="text-xs font-bold text-slate-700">Total Rides</div>
          </div>
        </div>

        {/* Completed Rides */}
        <div className="bg-sky-50/40 border border-sky-200/60 rounded-2xl p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="w-12 h-12 rounded-full bg-sky-100/70 border border-sky-200/50 flex items-center justify-center shrink-0">
            <img src={teamBlueIcon} alt="Completed Rides" className="w-6 h-6 object-contain" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none mb-1">
              {Number(summary.completedRides ?? 0).toLocaleString('en-IN')}
            </div>
            <div className="text-xs font-bold text-slate-700">Completed Rides</div>
          </div>
        </div>

        {/* Total Passengers */}
        <div className="bg-amber-50/50 border border-amber-200/60 rounded-2xl p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="w-12 h-12 rounded-full bg-amber-100/70 border border-amber-200/50 flex items-center justify-center shrink-0">
            <img src={assignedDriverIcon} alt="Total Passengers" className="w-6 h-6 object-contain" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none mb-1">
              {Number(summary.totalPassengers ?? 0).toLocaleString('en-IN')}
            </div>
            <div className="text-xs font-bold text-slate-700">Total Passengers</div>
          </div>
        </div>

        {/* Total Drivers */}
        <div className="bg-purple-50/40 border border-purple-200/60 rounded-2xl p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="w-12 h-12 rounded-full bg-purple-100/70 border border-purple-200/50 flex items-center justify-center shrink-0">
            <img src={assignedDriverIcon} alt="Total Drivers" className="w-6 h-6 object-contain" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none mb-1">
              {Number(summary.totalDrivers ?? 0).toLocaleString('en-IN')}
            </div>
            <div className="text-xs font-bold text-slate-700">Total Drivers</div>
          </div>
        </div>

        {/* Total Revenue */}
        <div className="bg-emerald-50/40 border border-emerald-200/60 rounded-2xl p-4 flex items-center gap-3.5 shadow-2xs col-span-2 sm:col-span-1">
          <div className="w-12 h-12 rounded-full bg-emerald-100/70 border border-emerald-200/50 flex items-center justify-center shrink-0">
            <img src={moneyBagIcon} alt="Total Revenue" className="w-6 h-6 object-contain" />
          </div>
          <div>
            <div className="text-lg sm:text-xl font-black text-slate-900 tracking-tight leading-none mb-1 whitespace-nowrap">
              {formatINR(summary.totalGrossFare ?? 0)}
            </div>
            <div className="text-xs font-bold text-slate-700">Total Revenue</div>
          </div>
        </div>
      </div>

      {/* =========================================================
          3. MIDDLE CHARTS: RIDE TREND (LINE) + RIDE STATUS (DONUT)
          ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Ride Trend Area Chart (col-span-8) */}
        <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <img src={overviewBarIcon} alt="Ride Trend" className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0" />
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  Ride Trend
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Number of rides over time.
                </p>
              </div>
            </div>

            {/* Daily / Weekly / Monthly Switch */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-700">
              {['Daily', 'Weekly', 'Monthly'].map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => setTrendRange(range)}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    trendRange === range
                      ? 'bg-emerald-700 text-white font-extrabold shadow-2xs'
                      : 'hover:text-black'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>

          {/* SVG Line Chart with Gradient and Tooltip Pill */}
          <div className="relative w-full h-56 pt-2 select-none">
            <div className="absolute right-3 top-3 bg-emerald-700 text-white text-[11px] font-black px-2.5 py-0.5 rounded-md shadow-xs flex items-center gap-1 z-10">
              {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : `${rideTrendConfig.totalRides} Rides`}
            </div>

            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 650 180"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="rideTrendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#16a34a" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#16a34a" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Horizontal Guide Lines */}
              {[30, 60, 90, 120, 150].map((y) => (
                <line
                  key={y}
                  x1="40"
                  y1={y}
                  x2="640"
                  y2={y}
                  stroke="#f1f5f9"
                  strokeWidth="1"
                />
              ))}

              {/* Y Axis Labels */}
              {[35, 65, 95, 125, 155, 175].map((y, idx) => (
                <text key={y} x="10" y={y} fontSize="10" fill="#94a3b8" fontWeight="600">
                  {rideTrendConfig.yLabels[idx] ?? 0}
                </text>
              ))}

              {rideTrendConfig.polygon && (
                <polygon
                  points={rideTrendConfig.polygon}
                  fill="url(#rideTrendGrad)"
                />
              )}

              {rideTrendConfig.polyline && (
                <polyline
                  points={rideTrendConfig.polyline}
                  fill="none"
                  stroke="#16a34a"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {rideTrendConfig.points.map((pt, idx) => (
                <circle
                  key={idx}
                  cx={pt.x}
                  cy={pt.y}
                  r={idx === rideTrendConfig.points.length - 1 ? '4.5' : '3.5'}
                  fill={idx === rideTrendConfig.points.length - 1 ? '#16a34a' : '#ffffff'}
                  stroke={idx === rideTrendConfig.points.length - 1 ? '#ffffff' : '#16a34a'}
                  strokeWidth="2"
                />
              ))}
            </svg>

            {/* X Axis Labels */}
            <div className="flex items-center justify-between pl-8 pr-2 pt-1 text-[10px] font-semibold text-slate-500">
              {rideTrendItems.length > 0 ? (
                rideTrendItems.map((d, i) => <span key={i}>{d.date}</span>)
              ) : (
                <span>No chart data</span>
              )}
            </div>
          </div>
        </div>

        {/* Ride Status Donut Chart (col-span-4) */}
        <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center gap-2.5 mb-2 pb-2 border-b border-slate-100">
            <img src={moneyBagIcon} alt="Ride Status" className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0" />
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                Ride Status
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Distribution by ride outcome.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4 sm:gap-5 my-auto pt-1">
            {/* Donut graphic */}
            <div className="relative w-32 h-32 sm:w-34 sm:h-34 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#f1f5f9"
                  strokeWidth="11"
                />
                {rideStatusConfig.items.map(
                  (seg) =>
                    seg.dash > 0 && (
                      <circle
                        key={seg.label}
                        cx="50"
                        cy="50"
                        r="38"
                        fill="transparent"
                        stroke={seg.color}
                        strokeWidth="11"
                        strokeDasharray={`${seg.dash} 238.76`}
                        strokeDashoffset={seg.offset}
                      />
                    )
                )}
              </svg>
              {/* Inner Center Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none select-none">
                <span className="text-base sm:text-lg font-black text-slate-900 leading-none">
                  {rideStatusConfig.total.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 mt-1 uppercase tracking-wider leading-none">
                  Total Rides
                </span>
              </div>
            </div>

            {/* Legends & Counts List */}
            <div className="flex-1 w-full space-y-2 sm:space-y-2.5">
              {rideStatusConfig.items.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between text-slate-700 py-0.5"
                >
                  <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0 shadow-2xs"
                      style={{ backgroundColor: item.color }}
                    ></span>
                    <span className="font-bold text-slate-800 text-xs sm:text-[13px]">{item.label}</span>
                  </div>
                  <div className="font-black text-slate-900 text-xs sm:text-[13px] whitespace-nowrap shrink-0 text-right pl-2">
                    {item.count}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================
          4. REVENUE OVERVIEW & USER OVERVIEW SUMMARY GRIDS
          ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Revenue Overview (col-span-6) */}
        <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3.5">
          <div className="flex items-center gap-2.5 text-slate-900 pb-2.5 border-b border-slate-100">
            <img src={rupeeCircleIcon} alt="Revenue Overview" className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0" />
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">Revenue Overview</h3>
              <p className="text-xs text-slate-500 font-medium">
                Earnings and collections summary for selected period.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
            {/* Total Gross Fare */}
            <div className="p-3 rounded-xl bg-emerald-50/40 border border-emerald-200/60 flex flex-col items-center text-center justify-between">
              <img src={stackedCoinsIcon} alt="Total Gross Fare" className="w-9 h-9 object-contain mx-auto mb-1.5" />
              <div className="w-full">
                <div className="text-sm sm:text-base font-black text-slate-900 leading-tight whitespace-nowrap">
                  {revenueSummary.totalGrossFare != null ? `₹ ${revenueSummary.totalGrossFare}` : '-'}
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1">Total Gross Fare</div>
              </div>
            </div>

            {/* Platform Fee */}
            <div className="p-3 rounded-xl bg-sky-50/40 border border-sky-200/60 flex flex-col items-center text-center justify-between">
              <img src={stackedLayersBlueIcon} alt="Platform Fee" className="w-9 h-9 object-contain mx-auto mb-1.5" />
              <div className="w-full">
                <div className="text-sm sm:text-base font-black text-slate-900 leading-tight whitespace-nowrap">
                  {revenueSummary.platformFee != null ? `₹ ${revenueSummary.platformFee}` : '-'}
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1">Platform Fee</div>
              </div>
            </div>

            {/* GST Collected */}
            <div className="p-3 rounded-xl bg-indigo-50/40 border border-indigo-200/60 flex flex-col items-center text-center justify-between">
              <img src={rupeeCircleIcon} alt="GST Collected" className="w-9 h-9 object-contain mx-auto mb-1.5" />
              <div className="w-full">
                <div className="text-sm sm:text-base font-black text-slate-900 leading-tight whitespace-nowrap">
                  {revenueSummary.gstCollected != null ? `₹ ${revenueSummary.gstCollected}` : '-'}
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1">GST Collected</div>
              </div>
            </div>

            {/* Driver Net Earnings */}
            <div className="p-3 rounded-xl bg-teal-50/40 border border-teal-200/60 flex flex-col items-center text-center justify-between">
              <img src={moneyBagIcon} alt="Driver Net Earnings" className="w-9 h-9 object-contain mx-auto mb-1.5" />
              <div className="w-full">
                <div className="text-sm sm:text-base font-black text-slate-900 leading-tight whitespace-nowrap">
                  {revenueSummary.driverNetEarnings != null ? `₹ ${revenueSummary.driverNetEarnings}` : '-'}
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1">Driver Net Earnings</div>
              </div>
            </div>

            {/* Online Revenue */}
            <div className="p-3 rounded-xl bg-purple-50/40 border border-purple-200/60 flex flex-col items-center text-center justify-between">
              <img src={paymentCardIcon} alt="Online Revenue" className="w-9 h-9 object-contain mx-auto mb-1.5" />
              <div className="w-full">
                <div className="text-sm sm:text-base font-black text-slate-900 leading-tight whitespace-nowrap">
                  {revenueSummary.onlineRevenue != null ? `₹ ${revenueSummary.onlineRevenue}` : '-'}
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1">Online Revenue</div>
              </div>
            </div>

            {/* Cash Revenue */}
            <div className="p-3 rounded-xl bg-amber-50/40 border border-amber-200/60 flex flex-col items-center text-center justify-between">
              <img src={cashBanknoteIcon} alt="Cash Revenue" className="w-9 h-9 object-contain mx-auto mb-1.5" />
              <div className="w-full">
                <div className="text-sm sm:text-base font-black text-slate-900 leading-tight whitespace-nowrap">
                  {revenueSummary.cashRevenue != null ? `₹ ${revenueSummary.cashRevenue}` : '-'}
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1">Cash Revenue</div>
              </div>
            </div>
          </div>
        </div>

        {/* User Overview (col-span-6) */}
        <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3.5">
          <div className="flex items-center gap-2.5 text-slate-900 pb-2.5 border-b border-slate-100">
            <img src={passengersGreenIcon} alt="User Overview" className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0" />
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">User Overview</h3>
              <p className="text-xs text-slate-500 font-medium">
                Passengers and drivers on the platform.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
            {/* Total Passengers */}
            <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/80 flex flex-col items-center text-center justify-between">
              <img src={passengersGreenIcon} alt="Total Passengers" className="w-9 h-9 object-contain mx-auto mb-1.5" />
              <div className="w-full">
                <div className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                  {usersSummary.totalPassengers != null ? usersSummary.totalPassengers : '-'}
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1">Total Passengers</div>
              </div>
            </div>

            {/* Active Passengers */}
            <div className="p-3 rounded-xl bg-emerald-50/40 border border-emerald-200/60 flex flex-col items-center text-center justify-between">
              <img src={teamMembersPurpleIcon} alt="Active Passengers" className="w-9 h-9 object-contain mx-auto mb-1.5" />
              <div className="w-full">
                <div className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                  {usersSummary.activePassengers != null ? usersSummary.activePassengers : '-'}
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1">Active Passengers</div>
              </div>
            </div>

            {/* Repeat Booking Rate */}
            <div className="p-3 rounded-xl bg-amber-50/40 border border-amber-200/60 flex flex-col items-center text-center justify-between">
              <img src={steeringWheelIcon} alt="Repeat Booking Rate" className="w-9 h-9 object-contain mx-auto mb-1.5" />
              <div className="w-full">
                <div className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                  {usersSummary.repeatBookingRate != null ? `${usersSummary.repeatBookingRate}%` : '-'}
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1">Repeat Booking Rate</div>
              </div>
            </div>

            {/* Total Seats Booked */}
            <div className="p-3 rounded-xl bg-purple-50/40 border border-purple-200/60 flex flex-col items-center text-center justify-between">
              <img src={teamBlueIcon} alt="Total Seats Booked" className="w-9 h-9 object-contain mx-auto mb-1.5" />
              <div className="w-full">
                <div className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                  {usersSummary.totalSeatsBooked != null ? usersSummary.totalSeatsBooked : '-'}
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1">Total Seats Booked</div>
              </div>
            </div>

            {/* Average Seats Per Booking */}
            <div className="p-3 rounded-xl bg-sky-50/40 border border-sky-200/60 flex flex-col items-center text-center justify-between">
              <img src={carGreenIcon} alt="Average Seats Per Booking" className="w-9 h-9 object-contain mx-auto mb-1.5" />
              <div className="w-full">
                <div className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                  {usersSummary.averageSeatsPerBooking != null ? usersSummary.averageSeatsPerBooking : '-'}
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1">Avg Seats / Booking</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================
          5. BOTTOM SPLIT: TOP ROUTES & RECENT RIDES
          ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Top Routes (col-span-5) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-2xs overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-4 sm:p-5 pb-3.5 border-b border-slate-100 flex items-center gap-3">
              <img src={topRoutesIcon} alt="Top Routes" className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0" />
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900">Top Routes</h3>
                <p className="text-xs sm:text-[13px] text-slate-500 font-medium">
                  Most traveled routes by ride count.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-[#feea98]/60 text-slate-900 font-black border-b border-amber-200/60 text-xs sm:text-sm">
                    <th className="py-2.5 px-3.5 w-9 text-center whitespace-nowrap">#</th>
                    <th className="py-2.5 px-3.5 whitespace-nowrap">Route</th>
                    <th className="py-2.5 px-3.5 text-center whitespace-nowrap">Total Rides</th>
                    <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {topRoutesList.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-xs font-bold text-slate-400">
                        No route analytics found.
                      </td>
                    </tr>
                  ) : (
                    topRoutesList.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3 px-3.5 text-center font-bold text-slate-500 text-xs sm:text-sm">
                          {item.id}
                        </td>
                        <td className="py-3 px-3.5 font-bold text-slate-900 whitespace-nowrap text-xs sm:text-sm">
                          {item.route}
                        </td>
                        <td className="py-3 px-3.5 text-center font-bold text-slate-800 text-xs sm:text-sm">
                          {item.totalRides}
                        </td>
                        <td className="py-3 px-3.5 text-right font-black text-slate-900 text-xs sm:text-sm whitespace-nowrap">
                          {item.revenue}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Top Passengers (col-span-7) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-2xs overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-4 sm:p-5 pb-3.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={carGreenIcon} alt="Top Passengers" className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0" />
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900">Top Passengers</h3>
                  <p className="text-xs sm:text-[13px] text-slate-500 font-medium">
                    Highest spending passengers in selected period.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/passengers')}
                className="text-xs sm:text-sm font-bold text-emerald-700 hover:text-emerald-900 hover:underline flex items-center gap-1 cursor-pointer"
              >
                View All →
              </button>
            </div>

            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-[#feea98]/60 text-slate-900 font-black border-b border-amber-200/60 text-xs sm:text-sm">
                    <th className="py-2.5 px-3.5 w-10 text-center whitespace-nowrap">#</th>
                    <th className="py-2.5 px-3.5 whitespace-nowrap">Passenger</th>
                    <th className="py-2.5 px-3.5 whitespace-nowrap">Phone</th>
                    <th className="py-2.5 px-3.5 text-center whitespace-nowrap">Total Rides</th>
                    <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Total Spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {topPassengersList.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-xs font-bold text-slate-400">
                        No passenger data found.
                      </td>
                    </tr>
                  ) : (
                    topPassengersList.map((p, idx) => (
                      <tr
                        key={p.userId || idx}
                        onClick={() => navigate(`/passengers/${p.userId}`)}
                        className="hover:bg-amber-50/40 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-3.5 text-center font-bold text-slate-500 text-xs sm:text-sm">
                          {idx + 1}
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={p.avatar || ''}
                              alt={p.name || 'Passenger'}
                              className="w-8 h-8 rounded-full object-cover border border-amber-300 shadow-2xs shrink-0"
                            />
                            <div>
                              <div className="font-bold text-slate-900 text-xs sm:text-[13px]">
                                {p.name || '-'}
                              </div>
                              {p.email && (
                                <div className="text-[11px] text-slate-500">{p.email}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap text-xs sm:text-sm font-semibold text-slate-700">
                          {p.phone || '-'}
                        </td>
                        <td className="py-3 px-3.5 text-center font-bold text-slate-900 text-xs sm:text-sm">
                          {p.totalRides ?? 0}
                        </td>
                        <td className="py-3 px-3.5 text-right font-black text-slate-900 text-xs sm:text-sm whitespace-nowrap">
                          {formatINR(p.totalSpent ?? 0)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

