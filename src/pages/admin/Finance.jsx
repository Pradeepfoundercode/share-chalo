import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronRight,
  Check,
  Clock,
  Loader2
} from 'lucide-react';
import DateFilterPills from '../../components/common/DateFilterPills';
import {
  getFinanceOverviewApi,
  getFinanceTransactionsApi
} from '../../services/finance.services';

// SVG Icons matching assets / dashboard / drivers
const WalletIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M18 4.99752H15V0.997525C15 0.667525 14.84 0.357525 14.57 0.177525C14.4376 0.0847292 14.2843 0.0261237 14.1238 0.00693101C13.9633 -0.0122617 13.8005 0.00855451 13.65 0.0675249L1.28 4.81752C0.51 5.10752 0 5.86752 0 6.68752V17.9975C0 19.0975 0.9 19.9975 2 19.9975H18C19.1 19.9975 20 19.0975 20 17.9975V6.99752C20 5.89752 19.1 4.99752 18 4.99752ZM13 2.45753V4.99752H6.39L13 2.45753ZM2 17.9975V6.99752H18V8.99753H13C11.9 8.99753 11 9.89752 11 10.9975V13.9975C11 15.0975 11.9 15.9975 13 15.9975H18V17.9975H2ZM18 13.9975H13V10.9975H18V13.9975Z" />
  </svg>
);

const CreditCardIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="5" width="20" height="14" rx="2.5" />
    <line x1="2" y1="10" x2="22" y2="10" />
    <circle cx="6" cy="15" r="1" fill="currentColor" />
  </svg>
);

const PercentIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 20" fill="currentColor" className={className}>
    <path d="M13.62 0.53L12.78 0L7.15 9L1.53 18L2.38 18.53L3.22 19.06L8.85 10.06L14.47 1.06L13.62 0.53ZM0 4.03C0 5.96 1.57 7.53 3.5 7.53C5.43 7.53 7 5.96 7 4.03C7 2.1 5.43 0.53 3.5 0.53C1.57 0.53 0 2.1 0 4.03ZM3.5 2.53C4.33 2.53 5 3.2 5 4.03C5 4.86 4.33 5.53 3.5 5.53C2.67 5.53 2 4.86 2 4.03C2 3.2 2.67 2.53 3.5 2.53ZM9 15.03C9 16.96 10.57 18.53 12.5 18.53C14.43 18.53 16 16.96 16 15.03C16 13.1 14.43 11.53 12.5 11.53C10.57 11.53 9 13.1 9 15.03ZM14 15.03C14 15.86 13.33 16.53 12.5 16.53C11.67 16.53 11 15.86 11 15.03C11 14.2 11.67 13.53 12.5 13.53C13.33 13.53 14 14.2 14 15.03Z" />
  </svg>
);

const RupeeIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M6 3h12" />
    <path d="M6 8h12" />
    <path d="M6 13l8.5 8" />
    <path d="M6 13h3a4.5 4.5 0 0 0 0-9" />
  </svg>
);

const BanknoteIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="6" width="20" height="12" rx="2.5" />
    <circle cx="12" cy="12" r="3" />
    <line x1="6" y1="12" x2="6.01" y2="12" strokeWidth="3" />
    <line x1="18" y1="12" x2="18.01" y2="12" strokeWidth="3" />
  </svg>
);

const BankBuildingIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3 21h18" />
    <path d="M3 10h18" />
    <path d="M5 10v8" />
    <path d="M9 10v8" />
    <path d="M15 10v8" />
    <path d="M19 10v8" />
    <path d="M12 3L2 8h20L12 3z" />
  </svg>
);

const ReceiptIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 2v19l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1z" />
    <line x1="8" y1="6" x2="16" y2="6" />
    <line x1="8" y1="10" x2="16" y2="10" />
    <line x1="8" y1="14" x2="13" y2="14" />
  </svg>
);

const ListBulletIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="9" y1="6" x2="21" y2="6" />
    <line x1="9" y1="12" x2="21" y2="12" />
    <line x1="9" y1="18" x2="21" y2="18" />
    <circle cx="4" cy="6" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="4" cy="12" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="4" cy="18" r="1.5" fill="currentColor" stroke="none" />
  </svg>
);

const TrendingUpIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

export default function Finance() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [dateRange, setDateRange] = useState('Today');
  const [customRange, setCustomRange] = useState({ dateFrom: '', dateTo: '' });
  const [hoveredChartPoint, setHoveredChartPoint] = useState(null);

  const queryParams = useMemo(() => {
    if (dateRange === 'Custom Range' && customRange.dateFrom && customRange.dateTo) {
      return {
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
    };
  }, [dateRange, customRange]);

  // Fetch Finance Overview API
  const { data: financeResponse, isLoading } = useQuery({
    queryKey: ['admin-finance-overview', queryParams],
    queryFn: () => getFinanceOverviewApi(queryParams),
  });

  // Fetch Recent Transactions (?page=1&limit=20)
  const { data: transactionsResponse } = useQuery({
    queryKey: ['admin-finance-transactions', { page: 1, limit: 20 }],
    queryFn: () => getFinanceTransactionsApi({ page: 1, limit: 20 }),
  });

  const transactionsList = useMemo(() => {
    if (transactionsResponse?.data && Array.isArray(transactionsResponse.data)) {
      return [...transactionsResponse.data].sort((a, b) => {
        const idA = String(a.transactionId || a.bookingId || '');
        const idB = String(b.transactionId || b.bookingId || '');
        return idA.localeCompare(idB, undefined, { numeric: true, sensitivity: 'base' });
      });
    }
    return [];
  }, [transactionsResponse]);

  const apiData = financeResponse?.data;

  // Summary Metrics (Strictly Dynamic)
  const summaryData = useMemo(() => {
    const s = apiData?.summary;
    if (s) {
      return {
        totalBookings: Number(s.totalBookings ?? 0).toLocaleString('en-IN'),
        bookingsSub: s.bookingsGrowth ? `↑ ${s.bookingsGrowth}` : null,
        totalRideAmount: `₹ ${Number(s.totalRideAmount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
        rideAmountSub: s.rideAmountGrowth ? `↑ ${s.rideAmountGrowth}` : null,
        commissionEarned: `₹ ${Number(s.commissionAmount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
        commissionRateText: s.commissionRate != null ? `${s.commissionRate}% Rate` : null,
        onlineCollections: `₹ ${Number(s.onlineCollections ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
        onlineSub: s.onlineGrowth ? `↑ ${s.onlineGrowth}` : null,
        cashCollections: `₹ ${Number(s.cashCollections ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
        cashSub: s.cashGrowth ? `↑ ${s.cashGrowth}` : null,
      };
    }
    return {
      totalBookings: '0',
      bookingsSub: null,
      totalRideAmount: '₹ 0',
      rideAmountSub: null,
      commissionEarned: '₹ 0',
      commissionRateText: null,
      onlineCollections: '₹ 0',
      onlineSub: null,
      cashCollections: '₹ 0',
      cashSub: null,
    };
  }, [apiData]);

  // Payment Distribution (Strictly Dynamic)
  const paymentDistData = useMemo(() => {
    if (apiData?.paymentDistribution && Array.isArray(apiData.paymentDistribution)) {
      const onlineObj = apiData.paymentDistribution.find(
        (p) => (p.mode || '').toLowerCase() === 'online'
      ) || { amount: 0, percentage: 0 };
      const cashObj = apiData.paymentDistribution.find(
        (p) => (p.mode || '').toLowerCase() === 'cash'
      ) || { amount: 0, percentage: 0 };

      const totalAmt = Number(apiData?.summary?.totalRideAmount ?? (onlineObj.amount + cashObj.amount));
      const onlinePct = onlineObj.percentage ?? (totalAmt > 0 ? (onlineObj.amount / totalAmt) * 100 : 0);
      const cashPct = cashObj.percentage ?? (totalAmt > 0 ? (cashObj.amount / totalAmt) * 100 : 0);

      const circumference = 238.7;
      const onlineDash = (onlinePct / 100) * circumference;
      const cashDash = (cashPct / 100) * circumference;

      return {
        totalAmount: `₹ ${totalAmt.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
        onlinePayments: `₹ ${Number(onlineObj.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
        onlinePercentage: `${onlinePct}%`,
        cashPayments: `₹ ${Number(cashObj.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
        cashPercentage: `${cashPct}%`,
        onlineDash,
        cashDash,
      };
    }

    return {
      totalAmount: '₹ 0',
      onlinePayments: '₹ 0',
      onlinePercentage: '0%',
      cashPayments: '₹ 0',
      cashPercentage: '0%',
      onlineDash: 0,
      cashDash: 0,
    };
  }, [apiData]);

  // Earnings Chart Data & Dynamic Curve (Strictly Dynamic)
  const chartItems = useMemo(() => {
    const rawTrend =
      (Array.isArray(apiData?.earningsTrend) && apiData.earningsTrend.length > 0
        ? apiData.earningsTrend
        : null) ||
      (Array.isArray(apiData?.earningsOverview) && apiData.earningsOverview.length > 0
        ? apiData.earningsOverview
        : null);

    if (rawTrend) {
      return rawTrend.map((item) => {
        const d = new Date(item.date);
        const dayLabel = !isNaN(d.getTime())
          ? d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
          : item.date;
        return {
          day: dayLabel,
          rideAmount: Number(item.rideFare ?? item.rideAmount ?? 0),
          commission: Number(item.commission ?? 0),
        };
      });
    }
    return [];
  }, [apiData]);

  const chartConfig = useMemo(() => {
    const n = chartItems.length;
    if (n === 0) {
      return {
        points: [],
        ridePath: '',
        rideAreaPath: '',
        commPath: '',
        yLevels: [
          { y: 20, val: 100 },
          { y: 55, val: 80 },
          { y: 90, val: 60 },
          { y: 125, val: 40 },
          { y: 160, val: 20 },
          { y: 195, val: 0 },
        ],
      };
    }

    const maxVal = Math.max(
      ...chartItems.map((c) => Math.max(c.rideAmount, c.commission)),
      100
    );
    const magnitude = Math.pow(10, Math.max(Math.floor(Math.log10(maxVal)), 1));
    const ceilMax = Math.ceil(maxVal / magnitude) * magnitude || 100;

    const getY = (val) => 195 - (val / ceilMax) * 175;

    let points = [];
    if (n === 1) {
      const yRide = getY(chartItems[0].rideAmount);
      const yComm = getY(chartItems[0].commission);
      points = [
        { x: 110, yRide, yComm, item: chartItems[0] },
        { x: 350, yRide, yComm, item: chartItems[0] },
        { x: 590, yRide, yComm, item: chartItems[0] },
      ];
    } else {
      const step = (590 - 110) / (n - 1);
      points = chartItems.map((item, idx) => ({
        x: 110 + idx * step,
        yRide: getY(item.rideAmount),
        yComm: getY(item.commission),
        item,
      }));
    }

    const ridePath = points.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x},${p.yRide}`, '');
    const rideAreaPath = `${ridePath} L ${points[points.length - 1].x},195 L ${points[0].x},195 Z`;
    const commPath = points.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x},${p.yComm}`, '');

    const yLevels = [
      { y: 20, val: ceilMax },
      { y: 55, val: Math.round(ceilMax * 0.8) },
      { y: 90, val: Math.round(ceilMax * 0.6) },
      { y: 125, val: Math.round(ceilMax * 0.4) },
      { y: 160, val: Math.round(ceilMax * 0.2) },
      { y: 195, val: 0 },
    ];

    return { points, ridePath, rideAreaPath, commPath, yLevels };
  }, [chartItems]);

  // Helper for Date & Time Formatting
  const formatDateTime = (dateStr) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Recent Transactions Data for Overview (from /admins/finance/transactions API)
  const recentTransactionsDisplay = useMemo(() => {
    const list =
      transactionsList && transactionsList.length > 0
        ? transactionsList
        : apiData?.recentTransactions;
    if (list && Array.isArray(list)) {
      return list.map((txn, idx) => {
        const formattedType = txn.type
          ? txn.type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
          : txn.mode
          ? txn.mode.toLowerCase() === 'online'
            ? 'Ride Payment'
            : 'Cash Collection'
          : '-';
        const formattedMode = txn.mode
          ? txn.mode.charAt(0).toUpperCase() + txn.mode.slice(1).toLowerCase()
          : '-';
        const amt = txn.totalFare ?? txn.amount;
        return {
          id: idx + 1,
          txnId: txn.transactionId || '-',
          bookingId: txn.bookingId,
          type: formattedType,
          amount: amt != null ? `₹ ${Number(amt).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-',
          mode: formattedMode,
          paymentMethod: txn.paymentMethod,
          dateTime: formatDateTime(txn.dateTime),
          status: txn.paymentStatus || txn.status || '-',
          driver: txn.driver,
          passenger: txn.passenger,
        };
      });
    }
    return [];
  }, [transactionsList, apiData]);

  // Wallet & Settlement Data (Strictly Dynamic)
  const settlementData = useMemo(() => {
    if (apiData?.walletSettlement) {
      const w = apiData.walletSettlement;
      return {
        platformWalletBalance: `₹ ${Number(w.platformWalletBalance ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
        cashCommissionDue: `₹ ${Number(w.cashCommissionDue ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
        cashCommissionSub: w.cashCommissionSub || null,
        withdrawalRequests: `₹ ${Number(w.pendingWithdrawalRequests ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
        withdrawalRequestsSub: w.withdrawalRequestsSub || null,
        lastSettlement: `₹ ${Number(w.lastSettlement ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
        lastSettlementDate: w.lastSettlementDate || (w.lastSettlement ? 'Completed' : '-'),
      };
    }
    return {
      platformWalletBalance: '₹ 0',
      cashCommissionDue: '₹ 0',
      cashCommissionSub: null,
      withdrawalRequests: '₹ 0',
      withdrawalRequestsSub: null,
      lastSettlement: '₹ 0',
      lastSettlementDate: '-',
    };
  }, [apiData]);

  // Tab Definitions (Overview only)
  const tabs = [
    { id: 'Overview', label: 'Overview', icon: WalletIcon },
  ];

  // Helper for Status Badge
  const renderStatusBadge = (status, showIcon = true) => {
    if (!status) {
      return <span className="text-xs font-semibold text-slate-400">-</span>;
    }
    const s = String(status).toLowerCase();
    const label = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
    if (s === 'success' || s === 'completed' || s === 'collected' || s === 'paid' || s === 'booked' || s === 'settled') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
          {showIcon && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          {label}
        </span>
      );
    }
    if (s === 'pending') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
          {showIcon && <Clock className="w-3.5 h-3.5" />}
          {label}
        </span>
      );
    }
    if (s === 'failed' || s === 'cancelled') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600">
          {label}
        </span>
      );
    }
    return <span className="text-xs font-semibold text-slate-700">{label}</span>;
  };

  // Helper for Type Pill
  const renderTypePill = (type) => {
    const t = String(type || '').toLowerCase();
    if (t.includes('ride') || t.includes('payment') || t === 'online') {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
          {type || '-'}
        </span>
      );
    }
    if (t.includes('commission')) {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200/60">
          {type || '-'}
        </span>
      );
    }
    if (t.includes('withdrawal')) {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200/60">
          {type || '-'}
        </span>
      );
    }
    if (t.includes('settlement')) {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200/60">
          {type || '-'}
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
        {type || '-'}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* =========================================================
          1. TOP HORIZONTAL NAVIGATION TABS
          ========================================================= */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer shadow-2xs ${
                isActive
                  ? 'bg-[#15803d] text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* =========================================================
          2. DASHBOARD TITLE & DATE FILTER ROW
          ========================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Finance Dashboard
          </h2>
          {isLoading && (
            <Loader2 className="w-5 h-5 text-amber-500 animate-spin" />
          )}
        </div>

        {/* Filter Buttons (Dashboard Style with Finance Active Color) */}
        <DateFilterPills
          value={dateRange}
          customRange={customRange}
          onChange={setDateRange}
          onCustomRangeChange={setCustomRange}
          variant="amber"
        />
      </div>

      {/* =========================================================
          3. MAIN CONTENT: OVERVIEW
          ========================================================= */}
      {/* ----------------- ROW 1: 5 METRIC CARDS ----------------- */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
            {/* Card 1: Total Bookings */}
            <div className="bg-[#f0fdf4] border border-emerald-100 rounded-2xl p-3 sm:px-4 sm:py-3.5 shadow-2xs flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-emerald-100/90 text-emerald-600 flex items-center justify-center shrink-0 shadow-2xs">
                <WalletIcon className="w-5 h-5 sm:w-5.5 sm:h-5.5 text-emerald-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-[13px] font-bold text-slate-700 truncate">Total Bookings</p>
                <h3 className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight tracking-tight mt-0.5">
                  {summaryData.totalBookings}
                </h3>
                {summaryData.bookingsSub && (
                  <p className="text-[11px] sm:text-xs font-bold text-emerald-600 mt-0.5">
                    {summaryData.bookingsSub}
                  </p>
                )}
              </div>
            </div>

            {/* Card 2: Total Ride Amount */}
            <div className="bg-[#f0f9ff] border border-sky-100 rounded-2xl p-3 sm:px-4 sm:py-3.5 shadow-2xs flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-sky-100/90 text-sky-600 flex items-center justify-center shrink-0 shadow-2xs font-bold">
                <RupeeIcon className="w-5 h-5 sm:w-5.5 sm:h-5.5 text-sky-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-[13px] font-bold text-slate-700 truncate">Total Ride Amount</p>
                <h3 className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight tracking-tight mt-0.5">
                  {summaryData.totalRideAmount}
                </h3>
                {summaryData.rideAmountSub && (
                  <p className="text-[11px] sm:text-xs font-bold text-emerald-600 mt-0.5">
                    {summaryData.rideAmountSub}
                  </p>
                )}
              </div>
            </div>

            {/* Card 3: Commission Earned */}
            <div className="bg-[#fefce8] border border-amber-100 rounded-2xl p-3 sm:px-4 sm:py-3.5 shadow-2xs flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-amber-100/90 text-amber-600 flex items-center justify-center shrink-0 shadow-2xs">
                <PercentIcon className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-amber-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-[13px] font-bold text-slate-700 truncate">Commission Earned</p>
                <h3 className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight tracking-tight mt-0.5">
                  {summaryData.commissionEarned}
                </h3>
                {summaryData.commissionRateText && (
                  <p className="text-[11px] sm:text-xs font-bold text-emerald-600 mt-0.5">
                    {summaryData.commissionRateText}
                  </p>
                )}
              </div>
            </div>

            {/* Card 4: Online Collections */}
            <div className="bg-[#faf5ff] border border-purple-100 rounded-2xl p-3 sm:px-4 sm:py-3.5 shadow-2xs flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-purple-100/90 text-purple-600 flex items-center justify-center shrink-0 shadow-2xs">
                <CreditCardIcon className="w-5 h-5 sm:w-5.5 sm:h-5.5 text-purple-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-[13px] font-bold text-slate-700 truncate">Online Collections</p>
                <h3 className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight tracking-tight mt-0.5">
                  {summaryData.onlineCollections}
                </h3>
                {summaryData.onlineSub && (
                  <p className="text-[11px] sm:text-xs font-bold text-emerald-600 mt-0.5">
                    {summaryData.onlineSub}
                  </p>
                )}
              </div>
            </div>

            {/* Card 5: Cash Collections */}
            <div className="bg-[#fff1f2] border border-rose-100 rounded-2xl p-3 sm:px-4 sm:py-3.5 shadow-2xs flex items-center gap-2.5 sm:gap-3.5">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-rose-100/90 text-rose-600 flex items-center justify-center shrink-0 shadow-2xs">
                <BanknoteIcon className="w-5 h-5 sm:w-5.5 sm:h-5.5 text-rose-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-[13px] font-bold text-slate-700 truncate">Cash Collections</p>
                <h3 className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight tracking-tight mt-0.5">
                  {summaryData.cashCollections}
                </h3>
                {summaryData.cashSub && (
                  <p className="text-[11px] sm:text-xs font-bold text-emerald-600 mt-0.5">
                    {summaryData.cashSub}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ----------------- ROW 2: EARNINGS OVERVIEW & PAYMENT DISTRIBUTION ----------------- */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            {/* Left: Earnings Overview (8 cols) */}
            <div className="lg:col-span-8 bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUpIcon className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    Earnings Overview
                  </h3>
                </div>

                <div className="flex items-center gap-4 text-xs font-bold">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a]" />
                    <span className="text-slate-700">Ride Fare</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#fed011]" />
                    <span className="text-slate-700">Commission</span>
                  </div>
                </div>
              </div>

              <div className="relative w-full select-none">
                <div className="relative w-full h-48 sm:h-56">
                  {hoveredChartPoint && (
                    <div
                      className={`absolute z-20 pointer-events-none -translate-x-1/2 -translate-y-full px-2.5 py-1.5 rounded-lg shadow-lg text-[10.5px] leading-tight font-bold whitespace-nowrap ${
                        hoveredChartPoint.type === 'rideFare'
                          ? 'bg-emerald-700 text-white'
                          : 'bg-amber-400 text-slate-950'
                      }`}
                      style={{
                        left: `${(hoveredChartPoint.x / 650) * 100}%`,
                        top: `${Math.max(22, (hoveredChartPoint.y / 220) * 100 - 4)}%`,
                      }}
                    >
                      <div>{hoveredChartPoint.day}</div>
                      <div>
                        {hoveredChartPoint.type === 'rideFare' ? 'Ride Fare' : 'Commission'}: ₹{' '}
                        {Number(hoveredChartPoint.value ?? 0).toLocaleString('en-IN', {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                    </div>
                  )}

                  <svg
                    viewBox="0 0 650 220"
                    className="w-full h-full overflow-visible"
                    preserveAspectRatio="none"
                    onMouseLeave={() => setHoveredChartPoint(null)}
                  >
                    <defs>
                      <linearGradient id="financeGreenGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#16a34a" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#16a34a" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {chartConfig.yLevels.map((lvl) => (
                      <line
                        key={lvl.y}
                        x1="70"
                        y1={lvl.y}
                        x2="630"
                        y2={lvl.y}
                        stroke={lvl.y === 195 ? '#cbd5e1' : '#e2e8f0'}
                        strokeWidth={lvl.y === 195 ? '1.2' : '1'}
                      />
                    ))}

                    {chartConfig.yLevels.map((lvl) => (
                      <text
                        key={lvl.y}
                        x="60"
                        y={lvl.y + 4}
                        textAnchor="end"
                        className="text-[11px] fill-slate-700 font-bold"
                      >
                        ₹{lvl.val >= 1000 ? `${Math.round(lvl.val / 1000)}k` : lvl.val}
                      </text>
                    ))}

                    {chartConfig.rideAreaPath && (
                      <path
                        d={chartConfig.rideAreaPath}
                        fill="url(#financeGreenGradient)"
                      />
                    )}

                    {chartConfig.ridePath && (
                      <path
                        d={chartConfig.ridePath}
                        fill="none"
                        stroke="#16a34a"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    )}

                    {chartConfig.points.map((p, idx) => {
                      const isHovered =
                        hoveredChartPoint?.type === 'rideFare' && hoveredChartPoint?.x === p.x;
                      return (
                        <g
                          key={`green-${idx}`}
                          className="cursor-pointer"
                          onMouseEnter={() =>
                            setHoveredChartPoint({
                              type: 'rideFare',
                              x: p.x,
                              y: p.yRide,
                              day: p.item.day,
                              value: p.item.rideAmount,
                            })
                          }
                        >
                          <circle cx={p.x} cy={p.yRide} r="11" fill="transparent" />
                          <circle
                            cx={p.x}
                            cy={p.yRide}
                            r={isHovered ? '6' : '4.5'}
                            fill="#ffffff"
                            stroke="#16a34a"
                            strokeWidth="2.5"
                          />
                        </g>
                      );
                    })}

                    {chartConfig.commPath && (
                      <path
                        d={chartConfig.commPath}
                        fill="none"
                        stroke="#fed011"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                    )}

                    {chartConfig.points.map((p, idx) => {
                      const isHovered =
                        hoveredChartPoint?.type === 'commission' && hoveredChartPoint?.x === p.x;
                      return (
                        <g
                          key={`yellow-${idx}`}
                          className="cursor-pointer"
                          onMouseEnter={() =>
                            setHoveredChartPoint({
                              type: 'commission',
                              x: p.x,
                              y: p.yComm,
                              day: p.item.day,
                              value: p.item.commission,
                            })
                          }
                        >
                          <circle cx={p.x} cy={p.yComm} r="11" fill="transparent" />
                          <circle
                            cx={p.x}
                            cy={p.yComm}
                            r={isHovered ? '5.5' : '3.5'}
                            fill="#ffffff"
                            stroke="#f59e0b"
                            strokeWidth="2"
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="flex justify-between pl-20 pr-8 text-xs text-slate-500 font-bold mt-1">
                  {chartItems.map((c, i) => (
                    <span key={i}>{c.day}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Payment Distribution (4 cols) */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              {/* Header */}
              <div className="flex items-center gap-2 mb-2">
                <PercentIcon className="w-5 h-5 text-emerald-600" />
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  Payment Distribution
                </h3>
              </div>

              {/* Donut Chart & Legend Row */}
              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center gap-5 my-auto py-2">
                {/* Donut Circle SVG */}
                <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    {/* Background circle */}
                    <circle
                      cx="50"
                      cy="50"
                      r="38"
                      fill="transparent"
                      stroke="#f1f5f9"
                      strokeWidth="14"
                    />
                    {/* Green Segment: Online Payments */}
                    {paymentDistData.onlineDash > 0 && (
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="transparent"
                        stroke="#16a34a"
                        strokeWidth="14"
                        strokeDasharray={`${paymentDistData.onlineDash} 238.7`}
                        strokeDashoffset="0"
                        strokeLinecap="butt"
                      />
                    )}
                    {/* Yellow Segment: Cash Payments */}
                    {paymentDistData.cashDash > 0 && (
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="transparent"
                        stroke="#fed011"
                        strokeWidth="14"
                        strokeDasharray={`${paymentDistData.cashDash} 238.7`}
                        strokeDashoffset={`-${paymentDistData.onlineDash}`}
                        strokeLinecap="butt"
                      />
                    )}
                  </svg>

                  {/* Inner text */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-base font-black text-slate-900 leading-tight">
                      {paymentDistData.totalAmount}
                    </span>
                    <span className="text-xs font-bold text-slate-500 mt-0.5">
                      Total Amount
                    </span>
                  </div>
                </div>

                {/* Legend & Breakdown Details */}
                <div className="space-y-3.5 min-w-0">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-xs bg-[#16a34a] shrink-0" />
                      <span className="text-sm font-bold text-slate-800">Online Payments</span>
                    </div>
                    <p className="text-base sm:text-lg font-black text-slate-900 mt-0.5 pl-6">
                      {paymentDistData.onlinePayments}{' '}
                      <span className="text-xs sm:text-[13px] font-bold text-slate-500">
                        ({paymentDistData.onlinePercentage})
                      </span>
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-xs bg-[#fed011] shrink-0" />
                      <span className="text-sm font-bold text-slate-800">Cash Payments</span>
                    </div>
                    <p className="text-base sm:text-lg font-black text-slate-900 mt-0.5 pl-6">
                      {paymentDistData.cashPayments}{' '}
                      <span className="text-xs sm:text-[13px] font-bold text-slate-500">
                        ({paymentDistData.cashPercentage})
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ----------------- ROW 3: RECENT TRANSACTIONS & WALLET & SETTLEMENT ----------------- */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            {/* Left: Recent Transactions Table (8 cols) */}
            <div className="lg:col-span-8 bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <div className="flex items-center gap-2">
                    <ListBulletIcon className="w-5.5 h-5.5 text-emerald-600" />
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                      Recent Transactions
                    </h3>
                  </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto scrollbar-thin rounded-xl border border-slate-200/80 shadow-xs">
                  <table className="w-full text-left text-[13px] sm:text-sm">
                    <thead>
                      <tr className="bg-[#feea98]/60 text-slate-900 font-bold border-b border-amber-200/60">
                        <th className="py-3 px-3.5">#</th>
                        <th className="py-3 px-3.5">Transaction ID</th>
                        <th className="py-3 px-3.5">Type</th>
                        <th className="py-3 px-3.5">Amount</th>
                        <th className="py-3 px-3.5">Mode</th>
                        <th className="py-3 px-3.5">Date & Time</th>
                        <th className="py-3 px-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-bold text-slate-800">
                      {recentTransactionsDisplay.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-400 font-semibold">
                            No recent transactions found
                          </td>
                        </tr>
                      ) : (
                        recentTransactionsDisplay.slice(0, 5).map((txn) => (
                          <tr key={txn.id} className="hover:bg-amber-50/20 transition-colors">
                            <td className="py-3 px-3.5 font-bold text-slate-500">{txn.id}</td>
                            <td className="py-3 px-3.5 font-bold text-slate-900 whitespace-nowrap">
                              <div>{txn.txnId}</div>
                              {(txn.passenger || txn.driver) && (
                                <div className="text-[11px] font-normal text-slate-500">
                                  {txn.passenger?.name ? `Pass: ${txn.passenger.name}` : ''}
                                  {txn.passenger?.name && txn.driver?.name ? ' • ' : ''}
                                  {txn.driver?.name ? `Driver: ${txn.driver.name}` : ''}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3.5 whitespace-nowrap">
                              {renderTypePill(txn.type)}
                            </td>
                            <td className="py-3 px-3.5 font-black text-slate-900 whitespace-nowrap">
                              {txn.amount}
                            </td>
                            <td className="py-3 px-3.5 whitespace-nowrap text-slate-700 font-semibold">
                              {txn.mode}
                            </td>
                            <td className="py-3 px-3.5 whitespace-nowrap text-slate-600 text-xs sm:text-[13px] font-semibold">
                              {txn.dateTime}
                            </td>
                            <td className="py-3 px-3.5 whitespace-nowrap">
                              {renderStatusBadge(txn.status)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right: Wallet & Settlement (4 cols) */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3.5">
                  <WalletIcon className="w-5.5 h-5.5 text-emerald-600" />
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                    Wallet & Settlement
                  </h3>
                </div>

                <div className="space-y-2 divide-y divide-slate-100">
                  {/* Item 1: Platform Wallet Balance */}
                  <div className="flex items-center justify-between py-3 px-1.5 hover:bg-slate-50/70 rounded-xl transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 shadow-2xs">
                        <WalletIcon className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          Platform Wallet Balance
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-base sm:text-lg font-black text-slate-900">
                        {settlementData.platformWalletBalance}
                      </span>
                      <ChevronRight className="w-4.5 h-4.5 text-slate-400" />
                    </div>
                  </div>

                  {/* Item 2: Cash Commission Due */}
                  <div className="flex items-center justify-between py-3 px-1.5 hover:bg-slate-50/70 rounded-xl transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 shadow-2xs">
                        <PercentIcon className="w-4.5 h-4.5 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          Cash Commission Due
                        </p>
                        {settlementData.cashCommissionSub && (
                          <p className="text-xs font-semibold text-slate-500">
                            {settlementData.cashCommissionSub}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-base sm:text-lg font-black text-slate-900">
                        {settlementData.cashCommissionDue}
                      </span>
                      <ChevronRight className="w-4.5 h-4.5 text-slate-400" />
                    </div>
                  </div>

                  {/* Item 3: Withdrawal Requests */}
                  <div className="flex items-center justify-between py-3 px-1.5 hover:bg-slate-50/70 rounded-xl transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 shadow-2xs">
                        <BankBuildingIcon className="w-5 h-5 text-sky-600" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          Withdrawal Requests
                        </p>
                        {settlementData.withdrawalRequestsSub && (
                          <p className="text-xs font-semibold text-slate-500">
                            {settlementData.withdrawalRequestsSub}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-base sm:text-lg font-black text-slate-900">
                        {settlementData.withdrawalRequests}
                      </span>
                      <ChevronRight className="w-4.5 h-4.5 text-slate-400" />
                    </div>
                  </div>

                  {/* Item 4: Last Settlement */}
                  <div className="flex items-center justify-between py-3 px-1.5 hover:bg-slate-50/70 rounded-xl transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-rose-100/90 text-rose-600 flex items-center justify-center shrink-0 shadow-2xs">
                        <ReceiptIcon className="w-5 h-5 text-rose-600" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          Last Settlement
                        </p>
                        <p className="text-xs font-semibold text-slate-500">
                          {settlementData.lastSettlementDate}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-base sm:text-lg font-black text-slate-900">
                        {settlementData.lastSettlement}
                      </span>
                      <ChevronRight className="w-4.5 h-4.5 text-slate-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
    </div>
  );
}

