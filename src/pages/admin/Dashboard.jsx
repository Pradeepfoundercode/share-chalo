import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import goldenWavesBg from '../../assets/dashboard/Golden Wavy Gradient Banner.png';
import driversIcon from '../../assets/common/Group (1).svg';
import passengersIcon from '../../assets/common/Group (6).svg';
import vehiclesIcon from '../../assets/common/Vector (9).svg';
import ticketIcon from '../../assets/dashboard/9b7b1f4e-31be-4107-b99a-28592016c07c 1.svg';
import kycIcon from '../../assets/common/Vector (10).svg';
import totalFareIcon from '../../assets/dashboard/57894e43-7aab-443c-a728-2b0743773904 2.svg';
import platformCommissionIcon from '../../assets/dashboard/c5ce90bc-54d9-45f0-928a-8549a8e6ba69 1.svg';
import onlineCollectionIcon from '../../assets/dashboard/57894e43-7aab-443c-a728-2b0743773904 3.svg';
import cashCollectionIcon from '../../assets/dashboard/c5ce90bc-54d9-45f0-928a-8549a8e6ba69 2.svg';
import cashCommissionDueIcon from '../../assets/dashboard/commission-due.svg';
import withdrawalRequestsIcon from '../../assets/dashboard/wallets.svg';
import pendingSettlementsIcon from '../../assets/dashboard/refresh.svg';
import rideAnalyticsHeaderIcon from '../../assets/common/ride-analytics.svg';
import publishedRidesIcon from '../../assets/common/car-yellow.svg';
import upcomingRidesIcon from '../../assets/common/calender-yellow.svg';
import activeRidesIcon from '../../assets/dashboard/play-button-green.svg';
import completedRidesIcon from '../../assets/common/completed-rides.svg';
import pendingApprovalsHeaderIcon from '../../assets/dashboard/pending-approvals.svg';
import driverKycApprovalIcon from '../../assets/dashboard/driver-kyc-approval.svg';
import vehicleDocsApprovalIcon from '../../assets/dashboard/vehicle-docs-approval.svg';
import withdrawalApprovalIcon from '../../assets/dashboard/wallets.svg';
import cashCommissionApprovalIcon from '../../assets/dashboard/cash-commission-approval.svg';
import {
  Wallet,
  Calendar,
  X,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  RefreshCw
} from 'lucide-react';
import { getDashboardOverviewApi } from '../../services/dashboard.services';

// Helpers to format currency and numbers cleanly
const formatNumber = (val) => {
  if (val === null || val === undefined) return '0';
  return Number(val).toLocaleString('en-IN');
};

const formatCurrency = (val) => {
  if (val === null || val === undefined) return '0';
  return Number(val).toLocaleString('en-IN');
};

