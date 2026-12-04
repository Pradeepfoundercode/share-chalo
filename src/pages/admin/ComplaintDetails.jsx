import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  User,
  Phone,
  Mail,
  Car,
  Calendar,
  Clock,
  Flag,
  CreditCard,
  Shield,
  FileText,
  Star,
  Headphones,
  Paperclip,
  Download,
  AlertCircle,
  CheckCircle2,
  Send,
  PenTool,
  Info,
  ClipboardList,
  Tag,
  MessageSquare,
  MapPin,
  ChevronDown,
  RefreshCw,
  ImageOff
} from 'lucide-react';
import DetailsHeader from '../../components/common/DetailsHeader';
import {
  getSupportTicketByIdApi,
  updateSupportTicketApi,
} from '../../services/support.services';

export default function ComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Find complaint by raw ID or without prefix
  const cleanId = id?.replace(/^#/, '');

  // Fetch ticket details from API: GET /admins/support-tickets/{{ticketId}}
  const { data: ticketResponse, isLoading } = useQuery({
    queryKey: ['admin-support-ticket', cleanId],
    queryFn: () => getSupportTicketByIdApi(cleanId),
    enabled: Boolean(cleanId),
    retry: 1,
  });

  const apiData = ticketResponse?.data || ticketResponse?.ticket || ticketResponse;

  const complaint = useMemo(() => {
    if (apiData && (apiData.id || apiData._id || apiData.ticketId || apiData.subject || apiData.user)) {
      const u = apiData.user || apiData.passenger || apiData.driver || {};
      const rawDate = apiData.createdAt || apiData.createdOn;
      let createdOn = '-';
      if (rawDate) {
        try {
          const d = new Date(rawDate);
          if (!isNaN(d.getTime())) {
            createdOn = `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}, ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
          } else {
            createdOn = String(rawDate);
          }
        } catch {
          createdOn = String(rawDate);
        }
      }

      const rawStatus = apiData.status || apiData.ticketStatus || 'Open';
      let normalizedStatus = 'Open';
      const lower = String(rawStatus).toLowerCase();
      if (lower.includes('progress')) normalizedStatus = 'In Progress';
      else if (lower === 'resolved') normalizedStatus = 'Resolved';
      else if (lower === 'closed') normalizedStatus = 'Closed';
      else normalizedStatus = 'Open';

      return {
        ...apiData,
        id: apiData.id || apiData._id || cleanId,
        numericId: apiData.numericId || cleanId,
        ticketId: apiData.ticketId || (cleanId ? `#TKT-${cleanId}` : '#1'),
        user: {
          name: u.name || apiData.userName || 'User',
          avatar: u.avatar || u.imageUrl || apiData.imageUrl || '',
          email: u.email || apiData.email || '-',
          phone: u.mobile || u.phone || apiData.mobile || apiData.phone || '-',
        },
        userType: apiData.userType || (apiData.role === 'driver' ? 'Driver' : 'Passenger'),
        category: apiData.category || apiData.type || 'Ride Issue',
        subject: apiData.subject || apiData.title || '-',
        description: apiData.description || apiData.message || 'No description provided.',
        relatedRide: apiData.relatedRide || (apiData.rideId ? { rideId: apiData.rideId, date: '-', time: '', route: '-', fare: '-' } : null),
        attachments: apiData.attachments || [],
        ticketStatus: normalizedStatus,
        createdOn,
        lastUpdated: apiData.updatedAt ? new Date(apiData.updatedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : createdOn,
        priority: apiData.priority || 'Medium',
        timeline: apiData.timeline || [
          {
            id: 1,
            title: 'Complaint Created',
            description: `Ticket created for ${u.name || 'User'}.`,
            date: createdOn.split(',')[0] || '-',
            time: createdOn.split(',')[1]?.trim() || '',
            color: 'yellow',
          },
        ],
      };
    }

    return null;
  }, [apiData, cleanId]);

  // Action status and remarks state
  const queryClient = useQueryClient();
  const statusDropdownRef = useRef(null);
  const [ticketStatus, setTicketStatus] = useState('Open');
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [adminRemarks, setAdminRemarks] = useState('');
  const [avatarError, setAvatarError] = useState(false);

  const isAlreadyResolved =
    complaint?.ticketStatus === 'Resolved' ||
    String(complaint?.status || '').toLowerCase() === 'resolved';

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target)) {
        setStatusDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setAvatarError(false);
  }, [complaint?.user?.avatar]);

  useEffect(() => {
    if (complaint?.ticketStatus) {
      setTicketStatus(complaint.ticketStatus);
    }
    if (complaint?.adminResponse != null) {
      setAdminRemarks(complaint.adminResponse);
    }
  }, [complaint?.ticketStatus, complaint?.adminResponse]);

  const updateMutation = useMutation({
    mutationFn: (payload) => updateSupportTicketApi(cleanId, payload),
    onSuccess: (res, variables) => {
      toast.success(res?.message || 'Complaint status updated successfully!');
      queryClient.setQueryData(['admin-support-ticket', cleanId], (old) => {
        if (res?.data) {
          return { ...(old || {}), ...res, data: res.data };
        }
        if (!old) return old;
        const prevData = old.data || old.ticket || old;
        const updatedData = {
          ...prevData,
          status: variables.status,
          adminResponse: variables.adminResponse,
        };
        if (old.data) return { ...old, data: updatedData };
        if (old.ticket) return { ...old, ticket: updatedData };
        return updatedData;
      });
      queryClient.invalidateQueries({
        queryKey: ['admin-support-tickets'],
        refetchType: 'none',
      });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to update support ticket');
    },
  });

  // Status badge styling
  const renderStatusBadge = (status) => {
    switch (status) {
      case 'Open':
        return (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs sm:text-[13px] font-bold text-rose-600 bg-rose-50 border border-rose-200 whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0"></span>
            Open
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full text-xs sm:text-[13px] font-bold text-blue-600 bg-blue-50 border border-blue-200 whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0"></span>
            In Progress
          </span>
        );
      case 'Resolved':
        return (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs sm:text-[13px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0"></span>
            Resolved
          </span>
        );
      case 'Closed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs sm:text-[13px] font-bold text-purple-700 bg-purple-50 border border-purple-200 whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></span>
            Closed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs sm:text-[13px] font-bold text-slate-700 bg-slate-100 whitespace-nowrap">
            {status}
          </span>
        );
    }
  };

  const handleUpdateTicket = (e) => {
    e.preventDefault();
    if (isAlreadyResolved) return;
    const trimmedResponse = adminRemarks.trim();
    if (!trimmedResponse) {
      toast.error('Please enter admin response');
      return;
    }

    const statusMap = {
      Open: 'open',
      'In Progress': 'in_progress',
      Resolved: 'resolved',
      Closed: 'closed',
    };

    updateMutation.mutate({
      status: statusMap[ticketStatus] || 'open',
      adminResponse: trimmedResponse,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center select-none">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#fed011] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-500">Loading complaint details...</p>
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="space-y-4 pb-12">
        <DetailsHeader
          title="Complaint Details"
          breadcrumbs={[
            { label: 'Support & Complaints', path: '/support' },
            { label: 'Complaint Details' },
          ]}
        />
        <div className="bg-white border border-slate-200/90 rounded-2xl p-12 text-center shadow-2xs">
          <p className="text-sm font-bold text-slate-500">Complaint details not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-12">

      {/* =========================================================
          REUSABLE DETAILS HEADER BAR
          ========================================================= */}
      <DetailsHeader
        title="Complaint Details"
        breadcrumbs={[
          { label: 'Support & Complaints', path: '/support' },
          { label: 'Complaint Details' },
        ]}
      />

      {/* Main Content Cards */}
      <div className="space-y-4">
          {/* 1. User Header Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center gap-4 shadow-2xs">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-amber-300 p-0.5 shrink-0 overflow-hidden bg-amber-50 flex items-center justify-center">
              {complaint.user?.avatar && !avatarError ? (
                <img
                  src={complaint.user.avatar}
                  alt={complaint.user?.name || 'User'}
                  onError={() => setAvatarError(true)}
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-center px-1.5 w-full">
                  <ImageOff className="w-5 h-5 text-slate-400 shrink-0 mb-0.5" />
                  <span className="text-[10px] leading-tight font-semibold text-slate-500 truncate w-full">
                    {complaint.user?.name || 'User'}
                  </span>
                </div>
              )}
            </div>

            <div className="flex-1 min-w-[200px]">
              <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                  {complaint.user?.name || 'User'}
                </h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs sm:text-[13px] font-bold text-sky-800 bg-sky-50 border border-sky-200">
                  <User className="w-3.5 h-3.5 text-sky-600" />
                  {complaint.userType || 'Passenger'}
                </span>
              </div>

              <div className="flex flex-col gap-1 text-sm sm:text-[15px] text-slate-600 font-medium">
                <span className="flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="font-bold text-slate-800">
                    {complaint.user?.phone || '-'}
                  </span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="font-bold text-slate-800">
                    {complaint.user?.email || '-'}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* 2. Complaint Information Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-2.5">
            <div className="flex items-center gap-2 text-slate-900 pb-2 border-b border-slate-100">
              <ClipboardList className="w-5 h-5 text-amber-500 shrink-0" />
              <h3 className="text-base sm:text-[17px] font-black tracking-tight text-slate-900">
                Complaint Information
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-y-2.5 sm:gap-x-4 text-sm sm:text-[15px]">
              {/* Ticket ID */}
              <div className="sm:col-span-3 font-bold text-slate-500 flex items-center">Ticket ID</div>
              <div className="sm:col-span-9 font-black text-slate-900 font-mono text-base">
                {complaint.ticketId}
              </div>

              {/* Status */}
              <div className="sm:col-span-3 font-bold text-slate-500 flex items-center">Status</div>
              <div className="sm:col-span-9 flex items-center">
                {renderStatusBadge(complaint.ticketStatus)}
              </div>

              {/* Category */}
              <div className="sm:col-span-3 font-bold text-slate-500 flex items-center">Category</div>
              <div className="sm:col-span-9 font-bold text-slate-800 flex items-center gap-2">
                <Car className="w-4.5 h-4.5 text-slate-600 shrink-0" />
                <span className="text-sm sm:text-base font-bold text-slate-900">{complaint.category}</span>
              </div>

              {/* Subject */}
              <div className="sm:col-span-3 font-bold text-slate-500 flex items-center">Subject</div>
              <div className="sm:col-span-9 font-black text-slate-900 text-sm sm:text-base">
                {complaint.subject}
              </div>

              {/* Description */}
              <div className="sm:col-span-3 font-bold text-slate-500">Description</div>
              <div className="sm:col-span-9 font-medium text-slate-700 leading-snug bg-slate-50/80 p-2.5 sm:p-3 rounded-xl border border-slate-100 text-sm sm:text-[14.5px]">
                {complaint.description}
              </div>
            </div>
          </div>

          {/* 3. Related Ride Details Card */}
          {complaint.relatedRide && (
            <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-2.5">
              <div className="flex items-center gap-2 text-slate-900 pb-2 border-b border-slate-100">
                <Car className="w-5 h-5 text-amber-500 shrink-0" />
                <h3 className="text-base sm:text-[17px] font-black tracking-tight text-slate-900">
                  Related Ride Details
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                {/* Ride ID */}
                <div className="bg-amber-50/40 p-2 sm:p-2.5 rounded-xl border border-amber-200/60">
                  <div className="text-xs sm:text-[13px] font-bold text-slate-500 mb-1">Ride ID</div>
                  <span className="inline-block px-2 py-0.5 rounded-md bg-[#fed011]/30 border border-amber-300 font-mono font-black text-sm text-slate-900">
                    {complaint.relatedRide.rideId}
                  </span>
                </div>

                {/* Ride Date & Time */}
                <div className="bg-slate-50/70 p-2 sm:p-2.5 rounded-xl border border-slate-100">
                  <div className="text-xs sm:text-[13px] font-bold text-slate-500 mb-1">
                    Ride Date & Time
                  </div>
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-900">
                    <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="truncate">
                      {complaint.relatedRide.date}, {complaint.relatedRide.time}
                    </span>
                  </div>
                </div>

                {/* Route */}
                <div className="bg-slate-50/70 p-2 sm:p-2.5 rounded-xl border border-slate-100">
                  <div className="text-xs sm:text-[13px] font-bold text-slate-500 mb-1">Route</div>
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-900">
                    <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="truncate">{complaint.relatedRide.route}</span>
                  </div>
                </div>

                {/* Fare */}
                <div className="bg-slate-50/70 p-2 sm:p-2.5 rounded-xl border border-slate-100">
                  <div className="text-xs sm:text-[13px] font-bold text-slate-500 mb-1">Fare</div>
                  <div className="text-sm sm:text-base font-black text-slate-900">
                    {complaint.relatedRide.fare}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. Attachments (2) Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-2.5">
            <div className="flex items-center gap-2 text-slate-900 pb-2 border-b border-slate-100">
              <Paperclip className="w-5 h-5 text-amber-500 shrink-0" />
              <h3 className="text-base sm:text-[17px] font-black tracking-tight text-slate-900">
                Attachments ({complaint.attachments?.length || 0})
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              {complaint.attachments?.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl border border-slate-200 bg-slate-50/40 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Thumbnail preview */}
                    <div className="w-16 h-12 rounded-lg border border-slate-200 bg-white overflow-hidden shrink-0 flex items-center justify-center">
                      <img
                        src={att.preview}
                        alt={att.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="truncate">
                      <div className="text-sm sm:text-[15px] font-black text-slate-900 truncate">
                        {att.name}
                      </div>
                      <div className="text-xs sm:text-[13px] font-bold text-slate-500">
                        ({att.size})
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => alert(`Downloading ${att.name}...`)}
                    className="w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-amber-50 flex items-center justify-center text-slate-700 hover:text-black transition-colors cursor-pointer shrink-0 ml-2"
                    title="Download attachment"
                  >
                    <Download className="w-4 h-4 text-slate-700" />
                  </button>
                </div>
              ))}
            </div>
          </div>
      </div>

      {/* =========================================================
          FULL WIDTH BOTTOM CARD: Update Status & Add Resolution
          ========================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-2xs">
        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100 mb-3.5">
          <PenTool className="w-5 h-5 text-amber-500 shrink-0" />
          <h3 className="text-base sm:text-[17px] font-black text-slate-900">
            Update Status & Add Resolution
          </h3>
        </div>

        <form onSubmit={handleUpdateTicket} className="space-y-3.5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4">
            {/* Custom Update Status Dropdown */}
            <div className="lg:col-span-3" ref={statusDropdownRef}>
              <label className="block text-xs sm:text-sm font-black text-slate-800 mb-1">
                Update Status <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <button
                  type="button"
                  disabled={isAlreadyResolved}
                  onClick={() => setStatusDropdownOpen((prev) => !prev)}
                  className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 flex items-center justify-between focus:outline-none focus:border-amber-400 shadow-2xs cursor-pointer disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed"
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        ticketStatus === 'Open'
                          ? 'bg-rose-500'
                          : ticketStatus === 'In Progress'
                          ? 'bg-blue-500'
                          : ticketStatus === 'Resolved'
                          ? 'bg-emerald-600'
                          : 'bg-purple-600'
                      }`}
                    />
                    <span>{ticketStatus}</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform ${
                      statusDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {statusDropdownOpen && !isAlreadyResolved && (
                  <div className="absolute left-0 right-0 bottom-full mb-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 z-40 space-y-0.5">
                    {[
                      { label: 'Open', dot: 'bg-rose-500' },
                      { label: 'In Progress', dot: 'bg-blue-500' },
                      { label: 'Resolved', dot: 'bg-emerald-600' },
                      { label: 'Closed', dot: 'bg-purple-600' },
                    ].map((opt) => {
                      const isSelected = ticketStatus === opt.label;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            setTicketStatus(opt.label);
                            setStatusDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-[13px] font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#fed011] text-black shadow-2xs font-bold'
                              : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full shrink-0 ${opt.dot}`} />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Admin Response Input */}
            <div className="lg:col-span-9">
              <label className="block text-xs sm:text-sm font-black text-slate-800 mb-1">
                Admin Response <span className="text-rose-500">*</span>
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5 sm:gap-3">
                <div className="flex-1">
                  <input
                    type="text"
                    value={adminRemarks}
                    onChange={(e) => setAdminRemarks(e.target.value)}
                    disabled={isAlreadyResolved}
                    placeholder="Enter your response here..."
                    className="w-full h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-amber-400 shadow-2xs disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed"
                  />
                </div>

                {/* Yellow Update Ticket Button */}
                <button
                  type="submit"
                  disabled={updateMutation.isPending || isAlreadyResolved}
                  className="h-11 px-6 rounded-xl bg-[#fed011] hover:bg-amber-400 disabled:opacity-50 disabled:hover:bg-[#fed011] disabled:cursor-not-allowed text-black text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors shrink-0"
                >
                  <Send className="w-4.5 h-4.5" />
                  <span>{updateMutation.isPending ? 'Updating...' : 'Update Ticket'}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

