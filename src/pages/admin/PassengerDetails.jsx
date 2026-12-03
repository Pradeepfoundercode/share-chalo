import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  MoreVertical,
  Check,
  Calendar,
  User,
  Phone,
  UserCheck,
  Clock,
  XCircle,
  Wallet,
  MapPin,
  Car,
  Eye,
  CreditCard,
  Mail,
  AlertTriangle,
  Search,
  Loader2,
  X
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { passengersList } from '../../data/passengersData';
import {
  getUserByIdApi,
  getUserBookingsApi,
  getUserPaymentsApi,
  updateUserStatusApi,
} from '../../services/user.services';
import Pagination from '../../components/common/Pagination';
import DetailsHeader from '../../components/common/DetailsHeader';

// Assets
import totalBookingIcon from '../../assets/common/calender-yellow.svg';
import completedRidesIcon from '../../assets/common/completed-rides.svg';
import cancelledRidesIcon from '../../assets/common/blocked-cancelled.svg';
import totalAmountIcon from '../../assets/passengers/total-amount.svg';
import amitAvatar from '../../assets/common/amit_kumar_photo.png';
import { queryClient } from '../../utils/queryClient';

// Helper to format ISO date strings
const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

// Helper to format currency in INR
const formatINR = (val) =>
  `₹ ${Number(val ?? 0).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

const getStatusBadgeClass = (status) => {
  const s = (status || '').toLowerCase();
  if (s === 'completed' || s === 'paid' || s === 'approved') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (s === 'cancelled' || s === 'failed' || s === 'rejected') {
    return 'bg-rose-50 text-rose-600 border-rose-200';
  }
  if (s === 'active' || s === 'ongoing' || s === 'confirmed' || s === 'booked' || s === 'upcoming') {
    return 'bg-blue-50 text-blue-700 border-blue-200';
  }
  if (s === 'refunded') {
    return 'bg-purple-50 text-purple-700 border-purple-200';
  }
  return 'bg-amber-50 text-amber-700 border-amber-200';
};

export default function PassengerDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const admin = useAuthStore((state) => state.admin);

  // Fetch passenger / user details via API
  const { data: userResponse, isLoading, isError } = useQuery({
    queryKey: ['admin-user-details', id],
    queryFn: () => getUserByIdApi(id),
    enabled: Boolean(id),
  });

  const apiUser = userResponse?.data || userResponse;

  const updateStatusMutation = useMutation({
    mutationFn: (newStatus) =>
      updateUserStatusApi({
        userId: passenger.userId || passenger.id || id,
        status: newStatus,
      }),
    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: ['admin-user-details', id],
      });
      queryClient.invalidateQueries({
        queryKey: ['admin-users'],
      });
      toast.success(response?.message || 'Status updated successfully');
      setMenuOpen(false);
    },
    onError: (err) => {
      const msg = err?.response?.data?.message || err?.message || 'Failed to update status';
      toast.error(msg);
    },
  });

  const handleUpdateStatus = (newStatus) => {
    updateStatusMutation.mutate(newStatus);
  };

  // Fallback to mock data if API is offline
  const matchedPassenger = useMemo(() => {
    return passengersList.find((p) => String(p.id) === id || String(p.passengerId) === id);
  }, [id]);

  // Unified passenger model combining API data and fallback
  const passenger = useMemo(() => {
    if (apiUser && (apiUser.userId != null || apiUser.name)) {
      return {
        id: apiUser.userId,
        userId: apiUser.userId,
        passengerId: apiUser.userId,
        name: apiUser.name || 'Passenger',
        mobile: apiUser.mobile || '-',
        email: apiUser.email || '-',
        gender: apiUser.gender || '',
        avatar: apiUser.imageUrl || '',
        status: apiUser.status || 'active',
        profileStatus: apiUser.profileStatus || 'verified',
        isPhoneVerified: apiUser.isPhoneVerified ?? true,
        registeredOn: apiUser.registeredOn,
        memberSince: formatDisplayDate(apiUser.registeredOn),
        lastLoginAt: apiUser.lastLoginAt,
        lastLoginFormatted: formatDisplayDate(apiUser.lastLoginAt),
        emergencyContact: {
          name: apiUser.emergencyContact?.name || '-',
          phone: apiUser.emergencyContact?.mobile || apiUser.emergencyContact?.phone || '-',
        },
        totalBookings: apiUser.totalBookings ?? 0,
        completedRides: apiUser.completedRides ?? 0,
        cancelledRides: apiUser.cancelledRides ?? 0,
        totalSpent:
          apiUser.totalAmountSpent != null
            ? `₹ ${Number(apiUser.totalAmountSpent).toLocaleString('en-IN', {
              minimumFractionDigits: 0,
              maximumFractionDigits: 2,
            })}`
            : '₹ 0',
      };
    }

    if (matchedPassenger) {
      return {
        ...matchedPassenger,
        userId: matchedPassenger.id,
        status: matchedPassenger.accountStatus || 'active',
        profileStatus: 'verified',
        isPhoneVerified: matchedPassenger.isPhoneVerified ?? true,
        lastLoginFormatted: '-',
        emergencyContact: {
          name: matchedPassenger.emergencyContact?.name || '-',
          phone: matchedPassenger.emergencyContact?.phone || '-',
        },
        totalSpent: matchedPassenger.totalSpent || '₹ 0',
      };
    }

    return null;
  }, [apiUser, matchedPassenger]);

  const [activeTab, setActiveTab] = useState('booking');
  const [isBlocked, setIsBlocked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Booking History API state
  const [bookingPage, setBookingPage] = useState(1);
  const [bookingLimit, setBookingLimit] = useState(20);
  const [bookingStatus, setBookingStatus] = useState('all');
  const [bookingSearchInput, setBookingSearchInput] = useState('');
  const [bookingSearch, setBookingSearch] = useState('');

  // Payment History API state
  const [paymentPage, setPaymentPage] = useState(1);
  const [paymentLimit, setPaymentLimit] = useState(20);
  const [paymentStatus, setPaymentStatus] = useState('all');
  const [advancePaymentStatus, setAdvancePaymentStatus] = useState('all');
  const [paymentMethod, setPaymentMethod] = useState('all');
  const [paymentSearchInput, setPaymentSearchInput] = useState('');
  const [paymentSearch, setPaymentSearch] = useState('');

  // 3s debounce for Booking search
  useEffect(() => {
    const trimmed = bookingSearchInput.trim();
    if (trimmed === bookingSearch) return;
    const timer = setTimeout(() => {
      setBookingSearch(trimmed);
      setBookingPage(1);
    }, 3000);
    return () => clearTimeout(timer);
  }, [bookingSearchInput, bookingSearch]);

  // 3s debounce for Payment search
  useEffect(() => {
    const trimmed = paymentSearchInput.trim();
    if (trimmed === paymentSearch) return;
    const timer = setTimeout(() => {
      setPaymentSearch(trimmed);
      setPaymentPage(1);
    }, 3000);
    return () => clearTimeout(timer);
  }, [paymentSearchInput, paymentSearch]);

  useEffect(() => {
    if (passenger?.status) {
      setIsBlocked(passenger.status.toLowerCase() === 'blocked');
    }
  }, [passenger?.status]);

  // Booking History Query
  const bookingQueryParams = useMemo(
    () => ({
      status: bookingStatus,
      dateFrom: '',
      dateTo: '',
      search: bookingSearch,
      page: bookingPage,
      limit: bookingLimit,
    }),
    [bookingStatus, bookingSearch, bookingPage, bookingLimit]
  );

  const {
    data: bookingsResponse,
    isLoading: isBookingsLoading,
  } = useQuery({
    queryKey: ['admin-user-bookings', id, bookingQueryParams],
    queryFn: () => getUserBookingsApi(id, bookingQueryParams),
    enabled: Boolean(id),
  });

  // Payment History Query
  const paymentQueryParams = useMemo(
    () => ({
      paymentStatus,
      advancePaymentStatus,
      paymentMethod,
      dateFrom: '',
      dateTo: '',
      search: paymentSearch,
      page: paymentPage,
      limit: paymentLimit,
    }),
    [
      paymentStatus,
      advancePaymentStatus,
      paymentMethod,
      paymentSearch,
      paymentPage,
      paymentLimit,
    ]
  );

  const {
    data: paymentsResponse,
    isLoading: isPaymentsLoading,
  } = useQuery({
    queryKey: ['admin-user-payments', id, paymentQueryParams],
    queryFn: () => getUserPaymentsApi(id, paymentQueryParams),
    enabled: Boolean(id) && activeTab === 'payment',
  });

  const bookingSummary =
    bookingsResponse?.data?.stats ||
    bookingsResponse?.data?.summary ||
    bookingsResponse?.stats ||
    bookingsResponse?.summary ||
    null;
  const bookingsList = useMemo(() => {
    const raw =
      bookingsResponse?.data?.bookings ||
      bookingsResponse?.bookings ||
      (Array.isArray(bookingsResponse?.data) ? bookingsResponse.data : []);
    return Array.isArray(raw) ? raw : [];
  }, [bookingsResponse]);
  const bookingsTotal =
    bookingsResponse?.meta?.total ??
    bookingSummary?.totalBookings ??
    bookingsList.length;

  const paymentSummary =
    paymentsResponse?.data?.stats ||
    paymentsResponse?.data?.summary ||
    paymentsResponse?.stats ||
    paymentsResponse?.summary ||
    null;
  const paymentsList = useMemo(() => {
    const raw =
      paymentsResponse?.data?.payments ||
      paymentsResponse?.data?.transactions ||
      paymentsResponse?.payments ||
      (Array.isArray(paymentsResponse?.data) ? paymentsResponse.data : []);
    return Array.isArray(raw) ? raw : [];
  }, [paymentsResponse]);
  const paymentsTotal =
    paymentsResponse?.meta?.total ??
    paymentSummary?.totalTransactions ??
    paymentsList.length;

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-12 select-none">
        <DetailsHeader
          title="Passenger Details"
          breadcrumbs={[
            { label: 'Passengers', path: '/passengers' },
            { label: 'Passenger Details' },
          ]}
        />
        <div className="bg-white rounded-3xl p-16 border border-slate-200/80 shadow-xs flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 border-3 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-slate-600">Loading passenger details...</p>
        </div>
      </div>
    );
  }

  // Error / Not found state
  if (isError && !passenger) {
    return (
      <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-12 select-none">
        <DetailsHeader
          title="Passenger Details"
          breadcrumbs={[
            { label: 'Passengers', path: '/passengers' },
            { label: 'Passenger Details' },
          ]}
        />
        <div className="bg-white rounded-3xl p-16 border border-slate-200/80 shadow-xs text-center flex flex-col items-center justify-center gap-3">
          <AlertTriangle className="w-10 h-10 text-rose-500" />
          <h3 className="text-sm font-bold text-slate-800">Passenger not found</h3>
          <p className="text-xs text-slate-500">Could not fetch passenger data for ID {id}.</p>
          <button
            onClick={() => navigate('/passengers')}
            className="px-4 py-2 bg-[#fed011] hover:bg-amber-400 text-black font-bold rounded-xl text-xs cursor-pointer"
          >
            Back to Passengers
          </button>
        </div>
      </div>
    );
  }

  if (!passenger) return null;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-12 select-none">
      {/* =========================================================
          REUSABLE DETAILS HEADER BAR
          ========================================================= */}
      <DetailsHeader
        title="Passenger Details"
        breadcrumbs={[
          { label: 'Passengers', path: '/passengers' },
          { label: 'Passenger Details' },
        ]}
      />

      <div className="space-y-4">
        {/* =========================================================
            TOP PROFILE CARD (3 Sub-Sections)
            ========================================================= */}
        <div className="bg-white rounded-3xl p-3.5 sm:p-4 border border-slate-200/80 shadow-xs relative">
          {/* Three-dot Action Menu with Dropdown */}
          <div className="absolute top-4 right-4">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-black cursor-pointer transition-colors"
              title="More Actions"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 z-30 space-y-1 animate-in fade-in zoom-in-95">
                <p className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Update Status
                </p>

                {/* Set Active */}
                <button
                  type="button"
                  disabled={updateStatusMutation.isPending || passenger.status?.toLowerCase() === 'active'}
                  onClick={() => handleUpdateStatus('active')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    passenger.status?.toLowerCase() === 'active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'text-emerald-700 hover:bg-emerald-50 disabled:opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4" />
                    <span>Set Active</span>
                  </div>
                  {passenger.status?.toLowerCase() === 'active' && (
                    <Check className="w-3.5 h-3.5 text-emerald-700 stroke-[3]" />
                  )}
                </button>

                {/* Set Inactive */}
                <button
                  type="button"
                  disabled={updateStatusMutation.isPending || passenger.status?.toLowerCase() === 'inactive'}
                  onClick={() => handleUpdateStatus('inactive')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    passenger.status?.toLowerCase() === 'inactive'
                      ? 'bg-amber-50 text-amber-700'
                      : 'text-amber-700 hover:bg-amber-50 disabled:opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>Set Inactive</span>
                  </div>
                  {passenger.status?.toLowerCase() === 'inactive' && (
                    <Check className="w-3.5 h-3.5 text-amber-700 stroke-[3]" />
                  )}
                </button>

                {updateStatusMutation.isPending && (
                  <div className="px-3 py-1 text-center border-t border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500">Updating status...</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 -4 items-stretch pr-14">
            {/* 1. Passenger Profile Info (col-span-5) */}
            <div className="md:col-span-5 flex items-start gap-4">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shrink-0 shadow-xs bg-slate-100 border border-slate-200">
                <img
                  src={passenger.avatar}
                  alt={passenger.name}
                  className="w-full h-full object-cover select-none"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = amitAvatar;
                  }}
                />
              </div>
              <div className="space-y-1.5 min-w-0 pt-0.5">
                {/* Name + profileStatus badge */}
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl sm:text-2xl font-bold text-black leading-tight truncate">
                    {passenger.name}
                  </h2>
                  {passenger.profileStatus && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100/70 px-2.5 py-0.5 rounded-full border border-emerald-200 capitalize shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[3] text-emerald-700" />
                      {passenger.profileStatus}
                    </span>
                  )}
                </div>

                {/* Passenger ID */}
                <p className="text-sm font-bold text-black">
                  Passenger ID: {passenger.passengerId}
                </p>

                {/* Mobile Number + isPhoneVerified showing exact value (true / false) */}
                <div className="flex items-center gap-2 pt-0.5">
                  <span className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-black">
                    <Phone className="w-3.5 h-3.5 text-black stroke-[2.2]" />
                    {passenger.mobile}
                  </span>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold border ${passenger.isPhoneVerified
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-600 border-rose-200'
                      }`}
                  >
                    {String(passenger.isPhoneVerified)}
                  </span>
                </div>

                {/* Email without slate styling */}
                {passenger.email && passenger.email !== '-' && (
                  <div className="flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-black">
                    <Mail className="w-3.5 h-3.5 text-black stroke-[2.2]" />
                    <span className="truncate max-w-[240px]">{passenger.email}</span>
                  </div>
                )}
              </div>
            </div>

            {/* 2. Member Since & Last Login (col-span-4) */}
            <div className="md:col-span-4 flex items-center justify-start md:border-l border-slate-300 md:pl-5 my-1">
              <div className="flex items-start gap-3.5">
                <Calendar className="w-7 h-7 text-black stroke-[2.2] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Member Since</p>
                    <p className="text-sm sm:text-base font-bold text-black mt-0.5">
                      {passenger.memberSince}
                    </p>
                  </div>
                  {passenger.lastLoginFormatted && passenger.lastLoginFormatted !== '-' && (
                    <div className="pt-1 border-t border-slate-100">
                      <p className="text-[11px] font-semibold text-slate-500">Last Login: {passenger.lastLoginFormatted}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Account Status (col-span-3) */}
            <div className="md:col-span-3 flex items-center justify-start md:border-l border-slate-300 md:pl-5 my-1">
              <div className="flex items-center gap-3.5">
                <User className="w-7 h-7 text-black stroke-[2.2] shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Account Status</p>
                  <span
                    className={`inline-block px-3.5 py-0.5 rounded-full text-xs sm:text-sm font-bold border mt-1 capitalize ${
                      passenger.status?.toLowerCase() === 'blocked'
                        ? 'bg-rose-50 text-rose-600 border-rose-200'
                        : passenger.status?.toLowerCase() === 'inactive'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-emerald-100/70 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    {passenger.status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================
            EMERGENCY CONTACT DETAILS BANNER (Single Card with 3 Equal Sections & Divider Lines)
            ========================================================= */}
        <div className="bg-[#feea98]/50 border border-amber-200/80 rounded-2xl p-4 shadow-2xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {/* 1. Emergency Contact Details Title */}
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-400 text-black rounded-xl shrink-0 shadow-2xs">
                <Phone className="w-5 h-5 stroke-[2.4]" />
              </div>
              <h3 className="text-sm sm:text-base font-black text-black leading-tight">
                Emergency Contact Details
              </h3>
            </div>

            {/* 2. Contact Name */}
            <div className="flex items-center gap-3.5 md:border-l border-amber-300/80 md:pl-6">
              <div className="p-2 bg-white/80 rounded-xl text-black shrink-0 shadow-2xs border border-amber-200/60">
                <User className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <p className="text-xs sm:text-[13px] font-bold text-black">Contact Name</p>
                <p className="text-sm sm:text-base font-black text-black mt-0.5">
                  {passenger.emergencyContact?.name || '-'}
                </p>
              </div>
            </div>

            {/* 3. Contact Number */}
            <div className="flex items-center gap-3.5 md:border-l border-amber-300/80 md:pl-6">
              <div className="p-2 bg-white/80 rounded-xl text-black shrink-0 shadow-2xs border border-amber-200/60">
                <Phone className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <p className="text-xs sm:text-[13px] font-bold text-black">Contact Number</p>
                <p className="text-sm sm:text-base font-black text-black mt-0.5">
                  {passenger.emergencyContact?.phone || '-'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================
            STATS ROW: 6 Summary Cards (Dynamic per Active Tab)
            ========================================================= */}
        {activeTab === 'booking' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3">
            {/* 1. Total Bookings */}
            <div className="bg-[#fffdf0] rounded-2xl py-2.5 px-3 border border-amber-200/80 shadow-2xs flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#fef3c7] flex items-center justify-center shrink-0 p-1.5 shadow-2xs">
                <img src={totalBookingIcon} alt="Total Bookings" className="w-6 h-6 object-contain" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-700 truncate">Total Bookings</p>
                <h3 className="text-sm sm:text-base font-extrabold text-black leading-tight mt-0.5 whitespace-nowrap">
                  {bookingSummary?.totalBookings ?? passenger.totalBookings ?? 0}
                </h3>
              </div>
            </div>

            {/* 2. Upcoming Bookings */}
            <div className="bg-[#eff6ff] rounded-2xl py-2.5 px-3 border border-blue-200/80 shadow-2xs flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#dbeafe] flex items-center justify-center shrink-0 p-1.5 shadow-2xs">
                <Calendar className="w-4.5 h-4.5 text-blue-600" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-700 truncate">Upcoming</p>
                <h3 className="text-sm sm:text-base font-extrabold text-black leading-tight mt-0.5 whitespace-nowrap">
                  {bookingSummary?.upcomingBookings ?? 0}
                </h3>
              </div>
            </div>

            {/* 3. Active Bookings */}
            <div className="bg-[#ecfeff] rounded-2xl py-2.5 px-3 border border-cyan-200/80 shadow-2xs flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#cffafe] flex items-center justify-center shrink-0 p-1.5 shadow-2xs">
                <Car className="w-4.5 h-4.5 text-cyan-700" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-700 truncate">Active</p>
                <h3 className="text-sm sm:text-base font-extrabold text-black leading-tight mt-0.5 whitespace-nowrap">
                  {bookingSummary?.activeBookings ?? 0}
                </h3>
              </div>
            </div>

            {/* 4. Completed Bookings */}
            <div className="bg-[#f0fdf4] rounded-2xl py-2.5 px-3 border border-emerald-200/80 shadow-2xs flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#dcfce7] flex items-center justify-center shrink-0 p-1.5 shadow-2xs">
                <img src={completedRidesIcon} alt="Completed" className="w-6 h-6 object-contain" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-700 truncate">Completed</p>
                <h3 className="text-sm sm:text-base font-extrabold text-black leading-tight mt-0.5 whitespace-nowrap">
                  {bookingSummary?.completedBookings ?? passenger.completedRides ?? 0}
                </h3>
              </div>
            </div>

            {/* 5. Cancelled Bookings */}
            <div className="bg-[#fff1f2] rounded-2xl py-2.5 px-3 border border-rose-200/80 shadow-2xs flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#ffe4e6] flex items-center justify-center shrink-0 p-1.5 shadow-2xs">
                <img src={cancelledRidesIcon} alt="Cancelled" className="w-5.5 h-5.5 object-contain" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-700 truncate">Cancelled</p>
                <h3 className="text-sm sm:text-base font-extrabold text-black leading-tight mt-0.5 whitespace-nowrap">
                  {bookingSummary?.cancelledBookings ?? passenger.cancelledRides ?? 0}
                </h3>
              </div>
            </div>

            {/* 6. Total Amount Spent */}
            <div className="bg-[#faf5ff] rounded-2xl py-2.5 px-3 border border-purple-200/80 shadow-2xs flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#f3e8ff] flex items-center justify-center shrink-0 p-1.5 shadow-2xs">
                <img src={totalAmountIcon} alt="Total Spent" className="w-6 h-6 object-contain" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-700 truncate">Total Spent</p>
                <h3 className="text-sm sm:text-base font-extrabold text-black leading-tight mt-0.5 whitespace-nowrap">
                  {bookingSummary?.totalAmountSpent != null
                    ? formatINR(bookingSummary.totalAmountSpent)
                    : passenger.totalSpent}
                </h3>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3">
            {/* 1. Total Transactions */}
            <div className="bg-[#fffdf0] rounded-2xl py-2.5 px-3 border border-amber-200/80 shadow-2xs flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#fef3c7] flex items-center justify-center shrink-0 p-1.5 shadow-2xs">
                <CreditCard className="w-4.5 h-4.5 text-amber-600" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-700 truncate">Total Txns</p>
                <h3 className="text-sm sm:text-base font-extrabold text-black leading-tight mt-0.5 whitespace-nowrap">
                  {paymentSummary?.totalTransactions ?? 0}
                </h3>
              </div>
            </div>

            {/* 2. Total Fare Amount */}
            <div className="bg-[#eff6ff] rounded-2xl py-2.5 px-3 border border-blue-200/80 shadow-2xs flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#dbeafe] flex items-center justify-center shrink-0 p-1.5 shadow-2xs">
                <Wallet className="w-4.5 h-4.5 text-blue-600" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-700 truncate">Total Fare</p>
                <h3 className="text-sm sm:text-base font-extrabold text-black leading-tight mt-0.5 whitespace-nowrap">
                  {formatINR(paymentSummary?.totalFareAmount ?? 0)}
                </h3>
              </div>
            </div>

            {/* 3. Total Advance Paid */}
            <div className="bg-[#faf5ff] rounded-2xl py-2.5 px-3 border border-purple-200/80 shadow-2xs flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#f3e8ff] flex items-center justify-center shrink-0 p-1.5 shadow-2xs">
                <img src={totalAmountIcon} alt="Advance Paid" className="w-6 h-6 object-contain" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-700 truncate">Advance Paid</p>
                <h3 className="text-sm sm:text-base font-extrabold text-black leading-tight mt-0.5 whitespace-nowrap">
                  {formatINR(paymentSummary?.totalAdvancePaid ?? 0)}
                </h3>
              </div>
            </div>

            {/* 4. Total Paid Amount */}
            <div className="bg-[#f0fdf4] rounded-2xl py-2.5 px-3 border border-emerald-200/80 shadow-2xs flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#dcfce7] flex items-center justify-center shrink-0 p-1.5 shadow-2xs">
                <Check className="w-4.5 h-4.5 text-emerald-600 stroke-[2.5]" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-700 truncate">Total Paid</p>
                <h3 className="text-sm sm:text-base font-extrabold text-black leading-tight mt-0.5 whitespace-nowrap">
                  {formatINR(paymentSummary?.totalPaidAmount ?? 0)}
                </h3>
              </div>
            </div>

            {/* 5. Pending Amount */}
            <div className="bg-[#fff7ed] rounded-2xl py-2.5 px-3 border border-orange-200/80 shadow-2xs flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#ffedd5] flex items-center justify-center shrink-0 p-1.5 shadow-2xs">
                <Clock className="w-4.5 h-4.5 text-orange-600" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-700 truncate">Pending</p>
                <h3 className="text-sm sm:text-base font-extrabold text-black leading-tight mt-0.5 whitespace-nowrap">
                  {formatINR(paymentSummary?.pendingAmount ?? 0)}
                </h3>
              </div>
            </div>

            {/* 6. Refunded Amount */}
            <div className="bg-[#fff1f2] rounded-2xl py-2.5 px-3 border border-rose-200/80 shadow-2xs flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#ffe4e6] flex items-center justify-center shrink-0 p-1.5 shadow-2xs">
                <XCircle className="w-4.5 h-4.5 text-rose-600" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-700 truncate">Refunded</p>
                <h3 className="text-sm sm:text-base font-extrabold text-black leading-tight mt-0.5 whitespace-nowrap">
                  {formatINR(paymentSummary?.refundedAmount ?? 0)}
                </h3>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================
            TABS: Booking History vs Payment History
            ========================================================= */}
        <div className="flex items-center gap-2 pt-1 border-b border-slate-200 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab('booking')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-colors cursor-pointer whitespace-nowrap outline-none focus:outline-none focus-visible:outline-none border ${activeTab === 'booking'
              ? 'bg-[#fed011] text-black border-transparent shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200/70 font-bold'
              }`}
          >
            <Calendar className="w-4 h-4 text-black stroke-[2.4]" />
            <span>Booking History</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('payment')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-colors cursor-pointer whitespace-nowrap outline-none focus:outline-none focus-visible:outline-none border ${activeTab === 'payment'
              ? 'bg-[#fed011] text-black border-transparent shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200/70 font-bold'
              }`}
          >
            <CreditCard className="w-4 h-4 text-slate-800 stroke-[2.2]" />
            <span>Payment History</span>
          </button>
        </div>

        {/* =========================================================
            BOOKING HISTORY vs PAYMENT HISTORY DATA TABLES
            ========================================================= */}
        {activeTab === 'booking' ? (
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-4">
            {/* Booking Filters */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={bookingSearchInput}
                  onChange={(e) => setBookingSearchInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setBookingSearch(bookingSearchInput.trim());
                      setBookingPage(1);
                    }
                  }}
                  placeholder="Search route, driver or booking..."
                  className="w-full pl-9.5 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 font-medium"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={bookingStatus}
                  onChange={(e) => {
                    setBookingStatus(e.target.value);
                    setBookingPage(1);
                  }}
                  className="px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  <option value="all">All Status</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#feea98]/60 text-slate-900 font-bold rounded-2xl border-y border-amber-200/60">
                    <th className="py-3 px-3 rounded-l-xl">#</th>
                    <th className="py-3 px-3">Booking ID</th>
                    <th className="py-3 px-3">Route</th>
                    <th className="py-3 px-3">Travel Date &amp; Time</th>
                    <th className="py-3 px-3">Driver</th>
                    <th className="py-3 px-3">Vehicle</th>
                    <th className="py-3 px-3 text-center">Seats</th>
                    <th className="py-3 px-3">Fare</th>
                    <th className="py-3 px-3 rounded-r-xl text-center">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {isBookingsLoading ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-slate-400 font-bold text-xs sm:text-sm">
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
                          <span>Loading booking history...</span>
                        </div>
                      </td>
                    </tr>
                  ) : bookingsList.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-10 text-center text-slate-400 font-bold text-xs sm:text-sm">
                        No booking history records found for this passenger.
                      </td>
                    </tr>
                  ) : (
                    bookingsList.map((item, idx) => (
                      <tr
                        key={item.bookingId || idx}
                        className="hover:bg-slate-50/70 transition-colors text-slate-800"
                      >
                        <td className="py-3 px-3 font-bold text-slate-500">
                          {(bookingPage - 1) * bookingLimit + idx + 1}
                        </td>

                        <td className="py-3 px-3 font-bold text-black whitespace-nowrap">
                          #{item.bookingId}
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 font-bold text-slate-900">
                            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            <span className="max-w-[160px] truncate">{item.pickupAddress || '-'}</span>
                            <span className="text-slate-400 font-normal">→</span>
                            <span className="max-w-[160px] truncate">{item.dropAddress || '-'}</span>
                          </div>
                        </td>

                        <td className="py-3 px-3 font-medium text-slate-700 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                              {formatDisplayDate(item.departureDate || item.departureAt)}
                              {item.departureTime ? ` • ${String(item.departureTime).slice(0, 5)}` : ''}
                            </span>
                          </div>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <img
                              src={item.driver?.imageUrl || amitAvatar}
                              alt={item.driver?.name || 'Driver'}
                              className="w-6 h-6 rounded-full object-cover shrink-0 border border-slate-200"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = amitAvatar;
                              }}
                            />
                            <span className="font-bold text-black text-xs">
                              {item.driver?.name || '-'}
                            </span>
                          </div>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 font-bold text-slate-700 text-xs">
                            <Car className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                            <span>{item.vehicle?.registrationNumber || '-'}</span>
                          </div>
                        </td>

                        <td className="py-3 px-3 text-center font-bold text-slate-900">
                          {item.seats ?? 0}
                        </td>

                        <td className="py-3 px-3 font-bold text-black whitespace-nowrap">
                          {formatINR(item.fareAmount ?? 0)}
                        </td>

                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-block px-3 py-0.5 rounded-full text-xs font-bold border capitalize ${getStatusBadgeClass(item.status)}`}
                          >
                            {item.status || '-'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {bookingsTotal > 0 && (
              <Pagination
                currentPage={bookingPage}
                totalItems={bookingsTotal}
                itemsPerPage={bookingLimit}
                onPageChange={setBookingPage}
                onItemsPerPageChange={(limit) => {
                  setBookingLimit(limit);
                  setBookingPage(1);
                }}
                pageSizeOptions={[5, 10, 20, 50]}
                itemLabel="bookings"
              />
            )}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-4">
            {/* Payment Filters */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={paymentSearchInput}
                  onChange={(e) => setPaymentSearchInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setPaymentSearch(paymentSearchInput.trim());
                      setPaymentPage(1);
                    }
                  }}
                  placeholder="Search route, driver or order ID..."
                  className="w-full pl-9.5 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 font-medium"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={paymentStatus}
                  onChange={(e) => {
                    setPaymentStatus(e.target.value);
                    setPaymentPage(1);
                  }}
                  className="px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  <option value="all">Payment: All</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                </select>

                <select
                  value={advancePaymentStatus}
                  onChange={(e) => {
                    setAdvancePaymentStatus(e.target.value);
                    setPaymentPage(1);
                  }}
                  className="px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  <option value="all">Advance: All</option>
                  <option value="paid">Advance Paid</option>
                  <option value="pending">Advance Pending</option>
                  <option value="failed">Advance Failed</option>
                </select>

                <select
                  value={paymentMethod}
                  onChange={(e) => {
                    setPaymentMethod(e.target.value);
                    setPaymentPage(1);
                  }}
                  className="px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  <option value="all">Method: All</option>
                  <option value="online">Online</option>
                  <option value="cash">Cash</option>
                  <option value="wallet">Wallet</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#feea98]/60 text-slate-900 font-bold rounded-2xl border-y border-amber-200/60">
                    <th className="py-3 px-3 rounded-l-xl">#</th>
                    <th className="py-3 px-3">Booking ID</th>
                    <th className="py-3 px-3">Route</th>
                    <th className="py-3 px-3">Driver</th>
                    <th className="py-3 px-3">Fare Amount</th>
                    <th className="py-3 px-3">Advance</th>
                    <th className="py-3 px-3">Remaining</th>
                    <th className="py-3 px-3 text-center">Payment Status</th>
                    <th className="py-3 px-3">Method</th>
                    <th className="py-3 px-3 rounded-r-xl">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {isPaymentsLoading ? (
                    <tr>
                      <td colSpan={10} className="py-12 text-center text-slate-400 font-bold text-xs sm:text-sm">
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
                          <span>Loading payment history...</span>
                        </div>
                      </td>
                    </tr>
                  ) : paymentsList.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-10 text-center text-slate-400 font-bold text-xs sm:text-sm">
                        No payment history records found for this passenger.
                      </td>
                    </tr>
                  ) : (
                    paymentsList.map((item, idx) => (
                      <tr
                        key={`${item.bookingId}-${idx}`}
                        className="hover:bg-slate-50/70 transition-colors text-slate-800"
                      >
                        <td className="py-3 px-3 font-bold text-slate-500">
                          {(paymentPage - 1) * paymentLimit + idx + 1}
                        </td>

                        <td className="py-3 px-3 font-bold text-black whitespace-nowrap">
                          #{item.bookingId}
                        </td>

                        <td className="py-3 px-3 font-semibold text-slate-900 whitespace-nowrap max-w-[220px] truncate">
                          {item.route || '-'}
                        </td>

                        <td className="py-3 px-3 font-bold text-slate-800 whitespace-nowrap">
                          {item.driverName || '-'}
                        </td>

                        <td className="py-3 px-3 font-bold text-black whitespace-nowrap">
                          {formatINR(item.amount ?? 0)}
                        </td>

                        <td className="py-3 px-3 font-bold text-slate-900 whitespace-nowrap">
                          {formatINR(item.advanceAmount ?? 0)}
                        </td>

                        <td className="py-3 px-3 font-bold text-slate-700 whitespace-nowrap">
                          {formatINR(item.remainingFare ?? 0)}
                        </td>

                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-block px-3 py-0.5 rounded-full text-xs font-bold border capitalize ${getStatusBadgeClass(item.paymentStatus)}`}
                          >
                            {item.paymentStatus || '-'}
                          </span>
                        </td>

                        <td className="py-3 px-3 text-xs font-medium text-slate-600 whitespace-nowrap capitalize">
                          {item.paymentMethod || '-'}
                        </td>

                        <td className="py-3 px-3 text-xs font-medium text-slate-700 whitespace-nowrap">
                          {formatDisplayDate(item.paidAt || item.createdAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {paymentsTotal > 0 && (
              <Pagination
                currentPage={paymentPage}
                totalItems={paymentsTotal}
                itemsPerPage={paymentLimit}
                onPageChange={setPaymentPage}
                onItemsPerPageChange={(limit) => {
                  setPaymentLimit(limit);
                  setPaymentPage(1);
                }}
                pageSizeOptions={[5, 10, 20, 50]}
                itemLabel="payments"
              />
            )}
          </div>
        )}
      </div>

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-100 relative space-y-4 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedBooking(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-800 rounded-full hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-lg font-black text-slate-900">
                Booking #{selectedBooking.bookingId}
              </h3>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                Trip #{selectedBooking.tripId} • {selectedBooking.distanceKm ?? 0} km • {selectedBooking.seats ?? 0} seat(s)
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 font-semibold">Pickup:</span>
                <span className="font-bold text-slate-900 text-right">{selectedBooking.pickupAddress || '-'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 font-semibold">Drop:</span>
                <span className="font-bold text-slate-900 text-right">{selectedBooking.dropAddress || '-'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 font-semibold">Status:</span>
                <span className="font-bold capitalize text-slate-900">{selectedBooking.status || '-'}</span>
              </div>
              {selectedBooking.cancelledBy && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 font-semibold">Cancelled By:</span>
                  <span className="font-bold capitalize text-rose-600">{selectedBooking.cancelledBy}</span>
                </div>
              )}
            </div>

            {Array.isArray(selectedBooking.selectedSeats) && selectedBooking.selectedSeats.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-slate-700">Selected Seats</p>
                <div className="space-y-1">
                  {selectedBooking.selectedSeats.map((seat, i) => (
                    <div key={i} className="flex items-center justify-between text-xs p-2 rounded-xl bg-amber-50/50 border border-amber-100">
                      <span className="font-bold text-slate-800">{seat.seatName || seat.seatNumber}</span>
                      <span className="font-bold text-slate-900">{formatINR(seat.fareAmount ?? 0)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedBooking.payment && (
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
                <p className="font-bold text-slate-800 mb-1">Payment Breakdown</p>
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Fare:</span>
                  <span className="font-bold text-slate-900">{formatINR(selectedBooking.payment.amount ?? 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Advance ({selectedBooking.payment.advancePaymentStatus || '-'}):</span>
                  <span className="font-bold text-slate-900">{formatINR(selectedBooking.payment.advanceAmount ?? 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Remaining Fare:</span>
                  <span className="font-bold text-slate-900">{formatINR(selectedBooking.payment.remainingFare ?? 0)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