export default function Dashboard() {
  const navigate = useNavigate();

  // Filter State: 'Today' | 'This Week' | 'This Month' | 'Custom Range' (Default: 'Today')
  const [activeFilter, setActiveFilter] = useState('Today');
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Custom Date Range State
  const [customRange, setCustomRange] = useState({ dateFrom: '', dateTo: '' });
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [calendarViewDate, setCalendarViewDate] = useState(new Date(2026, 10, 1));
  const [tempStart, setTempStart] = useState('');
  const [tempEnd, setTempEnd] = useState('');

  // Prepare query parameters based on active filter
  const queryParams = useMemo(() => {
    if (activeFilter === 'Custom Range' && customRange.dateFrom && customRange.dateTo) {
      return {
        dateFrom: customRange.dateFrom,
        dateTo: customRange.dateTo,
      };
    }
    const timeframeMap = {
      'Today': 'today',
      'This Week': 'this_weak',
      'This Month': 'this_month',
    };
    return {
      timeframe: timeframeMap[activeFilter] || 'today',
    };
  }, [activeFilter, customRange]);

  // Fetch Dashboard Overview API
  const {
    data: dashboardResponse,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['admin-dashboard', queryParams],
    queryFn: () => getDashboardOverviewApi(queryParams),
  });

  const data = dashboardResponse?.data || {};
  const summaryCards = data?.summaryCards || {};
  const financialOverview = data?.financialOverview || {};
  const rideAnalytics = data?.rideAnalytics || {};
  const bookingOverview = data?.bookingOverview || {};
  const pendingApprovals = data?.pendingApprovals || {};

  const timeFilters = ['Today', 'This Week', 'This Month'];

  // Helper to render trend badge
  const renderTrendBadge = (trend) => {
    if (!trend) return null;
    const isPositive = trend.startsWith('+') && !trend.includes('+0.0%');
    const isNegative = trend.startsWith('-');

    let colorClasses = 'text-slate-700 bg-slate-50 border-slate-200/80';
    let arrow = '';
    if (isPositive) {
      colorClasses = 'text-emerald-700 bg-emerald-50 border-emerald-200/80';
      arrow = '↑ ';
    } else if (isNegative) {
      colorClasses = 'text-rose-700 bg-rose-50 border-rose-200/80';
      arrow = '↓ ';
    }

    return (
      <span
        className={`absolute right-2 bottom-1.5 sm:right-3 sm:bottom-2.5 z-10 text-[9px] sm:text-xs font-bold border px-1.5 py-0.5 sm:px-2 rounded-full shadow-2xs ${colorClasses}`}
      >
        {arrow}{trend}
      </span>
    );
  };

  // Helper to format chart tooltip date
  const formatDateTooltip = (dateStr) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      }
    } catch (_) {}
    return dateStr;
  };

  // Dynamic Chart calculations based on API data
  const chartData = useMemo(() => {
    return rideAnalytics?.chart || data?.chartTrends || [];
  }, [rideAnalytics, data]);

  // Chart scale: Fixed to 250 with 50-step intervals (0, 50, 100, 150, 200, 250)
  const maxRides = 250;

  const { pathD, areaD, points } = useMemo(() => {
    if (!chartData || chartData.length === 0) {
      return { pathD: '', areaD: '', points: [] };
    }
    const left = 35;
    const right = 310;
    const top = 25;
    const bottom = 145;
    const width = right - left;
    const height = bottom - top;
    const n = chartData.length;

    const pts = chartData.map((item, idx) => {
      const x = n > 1 ? left + (idx * width) / (n - 1) : left + width / 2;
      const val = Number(item.rides || 0);
      const y = bottom - (Math.min(val, maxRides) / maxRides) * height;
      return { x, y, val, day: item.day, date: item.date };
    });

    let pD = '';
    pts.forEach((p, i) => {
      if (i === 0) pD += `M ${p.x},${p.y}`;
      else {
        const prev = pts[i - 1];
        const cp1x = prev.x + (p.x - prev.x) / 2;
        const cp1y = prev.y;
        const cp2x = prev.x + (p.x - prev.x) / 2;
        const cp2y = p.y;
        pD += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p.x},${p.y}`;
      }
    });

    const aD = `${pD} L ${pts[pts.length - 1].x},${bottom} L ${pts[0].x},${bottom} Z`;

    return { pathD: pD, areaD: aD, points: pts };
  }, [chartData, maxRides]);

  return (
    <div className="space-y-4 pb-8">
      {/* Top Bar: Title & Time Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h2>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap relative">
          {timeFilters.map((filter) => (
            <button
              key={filter}
              onClick={() => {
                setActiveFilter(filter);
                setDatePickerOpen(false);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeFilter === filter && !datePickerOpen
                  ? 'bg-[#fed011] text-black shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {filter}
            </button>
          ))}

          {/* Custom Range Button & Popover */}
          <div className="relative">
            <button
              onClick={() => {
                if (!datePickerOpen) {
                  setTempStart(customRange.dateFrom);
                  setTempEnd(customRange.dateTo);
                  if (customRange.dateFrom) {
                    const [y, m] = customRange.dateFrom.split('-').map(Number);
                    if (y && m) setCalendarViewDate(new Date(y, m - 1, 1));
                  }
                }
                setDatePickerOpen(!datePickerOpen);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                activeFilter === 'Custom Range' || datePickerOpen
                  ? 'bg-[#fed011] text-black border-amber-300 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Calendar className={`w-3.5 h-3.5 ${activeFilter === 'Custom Range' || datePickerOpen ? 'text-black' : 'text-slate-600'}`} />
              <span>Custom Range</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  activeFilter === 'Custom Range' || datePickerOpen ? 'text-black' : 'text-slate-400'
                } ${datePickerOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {/* Custom Range Date Picker Popover */}
            {datePickerOpen && (
              <div className="absolute right-0 mt-1.5 w-68 sm:w-72 bg-white border border-slate-200 rounded-2xl shadow-xl p-3 z-50 space-y-2.5 animate-in fade-in zoom-in-95">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-500" />
                    <span className="text-xs font-bold text-slate-900">
                      Select Date Range
                    </span>
                  </div>
                  {(tempStart || tempEnd || customRange.dateFrom || customRange.dateTo) && (
                    <button
                      type="button"
                      onClick={() => {
                        setTempStart('');
                        setTempEnd('');
                        setCustomRange({ dateFrom: '', dateTo: '' });
                      }}
                      className="text-[10px] font-semibold text-rose-500 hover:text-rose-700 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Interactive Calendar Month View */}
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-800">
                      {calendarViewDate.toLocaleString('default', {
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setCalendarViewDate(
                            new Date(
                              calendarViewDate.getFullYear(),
                              calendarViewDate.getMonth() - 1,
                              1
                            )
                          )
                        }
                        className="p-1 hover:bg-white rounded-md text-slate-600 transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setCalendarViewDate(
                            new Date(
                              calendarViewDate.getFullYear(),
                              calendarViewDate.getMonth() + 1,
                              1
                            )
                          )
                        }
                        className="p-1 hover:bg-white rounded-md text-slate-600 transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Day of week headers */}
                  <div className="grid grid-cols-7 gap-0.5 text-center mb-1">
                    {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                      <span key={d} className="text-[9px] font-bold text-slate-400">
                        {d}
                      </span>
                    ))}
                  </div>

                  {/* Days grid */}
                  <div className="grid grid-cols-7 gap-0.5">
                    {(() => {
                      const year = calendarViewDate.getFullYear();
                      const month = calendarViewDate.getMonth();
                      const firstDayIndex = new Date(year, month, 1).getDay();
                      const totalDays = new Date(year, month + 1, 0).getDate();
                      const days = [];

                      for (let i = 0; i < firstDayIndex; i++) {
                        days.push(
                          <div key={`empty-${i}`} className="h-6 w-full" />
                        );
                      }

                      for (let day = 1; day <= totalDays; day++) {
                        const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        const isStart = tempStart === dateString;
                        const isEnd = tempEnd === dateString;
                        const inRange =
                          tempStart &&
                          tempEnd &&
                          dateString >= tempStart &&
                          dateString <= tempEnd;

                        days.push(
                          <button
                            key={day}
                            type="button"
                            onClick={() => {
                              if (!tempStart || (tempStart && tempEnd)) {
                                setTempStart(dateString);
                                setTempEnd('');
                              } else if (tempStart && !tempEnd) {
                                if (dateString < tempStart) {
                                  setTempEnd(tempStart);
                                  setTempStart(dateString);
                                } else {
                                  setTempEnd(dateString);
                                }
                              }
                            }}
                            className={`h-6 text-[10px] rounded-md font-medium transition-colors cursor-pointer ${
                              isStart || isEnd
                                ? 'bg-[#fed011] text-black font-bold shadow-2xs'
                                : inRange
                                ? 'bg-amber-100 text-amber-900 rounded-none w-full'
                                : 'text-slate-700 hover:bg-white hover:text-slate-900'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      }
                      return days;
                    })()}
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="pt-0.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTempStart(customRange.dateFrom);
                      setTempEnd(customRange.dateTo);
                      setDatePickerOpen(false);
                    }}
                    className="flex-1 h-8 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!tempStart || !tempEnd}
                    onClick={() => {
                      setCustomRange({ dateFrom: tempStart, dateTo: tempEnd });
                      setActiveFilter('Custom Range');
                      setDatePickerOpen(false);
                    }}
                    className="flex-1 h-8 rounded-xl bg-[#fed011] hover:bg-amber-400 disabled:opacity-50 text-black text-xs font-bold shadow-xs cursor-pointer transition-colors"
                  >
                    Apply Range
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 1: 4 Key Stat Cards (Display Only - No Click) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
        {/* Card 1: Total Drivers */}
        <div className="bg-white rounded-2xl py-2 px-2.5 sm:p-4 min-h-[76px] sm:min-h-[120px] border border-slate-200/80 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center gap-2 sm:gap-3 relative z-10">
            <div className="w-8.5 h-8.5 sm:w-12 sm:h-12 rounded-full bg-[#fed011] flex items-center justify-center shrink-0 shadow-2xs">
              <img
                src={driversIcon}
                alt="Total Drivers"
                className="w-4.5 h-4.5 sm:w-6.5 sm:h-6.5 object-contain"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm sm:text-2xl font-extrabold text-slate-900 leading-tight">
                {formatNumber(summaryCards?.totalDrivers?.count ?? data?.totalDrivers ?? 0)}
              </h3>
              <p className="text-[10px] sm:text-sm font-bold text-slate-800 mt-0.5 truncate">
                Total Drivers
              </p>
            </div>
          </div>
          {renderTrendBadge(summaryCards?.totalDrivers?.trend)}
          <div className="absolute inset-x-0 bottom-0 h-6 sm:h-10 pointer-events-none select-none overflow-hidden opacity-90">
            <img
              src={goldenWavesBg}
              alt="Golden Wave"
              className="w-full h-full object-cover object-bottom"
            />
          </div>
        </div>

        {/* Card 2: Total Passengers */}
        <div className="bg-white rounded-2xl py-2 px-2.5 sm:p-4 min-h-[76px] sm:min-h-[120px] border border-slate-200/80 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center gap-2 sm:gap-3 relative z-10">
            <div className="w-8.5 h-8.5 sm:w-12 sm:h-12 rounded-full bg-[#fed011] flex items-center justify-center shrink-0 shadow-2xs">
              <img
                src={passengersIcon}
                alt="Total Passengers"
                className="w-4.5 h-4.5 sm:w-6.5 sm:h-6.5 object-contain"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm sm:text-2xl font-extrabold text-slate-900 leading-tight">
                {formatNumber(summaryCards?.totalPassengers?.count ?? data?.totalPassengers ?? 0)}
              </h3>
              <p className="text-[10px] sm:text-sm font-bold text-slate-800 mt-0.5 truncate">
                Total Passengers
              </p>
            </div>
          </div>
          {renderTrendBadge(summaryCards?.totalPassengers?.trend)}
          <div className="absolute inset-x-0 bottom-0 h-6 sm:h-10 pointer-events-none select-none overflow-hidden opacity-90">
            <img
              src={goldenWavesBg}
              alt="Golden Wave"
              className="w-full h-full object-cover object-bottom"
            />
          </div>
        </div>

        {/* Card 3: Active Rides */}
        <div className="bg-white rounded-2xl py-2 px-2.5 sm:p-4 min-h-[76px] sm:min-h-[120px] border border-slate-200/80 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center gap-2 sm:gap-3 relative z-10">
            <div className="w-8.5 h-8.5 sm:w-12 sm:h-12 rounded-full bg-[#fed011] flex items-center justify-center shrink-0 shadow-2xs">
              <img
                src={vehiclesIcon}
                alt="Active Rides"
                className="w-4.5 h-4.5 sm:w-6.5 sm:h-6.5 object-contain"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm sm:text-2xl font-extrabold text-slate-900 leading-tight">
                {formatNumber(summaryCards?.activeRides?.count ?? data?.activeRides ?? 0)}
              </h3>
              <p className="text-[10px] sm:text-sm font-bold text-slate-800 mt-0.5 truncate">
                Active Rides
              </p>
            </div>
          </div>
          {renderTrendBadge(summaryCards?.activeRides?.trend)}
          <div className="absolute inset-x-0 bottom-0 h-6 sm:h-10 pointer-events-none select-none overflow-hidden opacity-90">
            <img
              src={goldenWavesBg}
              alt="Golden Wave"
              className="w-full h-full object-cover object-bottom"
            />
          </div>
        </div>

        {/* Card 4: Total Bookings */}
        <div className="bg-white rounded-2xl py-2 px-2.5 sm:p-4 min-h-[76px] sm:min-h-[120px] border border-slate-200/80 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center gap-2 sm:gap-3 relative z-10">
            <div className="w-8.5 h-8.5 sm:w-12 sm:h-12 rounded-full bg-[#fed011] flex items-center justify-center shrink-0 shadow-2xs">
              <img
                src={kycIcon}
                alt="Total Bookings"
                className="w-4.5 h-4.5 sm:w-6.5 sm:h-6.5 object-contain"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm sm:text-2xl font-extrabold text-slate-900 leading-tight">
                {formatNumber(summaryCards?.totalBookings?.count ?? data?.totalBookings ?? 0)}
              </h3>
              <p className="text-[10px] sm:text-sm font-bold text-slate-800 mt-0.5 truncate">
                Total Bookings
              </p>
            </div>
          </div>
          {renderTrendBadge(summaryCards?.totalBookings?.trend)}
          <div className="absolute inset-x-0 bottom-0 h-6 sm:h-10 pointer-events-none select-none overflow-hidden opacity-90">
            <img
              src={goldenWavesBg}
              alt="Golden Wave"
              className="w-full h-full object-cover object-bottom"
            />
          </div>
        </div>
      </div>

      {/* Row 2: Financial Overview & Ride Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
        {/* Left: Financial Overview (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700">
                <Wallet className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Financial Overview</h3>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-3 sm:mb-4">
              <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl min-h-[66px] sm:min-h-[76px] py-2.5 px-2 sm:p-3 flex items-center gap-2 sm:gap-3">
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-amber-200/70 flex items-center justify-center p-1.5 sm:p-2 shrink-0">
                  <img src={totalFareIcon} alt="Total Ride Fare" className="w-full h-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-[12px] font-medium text-slate-600 truncate">Total Ride Fare</p>
                  <h4 className="text-xs sm:text-base md:text-lg font-bold text-slate-900 mt-0.5 truncate">
                    ₹ {formatCurrency(financialOverview?.totalRideFare ?? data?.totalRideFare ?? 0)}
                  </h4>
                </div>
              </div>

              <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl min-h-[66px] sm:min-h-[76px] py-2.5 px-2 sm:p-3 flex items-center gap-2 sm:gap-3">
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-emerald-200/70 flex items-center justify-center p-1.5 sm:p-2 shrink-0">
                  <img src={platformCommissionIcon} alt="Platform Commission" className="w-full h-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-[12px] font-medium text-slate-600 truncate">Platform Commission</p>
                  <h4 className="text-xs sm:text-base md:text-lg font-bold text-slate-900 mt-0.5 truncate">
                    ₹ {formatCurrency(financialOverview?.platformCommission ?? data?.platformCommission ?? 0)}
                  </h4>
                </div>
              </div>

              <div className="bg-sky-50/70 border border-sky-200/80 rounded-xl min-h-[66px] sm:min-h-[76px] py-2.5 px-2 sm:p-3 flex items-center gap-2 sm:gap-3">
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-sky-200/70 flex items-center justify-center p-1.5 sm:p-2 shrink-0">
                  <img src={onlineCollectionIcon} alt="Online Collection" className="w-full h-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-[12px] font-medium text-slate-600 truncate">Online Collection</p>
                  <h4 className="text-xs sm:text-base md:text-lg font-bold text-slate-900 mt-0.5 truncate">
                    ₹ {formatCurrency(financialOverview?.onlineCollection ?? data?.onlineCollection ?? 0)}
                  </h4>
                </div>
              </div>

              <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl min-h-[66px] sm:min-h-[76px] py-2.5 px-2 sm:p-3 flex items-center gap-2 sm:gap-3">
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-amber-200/70 flex items-center justify-center p-1.5 sm:p-2 shrink-0">
                  <img src={cashCollectionIcon} alt="Cash Collection" className="w-full h-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-[12px] font-medium text-slate-600 truncate">Cash Collection</p>
                  <h4 className="text-xs sm:text-base md:text-lg font-bold text-slate-900 mt-0.5 truncate">
                    ₹ {formatCurrency(financialOverview?.cashCollection ?? data?.cashCollection ?? 0)}
                  </h4>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-1 space-y-1.5 text-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0">
                  <img src={cashCommissionDueIcon} alt="Cash Commission Due" className="w-full h-full object-contain" />
                </div>
                <span className="font-semibold text-slate-700">Cash Commission Due</span>
              </div>
              <span className="font-bold text-red-600">
                ₹ {formatCurrency(financialOverview?.cashCommissionDue ?? data?.cashCommissionDue ?? 0)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0">
                  <img src={withdrawalRequestsIcon} alt="Withdrawal Requests" className="w-full h-full object-contain" />
                </div>
                <span className="font-semibold text-slate-700">Withdrawal Requests</span>
              </div>
              <span className="font-bold text-slate-900">
                {financialOverview?.withdrawalRequestsCount || `${formatNumber(financialOverview?.withdrawalRequests ?? data?.withdrawalRequests ?? 0)} Requests`}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0">
                  <img src={pendingSettlementsIcon} alt="Pending Settlements" className="w-full h-full object-contain" />
                </div>
                <span className="font-semibold text-slate-700">Pending Settlements</span>
              </div>
              <span className="font-bold text-slate-900">
                ₹ {formatCurrency(financialOverview?.pendingSettlements ?? data?.pendingSettlements ?? 0)}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Ride Analytics (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-7 h-7 flex items-center justify-center shrink-0">
                <img
                  src={rideAnalyticsHeaderIcon}
                  alt="Ride Analytics"
                  className="w-full h-full object-contain"
                  style={{
                    filter: 'invert(75%) sepia(85%) saturate(1200%) hue-rotate(2deg) brightness(102%) contrast(101%)'
                  }}
                />
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                Ride Analytics
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              {/* Left inside Analytics: SVG Chart */}
              <div className="md:col-span-7 flex flex-col justify-between">
                <div
                  className="relative h-44 w-full"
                  onMouseLeave={() => setHoveredPoint(null)}
                >
                  {/* Floating Tooltip Card (Stacked: Day -> Date -> Rides, Floating Above) */}
                  {hoveredPoint && (
                    <div
                      className={`absolute z-30 pointer-events-none bg-white border border-slate-200/90 rounded-xl shadow-md w-[74px] py-2.5 px-1.5 text-center transition-all duration-75 select-none ${
                        hoveredPoint.x < 70
                          ? '-translate-x-[15%]'
                          : hoveredPoint.x > 250
                          ? '-translate-x-[85%]'
                          : '-translate-x-1/2'
                      } ${
                        hoveredPoint.y < 50
                          ? 'top-full mt-2.5'
                          : 'bottom-full mb-2.5'
                      }`}
                      style={{
                        left: `${(hoveredPoint.x / 320) * 100}%`,
                        top: hoveredPoint.y < 50
                          ? `${(hoveredPoint.y / 160) * 100}%`
                          : undefined,
                        bottom: hoveredPoint.y >= 50
                          ? `${100 - (hoveredPoint.y / 160) * 100}%`
                          : undefined,
                      }}
                    >
                      {/* Top: Day */}
                      <div className="text-[11px] font-bold text-slate-800 leading-tight">
                        {hoveredPoint.day}
                      </div>

                      {/* Middle: Date */}
                      {hoveredPoint.date && (
                        <div className="text-[9.5px] font-medium text-slate-500 leading-tight mt-1 truncate">
                          {formatDateTooltip(hoveredPoint.date)}
                        </div>
                      )}

                      {/* Bottom: Rides */}
                      <div className="text-slate-900 text-xs font-black flex items-center justify-center gap-1 mt-1.5 whitespace-nowrap leading-tight">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#fed011] shrink-0" />
                        <span>
                          {formatNumber(hoveredPoint.val)}{' '}
                          {hoveredPoint.val === 1 ? 'Ride' : 'Rides'}
                        </span>
                      </div>
                    </div>
                  )}

                  <svg className="w-full h-full" viewBox="0 0 320 160">
                    <defs>
                      <linearGradient id="rideChartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fed011" stopOpacity="0.55" />
                        <stop offset="100%" stopColor="#fed011" stopOpacity="0.03" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal Grid lines (50-step intervals up to 250) */}
                    <line x1="30" y1="25" x2="310" y2="25" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="30" y1="49" x2="310" y2="49" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="30" y1="73" x2="310" y2="73" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="30" y1="97" x2="310" y2="97" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="30" y1="121" x2="310" y2="121" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="30" y1="145" x2="310" y2="145" stroke="#cbd5e1" strokeWidth="1.5" />

                    {/* Vertical Axis line */}
                    <line x1="30" y1="20" x2="30" y2="145" stroke="#cbd5e1" strokeWidth="1.5" />

                    {/* Y-axis labels: 250, 200, 150, 100, 50, 0 */}
                    <text x="24" y="28" fontSize="9" fontWeight="700" fill="#64748b" textAnchor="end">
                      250
                    </text>
                    <text x="24" y="52" fontSize="9" fontWeight="700" fill="#64748b" textAnchor="end">
                      200
                    </text>
                    <text x="24" y="76" fontSize="9" fontWeight="700" fill="#64748b" textAnchor="end">
                      150
                    </text>
                    <text x="24" y="100" fontSize="9" fontWeight="700" fill="#64748b" textAnchor="end">
                      100
                    </text>
                    <text x="24" y="124" fontSize="9" fontWeight="700" fill="#64748b" textAnchor="end">
                      50
                    </text>
                    <text x="24" y="148" fontSize="9" fontWeight="700" fill="#64748b" textAnchor="end">
                      0
                    </text>

                    {/* Dynamic Area Fill & Stroke Path */}
                    {areaD && <path d={areaD} fill="url(#rideChartGradient)" />}
                    {pathD && (
                      <path
                        d={pathD}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                    )}

                    {/* Vertical hover indicator line */}
                    {hoveredPoint && (
                      <line
                        x1={hoveredPoint.x}
                        y1="25"
                        x2={hoveredPoint.x}
                        y2="145"
                        stroke="#f59e0b"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                        pointerEvents="none"
                      />
                    )}

                    {/* Dynamic Data Points (Activates strictly when cursor is on the point) */}
                    {points.map((p, idx) => {
                      const isHovered = hoveredPoint?.x === p.x;
                      return (
                        <g
                          key={idx}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredPoint(p)}
                          onMouseLeave={() => setHoveredPoint(null)}
                        >
                          {/* Hit area directly on the point */}
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r="9"
                            fill="transparent"
                          />
                          {/* Visible point circle */}
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={isHovered ? '4.5' : '3.5'}
                            fill="#ffffff"
                            stroke="#f59e0b"
                            strokeWidth={isHovered ? '2.8' : '2.5'}
                            className="transition-all duration-150"
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* X-axis Day labels dynamically rendered */}
                <div className="flex justify-between pl-8 pr-2 text-[11px] text-slate-700 font-bold mt-1.5">
                  {chartData.length > 0 ? (
                    chartData.map((d, i) => <span key={i}>{d.day}</span>)
                  ) : (
                    <>
                      <span>Mon</span>
                      <span>Tue</span>
                      <span>Wed</span>
                      <span>Thu</span>
                      <span>Fri</span>
                      <span>Sat</span>
                      <span>Sun</span>
                    </>
                  )}
                </div>
              </div>

              {/* Right inside Analytics: Summary Specs */}
              <div className="md:col-span-5 border border-slate-200/90 rounded-2xl p-2.5 bg-white space-y-1.5">
                <div className="flex items-center gap-2.5 py-0.5">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0">
                    <img src={publishedRidesIcon} alt="Total Published Rides" className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-black text-slate-900 text-sm leading-tight tracking-tight">
                      {formatNumber(rideAnalytics?.summary?.totalPublishedRides ?? 0)}
                    </h5>
                    <p className="text-[10.5px] font-semibold text-slate-500 leading-none mt-0.5">
                      Total Published Rides
                    </p>
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                <div className="flex items-center gap-2.5 py-0.5">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0">
                    <img src={upcomingRidesIcon} alt="Upcoming Rides" className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-black text-slate-900 text-sm leading-tight tracking-tight">
                      {formatNumber(rideAnalytics?.summary?.upcomingRides ?? 0)}
                    </h5>
                    <p className="text-[10.5px] font-semibold text-slate-500 leading-none mt-0.5">
                      Upcoming Rides
                    </p>
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                <div className="flex items-center gap-2.5 py-0.5">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0">
                    <img src={activeRidesIcon} alt="Active Rides" className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-black text-slate-900 text-sm leading-tight tracking-tight">
                      {formatNumber(rideAnalytics?.summary?.activeRides ?? 0)}
                    </h5>
                    <p className="text-[10.5px] font-semibold text-slate-500 leading-none mt-0.5">
                      Active Rides
                    </p>
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                <div className="flex items-center gap-2.5 py-0.5">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0">
                    <img src={completedRidesIcon} alt="Completed Rides" className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-black text-slate-900 text-sm leading-tight tracking-tight">
                      {formatNumber(rideAnalytics?.summary?.completedRides ?? 0)}
                    </h5>
                    <p className="text-[10.5px] font-semibold text-slate-500 leading-none mt-0.5">
                      Completed Rides
                    </p>
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                <div className="flex items-center gap-2.5 py-0.5">
                  <div className="w-7 h-7 rounded-full bg-rose-50 flex items-center justify-center text-rose-500 shrink-0">
                    <X className="w-3.5 h-3.5 stroke-[2.8]" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-black text-slate-900 text-sm leading-tight tracking-tight">
                      {formatNumber(rideAnalytics?.summary?.cancelledRides ?? 0)}
                    </h5>
                    <p className="text-[10.5px] font-semibold text-slate-500 leading-none mt-0.5">
                      Cancelled Rides
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Booking Overview & Pending Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
        {/* Left: Booking Overview (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-xl bg-amber-100/80 flex items-center justify-center shrink-0 p-1">
                <img src={ticketIcon} alt="Booking Overview" className="w-9 h-9 object-contain" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Booking Overview</h3>
            </div>

            {/* Total Bookings & Status Metrics */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-2 text-center pb-2">
              <div className="w-full sm:w-auto bg-[#fffbeb] border border-amber-200/90 rounded-2xl py-2 px-3 sm:px-4 shadow-2xs shrink-0">
                <h4 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                  {formatNumber(bookingOverview?.totalBookings ?? data?.totalBookings ?? 0)}
                </h4>
                <p className="text-[11px] font-bold text-slate-700 mt-0.5 whitespace-nowrap">Total Bookings</p>
              </div>

              {/* Grid for mobile stats, Flex for desktop stats */}
              <div className="grid grid-cols-3 sm:flex sm:flex-1 w-full sm:w-auto gap-y-3 sm:gap-y-0">
                <div className="py-1 px-0.5 sm:flex-1">
                  <h4 className="text-base sm:text-lg font-black text-[#f59e0b] leading-tight">
                    {formatNumber(bookingOverview?.pending ?? 0)}
                  </h4>
                  <p className="text-[11px] font-bold text-slate-700 mt-0.5">Pending</p>
                </div>

                <div className="py-1 px-0.5 sm:flex-1">
                  <h4 className="text-base sm:text-lg font-black text-[#16a34a] leading-tight">
                    {formatNumber(bookingOverview?.accepted ?? 0)}
                  </h4>
                  <p className="text-[11px] font-bold text-slate-700 mt-0.5">Accepted</p>
                </div>

                <div className="py-1 px-0.5 sm:flex-1">
                  <h4 className="text-base sm:text-lg font-black text-[#dc2626] leading-tight">
                    {formatNumber(bookingOverview?.rejected ?? 0)}
                  </h4>
                  <p className="text-[11px] font-bold text-slate-700 mt-0.5">Rejected</p>
                </div>

                <div className="w-[1px] h-7 bg-slate-200 shrink-0 self-center hidden sm:block" />

                <div className="py-1 px-0.5 sm:flex-1">
                  <h4 className="text-base sm:text-lg font-black text-[#16a34a] leading-tight">
                    {formatNumber(bookingOverview?.confirmed ?? 0)}
                  </h4>
                  <p className="text-[11px] font-bold text-slate-700 mt-0.5">Confirmed</p>
                </div>

                <div className="py-1 px-0.5 sm:flex-1">
                  <h4 className="text-base sm:text-lg font-black text-[#dc2626] leading-tight">
                    {formatNumber(bookingOverview?.cancelled ?? 0)}
                  </h4>
                  <p className="text-[11px] font-bold text-slate-700 mt-0.5">Cancelled</p>
                </div>
              </div>
            </div>
          </div>

          {/* Online vs Cash Bookings Bars */}
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="border border-emerald-400/80 bg-[#f0fdf4]/60 rounded-2xl p-2.5 sm:p-3 flex flex-col justify-between">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-8 h-8 rounded-lg bg-sky-100 border border-sky-200/80 flex items-center justify-center shrink-0 p-1">
                  <img src={onlineCollectionIcon} alt="Online Bookings" className="w-full h-full object-contain" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-slate-700 leading-none">Online Bookings</p>
                  <p className="text-xs sm:text-sm font-black text-slate-900 mt-1">
                    ₹ {formatCurrency(bookingOverview?.onlineBookings?.amount ?? 0)}{' '}
                    <span className="text-[11px] font-bold text-slate-600">
                      ({bookingOverview?.onlineBookings?.percentage ?? 0}%)
                    </span>
                  </p>
                </div>
              </div>
              <div className="w-full bg-slate-200/60 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#16a34a] h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(0, bookingOverview?.onlineBookings?.percentage ?? 0))}%`,
                  }}
                />
              </div>
            </div>

            <div className="border border-amber-400/80 bg-[#fffbeb]/60 rounded-2xl p-2.5 sm:p-3 flex flex-col justify-between">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-200/80 flex items-center justify-center shrink-0 p-1">
                  <img src={cashCollectionIcon} alt="Cash Bookings" className="w-full h-full object-contain" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-slate-700 leading-none">Cash Bookings</p>
                  <p className="text-xs sm:text-sm font-black text-slate-900 mt-1">
                    ₹ {formatCurrency(bookingOverview?.cashBookings?.amount ?? 0)}{' '}
                    <span className="text-[11px] font-bold text-slate-600">
                      ({bookingOverview?.cashBookings?.percentage ?? 0}%)
                    </span>
                  </p>
                </div>
              </div>
              <div className="w-full bg-slate-200/60 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#fed011] h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(0, bookingOverview?.cashBookings?.percentage ?? 0))}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Pending Approvals (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs flex flex-col justify-between mt-2 sm:mt-0">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 flex items-center justify-center shrink-0">
                  <img src={pendingApprovalsHeaderIcon} alt="Pending Approvals" className="w-full h-full object-contain" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Pending Approvals</h3>
              </div>

              <span className="bg-[#fed011] text-black text-xs font-bold px-3 py-1 rounded-full shadow-2xs">
                Action Required
              </span>
            </div>

            <div className="space-y-1 divide-y divide-slate-100">
              <div className="flex items-center justify-between py-2 px-1 rounded-lg">
                <div className="flex items-center gap-2.5 flex-1 min-w-0 pr-2">
                  <div className="w-6 h-6 flex items-center justify-center shrink-0">
                    <img src={driverKycApprovalIcon} alt="Driver KYC" className="w-full h-full object-contain" />
                  </div>
                  <span className="text-xs sm:text-[13px] font-bold text-slate-900 truncate sm:whitespace-normal">
                    Driver KYC Verification
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] sm:text-xs font-bold bg-[#fef9c3] text-black px-2.5 py-1 rounded-full whitespace-nowrap">
                    {formatNumber(pendingApprovals?.driverKycVerification ?? 0)} Pending
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between py-2 px-1 rounded-lg">
                <div className="flex items-center gap-2.5 flex-1 min-w-0 pr-2">
                  <div className="w-6 h-6 flex items-center justify-center shrink-0">
                    <img src={vehicleDocsApprovalIcon} alt="Vehicle Documents" className="w-full h-full object-contain" />
                  </div>
                  <span className="text-xs sm:text-[13px] font-bold text-slate-900 truncate sm:whitespace-normal">
                    Vehicle Documents
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] sm:text-xs font-bold bg-[#fef9c3] text-black px-2.5 py-1 rounded-full whitespace-nowrap">
                    {formatNumber(pendingApprovals?.vehicleDocuments ?? 0)} Pending
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between py-2 px-1 rounded-lg">
                <div className="flex items-center gap-2.5 flex-1 min-w-0 pr-2">
                  <div className="w-6 h-6 flex items-center justify-center shrink-0">
                    <img src={withdrawalApprovalIcon} alt="Withdrawal Requests" className="w-full h-full object-contain" />
                  </div>
                  <span className="text-xs sm:text-[13px] font-bold text-slate-900 truncate sm:whitespace-normal">
                    Withdrawal Requests
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] sm:text-xs font-bold bg-[#fef9c3] text-black px-2.5 py-1 rounded-full whitespace-nowrap">
                    {formatNumber(pendingApprovals?.withdrawalRequests ?? 0)} Pending
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between py-2 px-1 rounded-lg">
                <div className="flex items-center gap-2.5 flex-1 min-w-0 pr-2">
                  <div className="w-6 h-6 flex items-center justify-center shrink-0">
                    <img src={cashCommissionApprovalIcon} alt="Cash Commission Verification" className="w-full h-full object-contain" />
                  </div>
                  <span className="text-xs sm:text-[13px] font-bold text-slate-900 truncate sm:whitespace-normal">
                    Cash Commission Verification
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] sm:text-xs font-bold bg-[#fef9c3] text-black px-2.5 py-1 rounded-full whitespace-nowrap">
                    {formatNumber(pendingApprovals?.cashCommissionVerification ?? 0)} Pending
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
