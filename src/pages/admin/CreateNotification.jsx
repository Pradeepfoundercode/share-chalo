import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  ChevronDown,
  Send,
  User,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import DetailsHeader from '../../components/common/DetailsHeader';
import Pagination from '../../components/common/Pagination';
import { createNotificationApi } from '../../services/notification.services';
import { getUsersApi } from '../../services/user.services';
import { getDriversApi } from '../../services/driver.services';

// Custom SVGs requested by user
import financeSettlementsIcon from '../../assets/common/finance-settlements.svg';
import selectUsersIcon from '../../assets/common/72658f49-1c99-42c0-b972-a95bf219ed1e 9.svg';
import chatMessageIcon from '../../assets/common/chat-message-icon-transparent.svg';
import totalSeatsIcon from '../../assets/common/total-seats.svg';
import privateCarIcon from '../../assets/common/private-car.svg';
import group10Icon from '../../assets/common/Group (10).svg';
import defaultAvatar from '../../assets/common/amit_kumar_photo.png';

export default function CreateNotification() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Form states
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  // Recipient Target
  const [recipientOption, setRecipientOption] = useState('All Users');

  // User picker state
  const [userFilter, setUserFilter] = useState('All Users');
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [selectedDriverIds, setSelectedDriverIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(5);

  // Toast feedback
  const [toastMsg, setToastMsg] = useState('');

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  // Mutation for creating/broadcasting notification
  const createMutation = useMutation({
    mutationFn: createNotificationApi,
    onSuccess: (data) => {
      const msg = data?.message || 'Notification broadcasted successfully';
      toast.success(msg);
      triggerToast(msg);
      queryClient.invalidateQueries({ queryKey: ['admin-notifications'] });
      setTimeout(() => navigate('/notifications'), 1000);
    },
    onError: (err) => {
      const errorMsg =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to broadcast notification';
      toast.error(errorMsg);
      triggerToast(errorMsg);
    },
  });

  // Fetch Users when Selected Users is active
  const { data: usersResponse, isLoading: isUsersLoading } = useQuery({
    queryKey: ['notification-select-users', currentPage, entriesPerPage],
    queryFn: () => getUsersApi({ page: currentPage, limit: entriesPerPage }),
    enabled: recipientOption === 'Selected Users',
  });

  // Fetch Drivers when Selected Drivers is active
  const { data: driversResponse, isLoading: isDriversLoading } = useQuery({
    queryKey: ['notification-select-drivers', currentPage, entriesPerPage],
    queryFn: () => getDriversApi({ page: currentPage, limit: entriesPerPage }),
    enabled: recipientOption === 'Selected Drivers',
  });

  const activeMeta =
    recipientOption === 'Selected Drivers'
      ? driversResponse?.meta
      : usersResponse?.meta;

  const usersList = useMemo(() => {
    if (recipientOption === 'Selected Drivers') {
      const rawDrivers = driversResponse?.data?.drivers || driversResponse?.data || [];
      return Array.isArray(rawDrivers)
        ? [...rawDrivers]
            .sort((a, b) => {
              const idA = Number(a.driverId ?? a.id ?? a.userId ?? 0);
              const idB = Number(b.driverId ?? b.id ?? b.userId ?? 0);
              return idA - idB;
            })
            .map((d, idx) => ({
              id: d.driverId ?? d.id ?? d.userId ?? idx + 1,
              name: d.name || '-',
              avatar: d.imageUrl || '',
              type: 'Driver',
              phone: d.mobile || d.phone || '-',
            }))
        : [];
    }
    const rawUsers = usersResponse?.data?.users || usersResponse?.data || [];
    return Array.isArray(rawUsers)
      ? [...rawUsers]
          .sort((a, b) => {
            const idA = Number(a.userId ?? a.id ?? 0);
            const idB = Number(b.userId ?? b.id ?? 0);
            return idA - idB;
          })
          .map((u, idx) => ({
            id: u.userId ?? u.id ?? idx + 1,
            name: u.name || '-',
            avatar: u.imageUrl || '',
            type: 'Passenger',
            phone: u.mobile || u.phone || '-',
          }))
      : [];
  }, [recipientOption, usersResponse, driversResponse]);

  const isListLoading =
    recipientOption === 'Selected Users'
      ? isUsersLoading
      : recipientOption === 'Selected Drivers'
        ? isDriversLoading
        : false;

  const filteredUsers = usersList.filter((user) => {
    if (userFilter === 'Passenger' && user.type !== 'Passenger') return false;
    if (userFilter === 'Driver' && user.type !== 'Driver') return false;
    return true;
  });

  const isSelectionMode =
    recipientOption === 'Selected Users' || recipientOption === 'Selected Drivers';

  const activeSelectedIds =
    recipientOption === 'Selected Drivers' ? selectedDriverIds : selectedUserIds;

  const handleToggleUser = (id) => {
    if (recipientOption === 'Selected Drivers') {
      setSelectedDriverIds((prev) =>
        prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
      );
      return;
    }
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((u) => u !== id) : [...prev, id]
    );
  };

  const handleClearAll = () => {
    if (recipientOption === 'Selected Drivers') {
      setSelectedDriverIds([]);
    } else {
      setSelectedUserIds([]);
    }
  };

  const selectedCount = activeSelectedIds.length;
  const totalSelectedRecipients = selectedUserIds.length + selectedDriverIds.length;
  const isSendDisabled =
    createMutation.isPending ||
    !title.trim() ||
    !message.trim() ||
    (isSelectionMode && totalSelectedRecipients === 0);

  const handleSend = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Please enter a notification title');
      return;
    }
    if (!message.trim()) {
      toast.error('Please enter a notification message');
      return;
    }

    if (isSelectionMode) {
      if (totalSelectedRecipients === 0) {
        toast.error('Please select at least one user or driver');
        return;
      }

      const payload = {
        title: title.trim(),
        message: message.trim(),
        ...(selectedUserIds.length > 0 ? { userIds: selectedUserIds } : {}),
        ...(selectedDriverIds.length > 0 ? { driverIds: selectedDriverIds } : {}),
        scheduledAt: null,
      };

      createMutation.mutate(payload);
      return;
    }

    const payload = {
      title: title.trim(),
      message: message.trim(),
      target: 'all',
      topic: recipientOption === 'All Drivers' ? 'all_drivers' : 'all_users',
      scheduledAt: null,
    };

    createMutation.mutate(payload);
  };

  return (
    <div className="space-y-3 pb-8">
      {/* Toast */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4" />
          {toastMsg}
        </div>
      )}

      {/* =========================================================
          REUSABLE DETAILS HEADER BAR (Driver Details Style)
          ========================================================= */}
      <DetailsHeader
        title="Create Notification"
        breadcrumbs={[
          { label: 'Notifications', path: '/notifications' },
          { label: 'Create Notification' },
        ]}
      />

      {/* Main 2-Column Layout */}
      <form onSubmit={handleSend}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* =========================================================
              LEFT COLUMN (col-span-7): Title, Message, Send
              ========================================================= */}
          <div className="lg:col-span-7 space-y-3">
            {/* 1. Notification Title Card */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2.5 text-base sm:text-[17px] font-bold text-slate-900">
                  <div className="w-8.5 h-8.5 rounded-xl bg-[#fed011] flex items-center justify-center shrink-0 shadow-2xs">
                    <img src={financeSettlementsIcon} alt="Notification Title" className="w-5 h-5 object-contain" />
                  </div>
                  <span>Notification Title</span>
                  <span className="text-rose-500 font-bold">*</span>
                </label>
                <span className="text-xs sm:text-sm font-bold text-slate-400">
                  {title.length} / 80
                </span>
              </div>
              <input
                type="text"
                required
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter notification title..."
                className="w-full h-10.5 px-3.5 bg-white border border-slate-200 rounded-xl text-sm sm:text-[15px] font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-amber-400 shadow-2xs"
              />
            </div>

            {/* 2. Message Card */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2.5 text-base sm:text-[17px] font-bold text-slate-900">
                  <div className="w-8.5 h-8.5 rounded-xl bg-[#fed011] flex items-center justify-center shrink-0 shadow-2xs">
                    <img src={chatMessageIcon} alt="Message" className="w-5 h-5 object-contain" />
                  </div>
                  <span>Message</span>
                  <span className="text-rose-500 font-bold">*</span>
                </label>
                <span className="text-xs sm:text-sm font-bold text-slate-400">
                  {message.length} / 300
                </span>
              </div>
              <textarea
                rows="3"
                required
                maxLength={300}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your notification message here..."
                className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm sm:text-[15px] font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-amber-400 shadow-2xs resize-none leading-relaxed"
              ></textarea>
            </div>

            {/* Bottom Form Actions: Send Notification */}
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="submit"
                disabled={isSendDisabled}
                className="h-10.5 px-6 rounded-xl bg-[#fed011] hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed text-black text-sm sm:text-base font-bold flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="w-4.5 h-4.5 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4.5 h-4.5" />
                    <span>Send Notification</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* =========================================================
              RIGHT COLUMN (col-span-5): Select Recipients + Select Users / Drivers
              ========================================================= */}
          <div className="lg:col-span-5 space-y-3">
            {/* 1. Select Recipients Card */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-2">
              <label className="flex items-center gap-2.5 text-base sm:text-[17px] font-bold text-slate-900 pb-0.5">
                <div className="w-8.5 h-8.5 rounded-xl bg-[#fed011] flex items-center justify-center shrink-0 shadow-2xs">
                  <img src={totalSeatsIcon} alt="Select Recipients" className="w-5 h-5 object-contain" />
                </div>
                <span>Select Recipients</span>
                <span className="text-rose-500 font-bold">*</span>
              </label>

              <div className="space-y-1.5">
                {/* Option 1: All Users */}
                <div
                  onClick={() => {
                    setRecipientOption('All Users');
                    setSelectedUserIds([]);
                    setSelectedDriverIds([]);
                  }}
                  className={`p-2.5 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-2.5 ${recipientOption === 'All Users'
                    ? 'border-[#fed011] bg-[#fffdf0]'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                >
                  <div
                    className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${recipientOption === 'All Users'
                      ? 'border-[#fed011] bg-white'
                      : 'border-slate-300 bg-white'
                      }`}
                  >
                    {recipientOption === 'All Users' && (
                      <div className="w-2.5 h-2.5 rounded-full bg-[#fed011]" />
                    )}
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-[#fed011] flex items-center justify-center shrink-0 shadow-2xs">
                    <img src={group10Icon} alt="All Users" className="w-5 h-5 object-contain" />
                  </div>
                  <div>
                    <span className="text-sm sm:text-[15px] font-bold text-slate-900 block leading-tight">
                      All Users
                    </span>
                    <span className="text-xs text-slate-600 font-semibold leading-none">
                      Send to all passengers and drivers
                    </span>
                  </div>
                </div>

                {/* Option 2: All Drivers */}
                <div
                  onClick={() => {
                    setRecipientOption('All Drivers');
                    setSelectedUserIds([]);
                    setSelectedDriverIds([]);
                  }}
                  className={`p-2.5 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-2.5 ${recipientOption === 'All Drivers'
                    ? 'border-[#fed011] bg-[#fffdf0]'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                >
                  <div
                    className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${recipientOption === 'All Drivers'
                      ? 'border-[#fed011] bg-white'
                      : 'border-slate-300 bg-white'
                      }`}
                  >
                    {recipientOption === 'All Drivers' && (
                      <div className="w-2.5 h-2.5 rounded-full bg-[#fed011]" />
                    )}
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-[#fed011] flex items-center justify-center shrink-0 shadow-2xs">
                    <img src={privateCarIcon} alt="All Drivers" className="w-5 h-5 object-contain" />
                  </div>
                  <div>
                    <span className="text-sm sm:text-[15px] font-bold text-slate-900 block leading-tight">
                      All Drivers
                    </span>
                    <span className="text-xs text-slate-600 font-semibold leading-none">
                      Send only to registered drivers
                    </span>
                  </div>
                </div>

                {/* Option 3: Selected Users */}
                <div
                  onClick={() => {
                    setRecipientOption('Selected Users');
                    setUserFilter('All Users');
                    setCurrentPage(1);
                  }}
                  className={`p-2.5 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-2.5 ${recipientOption === 'Selected Users'
                    ? 'border-[#fed011] bg-[#fffdf0]'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                >
                  <div
                    className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${recipientOption === 'Selected Users'
                      ? 'border-[#fed011] bg-white'
                      : 'border-slate-300 bg-white'
                      }`}
                  >
                    {recipientOption === 'Selected Users' && (
                      <div className="w-2.5 h-2.5 rounded-full bg-[#fed011]" />
                    )}
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-[#fed011] flex items-center justify-center shrink-0 shadow-2xs">
                    <img src={totalSeatsIcon} alt="Selected Users" className="w-5 h-5 object-contain" />
                  </div>
                  <div>
                    <span className="text-sm sm:text-[15px] font-bold text-slate-900 block leading-tight">
                      Selected Users
                    </span>
                    <span className="text-xs text-slate-600 font-semibold leading-none">
                      Choose specific registered passengers
                    </span>
                  </div>
                </div>

                {/* Option 4: Selected Drivers */}
                <div
                  onClick={() => {
                    setRecipientOption('Selected Drivers');
                    setUserFilter('All Users');
                    setCurrentPage(1);
                  }}
                  className={`p-2.5 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-2.5 ${recipientOption === 'Selected Drivers'
                    ? 'border-[#fed011] bg-[#fffdf0]'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                >
                  <div
                    className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${recipientOption === 'Selected Drivers'
                      ? 'border-[#fed011] bg-white'
                      : 'border-slate-300 bg-white'
                      }`}
                  >
                    {recipientOption === 'Selected Drivers' && (
                      <div className="w-2.5 h-2.5 rounded-full bg-[#fed011]" />
                    )}
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-[#fed011] flex items-center justify-center shrink-0 shadow-2xs">
                    <img src={privateCarIcon} alt="Selected Drivers" className="w-5 h-5 object-contain" />
                  </div>
                  <div>
                    <span className="text-sm sm:text-[15px] font-bold text-slate-900 block leading-tight">
                      Selected Drivers
                    </span>
                    <span className="text-xs text-slate-600 font-semibold leading-none">
                      Choose specific registered drivers
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Select Users / Drivers Card */}
            {(recipientOption === 'Selected Users' || recipientOption === 'Selected Drivers') && (
            <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2.5 text-base sm:text-[17px] font-bold text-slate-900">
                  <div className="w-8.5 h-8.5 rounded-xl bg-[#fed011] flex items-center justify-center shrink-0 shadow-2xs">
                    <img src={selectUsersIcon} alt={recipientOption === 'Selected Drivers' ? 'Select Drivers' : 'Select Users'} className="w-5 h-5 object-contain" />
                  </div>
                  <span>{recipientOption === 'Selected Drivers' ? 'Select Drivers' : 'Select Users'}</span>
                  <span className="text-rose-500 font-bold">*</span>
                </label>

                <div className="flex items-center gap-2">
                  {selectedCount > 0 && (
                    <span className="text-xs font-bold text-slate-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg">
                      {selectedCount} selected
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 border border-rose-200/80 text-xs font-bold cursor-pointer transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              </div>

                {/* All Users Filter */}
                <div className="flex justify-end">
                  <div className="w-full sm:w-48 relative">
                    <button
                      type="button"
                      onClick={() => setFilterDropdownOpen(!filterDropdownOpen)}
                      className="w-full h-10 flex items-center justify-between px-3 text-xs sm:text-sm font-bold rounded-xl border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 cursor-pointer shadow-2xs transition-colors"
                    >
                      <span className="truncate">
                        {userFilter === 'Passenger' ? 'Passengers' : userFilter === 'Driver' ? 'Drivers' : 'All Users'}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 transition-transform ${filterDropdownOpen ? 'rotate-180' : ''
                          }`}
                      />
                    </button>

                    {/* Backdrop for outside click */}
                    {filterDropdownOpen && (
                      <div
                        className="fixed inset-0 z-30"
                        onClick={() => setFilterDropdownOpen(false)}
                      />
                    )}

                    {/* Custom Dropdown Menu matching Drivers page */}
                    {filterDropdownOpen && (
                      <div className="absolute right-0 left-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 z-40 space-y-0.5 animate-in fade-in zoom-in-95">
                        {[
                          { value: 'All Users', label: 'All Users' },
                          { value: 'Passenger', label: 'Passengers' },
                          { value: 'Driver', label: 'Drivers' }
                        ].map((item) => {
                          const isSelected = userFilter === item.value;
                          return (
                            <button
                              key={item.value}
                              type="button"
                              onClick={() => {
                                setUserFilter(item.value);
                                setFilterDropdownOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs sm:text-[13px] font-bold transition-all cursor-pointer ${isSelected
                                ? 'bg-[#fed011] text-black shadow-2xs'
                                : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'
                                }`}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

              {/* Users / Drivers Table */}
              <div className="overflow-x-auto scrollbar-thin rounded-xl border border-slate-100">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#feea98]/60 text-slate-900 font-black border-b border-amber-200/60 text-xs sm:text-sm">
                      <th className="py-2.5 px-3 w-10"></th>
                      <th className="py-2.5 px-3 whitespace-nowrap">
                        {recipientOption === 'Selected Drivers' ? 'Driver' : 'User'}
                      </th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Type</th>
                      <th className="py-2.5 px-3 whitespace-nowrap text-right">Mobile</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {isListLoading ? (
                      <tr>
                        <td colSpan={4} className="p-6 text-center text-slate-500 font-semibold text-xs sm:text-sm">
                          <div className="flex items-center justify-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
                            <span>Loading {recipientOption === 'Selected Drivers' ? 'drivers' : 'users'}...</span>
                          </div>
                        </td>
                      </tr>
                    ) : filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-6 text-center text-slate-400 font-semibold text-xs sm:text-sm">
                          No {recipientOption === 'Selected Drivers' ? 'drivers' : 'users'} found matching your filter.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((user) => {
                        const isChecked = activeSelectedIds.includes(user.id);
                        return (
                          <tr
                            key={user.id}
                            onClick={() => handleToggleUser(user.id)}
                            className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                          >
                            {/* Checkbox */}
                            <td className="py-2 px-3">
                              <div
                                className={`w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors ${
                                  isChecked
                                    ? 'bg-[#fed011] text-black font-bold'
                                    : 'border-2 border-slate-300 bg-white'
                                }`}
                              >
                                {isChecked && <span className="text-xs font-bold">✓</span>}
                              </div>
                            </td>

                            {/* Avatar + Name */}
                            <td className="py-2 px-3">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={user.avatar || defaultAvatar}
                                  alt={user.name}
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = defaultAvatar;
                                  }}
                                  className="w-8.5 h-8.5 rounded-full object-cover border border-amber-300 shrink-0 bg-white"
                                />
                                <span className="text-sm sm:text-[14.5px] font-bold text-slate-900 truncate">
                                  {user.name}
                                </span>
                              </div>
                            </td>

                            {/* Type Badge */}
                            <td className="py-2 px-3 whitespace-nowrap">
                              {user.type === 'Passenger' ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold text-sky-800 bg-sky-50 border border-sky-200">
                                  <User className="w-3.5 h-3.5 text-sky-600" />
                                  Passenger
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200">
                                  <span className="w-3.5 h-3.5 rounded-full border border-emerald-600 flex items-center justify-center text-[9px] font-bold">
                                    ✓
                                  </span>
                                  Driver
                                </span>
                              )}
                            </td>

                            {/* Phone */}
                            <td className="py-2 px-3 text-right whitespace-nowrap">
                              <span className="text-xs sm:text-sm font-bold text-slate-800">
                                {user.phone}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <Pagination
                currentPage={activeMeta?.page ?? currentPage}
                totalItems={activeMeta?.total ?? filteredUsers.length}
                itemsPerPage={entriesPerPage}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={(limit) => {
                  setEntriesPerPage(limit);
                  setCurrentPage(1);
                }}
                pageSizeOptions={[5, 10, 20, 50]}
                maxVisiblePages={2}
                className="pt-2 border-t border-slate-100"
              />
            </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
