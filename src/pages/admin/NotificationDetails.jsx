import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import DetailsHeader from '../../components/common/DetailsHeader';
import { getNotificationByIdApi } from '../../services/notification.services';
import { RefreshCw, AlertCircle } from 'lucide-react';

// Asset Icons from src/assets/
import megaphoneIcon from '../../assets/notifications/megaphone-icon-transparent.svg';
import calendarBlueIcon from '../../assets/notifications/calendar-blue.svg';
import chatMessageIcon from '../../assets/common/chat-message-icon-transparent.svg';
import group1Icon from '../../assets/common/Group (1).svg';
import driverCarIcon from '../../assets/common/car-green.svg';
import infoIcon from '../../assets/common/info-icon-transparent.svg';
import alertCircleIcon from '../../assets/common/alert-circle-icon.svg';
import driverRoleIcon from '../../assets/common/50faa1d6-f73a-4c77-b528-d5ff6b3e8fa5 1.svg';
import assignedDriverIcon from '../../assets/common/assigned-driver.svg';

export default function NotificationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Match notification by ID (raw or numeric)
  const cleanId = id?.replace(/^#/, '');

  // Fetch notification details from API: GET /admins/notifications/{{notifId}}
  const { data: notifResponse, isLoading } = useQuery({
    queryKey: ['admin-notification-detail', cleanId],
    queryFn: () => getNotificationByIdApi(cleanId),
    enabled: Boolean(cleanId),
    retry: 1,
  });

  const apiData = notifResponse?.data || notifResponse?.notification || notifResponse;

  // Helper to format ISO date
  const formatDateTime = (dateStr) => {
    if (!dateStr) return '-';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return String(dateStr);
      return (
        d.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }) +
        ', ' +
        d.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch {
      return String(dateStr);
    }
  };

  const notification = useMemo(() => {
    if (apiData && (apiData.id !== undefined || apiData.title)) {
      const rawStatus = apiData.status || 'sent';
      const normalizedStatus =
        rawStatus.toLowerCase() === 'sent'
          ? 'Sent'
          : rawStatus.toLowerCase() === 'scheduled'
          ? 'Scheduled'
          : rawStatus.toLowerCase() === 'failed'
          ? 'Failed'
          : rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);

      const createdOnFormatted = formatDateTime(apiData.createdAt);
      const sentOnFormatted = apiData.scheduledAt
        ? formatDateTime(apiData.scheduledAt)
        : createdOnFormatted;

      const recipientCount = apiData.recipientCount ?? 0;
      const deliverySummary = apiData.deliverySummary || {};
      const breakdown = apiData.breakdown || {};
      const failedRecipients = Array.isArray(apiData.failedRecipients)
        ? apiData.failedRecipients
        : [];
      const recipients = Array.isArray(apiData.recipients) ? apiData.recipients : [];

      return {
        id: String(apiData.id),
        title: apiData.title || 'Untitled Notification',
        fullMessage: apiData.message || '-',
        recipientType: apiData.targetLabel || apiData.target || 'All Users & Drivers',
        totalRecipients: recipientCount,
        status: normalizedStatus,
        createdOn: createdOnFormatted,
        sentOn: sentOnFormatted,
        createdBy: apiData.createdBy || 'Admin',
        iconType: apiData.iconType || 'megaphone',
        recipients,
        breakdown: {
          passengers: breakdown.passengers ?? 0,
          drivers: breakdown.drivers ?? 0,
        },
        deliverySummary: {
          sent: deliverySummary.sent ?? (rawStatus.toLowerCase() === 'sent' ? recipientCount : 0),
          delivered: deliverySummary.delivered ?? 0,
          pending: deliverySummary.pending ?? 0,
          failed: deliverySummary.failed ?? 0,
          deliveredPercent: deliverySummary.deliveredPercent ?? '0%',
          pendingPercent: deliverySummary.pendingPercent ?? '0%',
          failedPercent: deliverySummary.failedPercent ?? '0%',
        },
        failedRecipients,
      };
    }

    return null;
  }, [apiData, cleanId]);

  const renderNotificationIcon = (iconType) => {
    switch (iconType) {
      case 'megaphone':
        return <img src={megaphoneIcon} alt="Offer" className="w-9 h-9 object-contain" />;
      case 'car':
        return <img src={driverCarIcon} alt="Car" className="w-9 h-9 object-contain" />;
      case 'info':
        return <img src={infoIcon} alt="Info" className="w-9 h-9 object-contain" />;
      case 'alert':
        return <img src={alertCircleIcon} alt="Alert" className="w-9 h-9 object-contain" />;
      default:
        return <img src={megaphoneIcon} alt="Notification" className="w-9 h-9 object-contain" />;
    }
  };

  const renderStatusBadge = (status) => {
    switch (status) {
      case 'Sent':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs sm:text-sm font-bold text-emerald-700 bg-emerald-50 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
            Sent
          </span>
        );
      case 'Scheduled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs sm:text-sm font-bold text-blue-700 bg-blue-50 border border-blue-200">
            <span className="w-2 h-2 rounded-full bg-blue-600"></span>
            Scheduled
          </span>
        );
      case 'Failed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs sm:text-sm font-bold text-rose-700 bg-rose-50 border border-rose-200">
            <span className="w-2 h-2 rounded-full bg-rose-600"></span>
            Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs sm:text-sm font-bold text-slate-700 bg-slate-100">
            {status}
          </span>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center select-none">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#fed011] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-500">Loading notification details...</p>
        </div>
      </div>
    );
  }

  if (!notification) {
    return (
      <div className="space-y-3 pb-8">
        <DetailsHeader
          title="Notification Details"
          breadcrumbs={[
            { label: 'Notifications', path: '/notifications' },
            { label: 'Notification Details' },
          ]}
        />
        <div className="bg-white border border-slate-200/90 rounded-2xl p-12 text-center shadow-2xs">
          <p className="text-sm font-bold text-slate-500">Notification details not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 pb-8">
      {/* =========================================================
          REUSABLE DETAILS HEADER BAR (Driver Details Style)
          ========================================================= */}
      <DetailsHeader
        title="Notification Details"
        breadcrumbs={[
          { label: 'Notifications', path: '/notifications' },
          { label: 'Notification Details' },
        ]}
      />

      {/* Main Content */}
      <div className="space-y-3.5">
          {/* 1. Top Banner Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-4.5 flex items-center gap-4 shadow-2xs">
            <div className="w-15 h-15 rounded-2xl bg-emerald-50 border border-emerald-200/60 flex items-center justify-center shrink-0">
              {renderNotificationIcon(notification.iconType)}
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug">
                {notification.title}
              </h2>
              <div className="flex items-center gap-3 text-sm sm:text-[15px] font-bold text-slate-600 mt-1">
                <span className="flex items-center gap-1.5">
                  <img src={calendarBlueIcon} alt="Date" className="w-5 h-5 object-contain" />
                  <span>{notification.sentOn}</span>
                </span>
              </div>
            </div>
          </div>

          {/* 2. Notification Info Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-4.5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-[#fed011] flex items-center justify-center shrink-0 shadow-2xs">
                <img src={chatMessageIcon} alt="Notification Info" className="w-5.5 h-5.5 object-contain" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Notification Info
              </h3>
            </div>

            <div className="space-y-2.5 text-sm sm:text-[15px]">
              <div className="grid grid-cols-12 gap-2 items-center">
                <span className="col-span-3 sm:col-span-2 font-bold text-slate-500 text-sm sm:text-[15px]">
                  Title
                </span>
                <span className="col-span-1 text-slate-400 text-center font-bold">:</span>
                <span className="col-span-8 sm:col-span-9 font-bold text-slate-900 text-sm sm:text-[16px]">
                  {notification.title}
                </span>
              </div>

              <div className="grid grid-cols-12 gap-2 items-start">
                <span className="col-span-3 sm:col-span-2 font-bold text-slate-500 pt-0.5 text-sm sm:text-[15px]">
                  Message
                </span>
                <span className="col-span-1 text-slate-400 text-center font-bold pt-0.5">:</span>
                <span className="col-span-8 sm:col-span-9 font-medium text-slate-800 leading-relaxed whitespace-pre-line text-sm sm:text-[14.5px] py-0.5">
                  {notification.fullMessage}
                </span>
              </div>

              <div className="grid grid-cols-12 gap-2 items-center">
                <span className="col-span-3 sm:col-span-2 font-bold text-slate-500 text-sm sm:text-[15px]">
                  Status
                </span>
                <span className="col-span-1 text-slate-400 text-center font-bold">:</span>
                <div className="col-span-8 sm:col-span-9">
                  {renderStatusBadge(notification.status)}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Recipient Details Card (Shown only when recipients list is returned by API) */}
          {Array.isArray(notification.recipients) && notification.recipients.length > 0 && (
            <div className="w-full lg:w-1/2 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-4.5 shadow-2xs space-y-3">
              <div className="flex items-center justify-between gap-2.5 pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#fed011] flex items-center justify-center shrink-0 shadow-2xs">
                    <img src={group1Icon} alt="Recipients" className="w-5.5 h-5.5 object-contain" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    Recipient Details
                  </h3>
                </div>
                <span className="text-xs font-bold text-slate-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
                  {notification.recipients.length} Selected
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#feea98]/60 text-slate-900 font-bold border-b border-amber-200/60 text-xs sm:text-sm">
                      <th className="py-2.5 px-3 w-12 text-center">#</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Name</th>
                      <th className="py-2.5 px-3 whitespace-nowrap text-right">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {notification.recipients.map((rec, idx) => {
                      const isDriver = (rec.role || '').toLowerCase() === 'driver';
                      return (
                        <tr key={rec.id ?? idx} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-2.5 px-3 text-center text-slate-500 font-bold">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">
                            {rec.name || '-'}
                          </td>
                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            {isDriver ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200">
                                <img src={driverRoleIcon} alt="Driver" className="w-4 h-4 object-contain" />
                                Driver
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold text-sky-800 bg-sky-50 border border-sky-200">
                                <img src={assignedDriverIcon} alt="Passenger" className="w-4 h-4 object-contain" />
                                Passenger
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
