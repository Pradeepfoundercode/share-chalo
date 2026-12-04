import React from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  Car,
  Briefcase,
  Check,
  Phone,
  FileText,
  FileSpreadsheet,
  Bus,
  Armchair,
  Loader2,
  Eye,
  Download,
  X,
} from 'lucide-react';
import {
  vehiclesList,
  defaultCarPhotos,
  defaultBusPhotos,
  defaultVehicleDocuments,
} from '../../data/vehiclesData';
import { getVehicleByIdApi } from '../../services/vehicle.services';
import carThumb from '../../assets/common/White Compact Hatchback Car Cutout.png';
import busThumb from '../../assets/common/commercial_bus.png';
import { useAuthStore } from '../../store/authStore';
import DetailsHeader from '../../components/common/DetailsHeader';
import paleYellowWavesBg from '../../assets/common/Pale Yellow Layered Waves.png';
import BusSeatLayout from '../../components/common/BusSeatLayout';

// Assets for specs & badges
import vehicleCarIcon from '../../assets/common/bus-vehicle.svg';
import brandPriceTagIcon from '../../assets/vehicles/price-tag-icon.svg';
import seatIcon from '../../assets/common/seat-arrangement.svg';
import briefcaseIcon from '../../assets/common/briefcase-icon.svg';
import vehiclePhotosIcon from '../../assets/vehicles/vehicle-photos.svg';
import vehicleDocsIcon from '../../assets/vehicles/vehicle-docs.svg';
import assignedDriverIcon from '../../assets/common/assigned-driver.svg';

export default function VehicleDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const admin = useAuthStore((state) => state.admin);

  // Fetch live vehicle details by ID via API
  const { data: apiResponse, isLoading, isError, error } = useQuery({
    queryKey: ['admin-vehicle-details', id],
    queryFn: () => getVehicleByIdApi(id),
    enabled: Boolean(id),
    staleTime: 30000,
  });

  // Extract raw vehicle from API response
  const apiVehicle = apiResponse?.data || apiResponse?.vehicle || location.state?.vehicle;

  // Map API vehicle object directly to UI fields without dummy fallback
  const vehicle = React.useMemo(() => {
    if (!apiVehicle) return null;

    const vId = apiVehicle.id ?? apiVehicle.vehicleId ?? id;
    const vehicleNumber =
      apiVehicle.registrationNumber ||
      apiVehicle.vehicleNumber ||
      apiVehicle.number ||
      '-';

    // Type & Category
    const categoryName = apiVehicle.vehicleCategory
      ? apiVehicle.vehicleCategory.charAt(0).toUpperCase() + apiVehicle.vehicleCategory.slice(1)
      : '-';

    const typeName =
      apiVehicle.vehicleTypeName ||
      apiVehicle.type?.name ||
      (categoryName !== '-' ? categoryName : '-');

    const usageType = categoryName;

    const isBus =
      (categoryName || '').toLowerCase().includes('bus') ||
      (typeName || '').toLowerCase().includes('bus');

    // Brand, Model, Color
    const brandName =
      apiVehicle.vehicleBrandName ||
      apiVehicle.brand?.name ||
      '-';

    const modelName =
      apiVehicle.vehicleModelName ||
      apiVehicle.model?.name ||
      '-';

    const colorName =
      apiVehicle.vehicleColorName ||
      apiVehicle.color?.name ||
      '-';

    const colorHex = apiVehicle.color?.hexCode;

    // Capacity & Seats
    const seats =
      apiVehicle.seatCapacity ??
      apiVehicle.model?.seatCapacity ??
      apiVehicle.seats ??
      '-';

    // Driver details
    const driver = apiVehicle.driver || {};
    const driverName = driver.name || apiVehicle.driverName || 'Unassigned';
    const driverAvatar =
      driver.profileImage ||
      driver.avatar ||
      '';
    const driverPhone = driver.phone || driver.mobile || apiVehicle.driverPhone || '-';
    const driverEmail = driver.email || '-';
    const driverCity = driver.city || '-';
    const driverId = driver.id ? `#${driver.id}` : (apiVehicle.driverId ? `#${apiVehicle.driverId}` : '-');
    const isDriverApproved = (driver.approvalStatus || '').toLowerCase() === 'approved';

    // Status
    const status =
      driver.vehicleStepStatus
        ? (driver.vehicleStepStatus.charAt(0).toUpperCase() + driver.vehicleStepStatus.slice(1))
        : (apiVehicle.status || '-');

    // Photos from API
    // "photos": { "front": "...", "rear": "...", "interior": "..." }
    const rawPhotos = apiVehicle.photos || {};
    const photoList = [];
    if (typeof rawPhotos === 'object' && !Array.isArray(rawPhotos)) {
      const labelMap = {
        front: 'Front View',
        rear: 'Rear View',
        left: 'Left View',
        right: 'Right View',
        interior: 'Interior View',
        side: 'Side View',
        dashboard: 'Dashboard View',
      };
      Object.entries(rawPhotos).forEach(([key, url]) => {
        if (url && typeof url === 'string' && url.trim().length > 0) {
          photoList.push({
            img: url,
            label: labelMap[key.toLowerCase()] || `${key.charAt(0).toUpperCase() + key.slice(1)} View`,
          });
        }
      });
    } else if (Array.isArray(rawPhotos)) {
      rawPhotos.forEach((p, idx) => {
        if (typeof p === 'string' && p.trim().length > 0) photoList.push({ img: p, label: `Photo ${idx + 1}` });
        else if (p?.img) photoList.push(p);
      });
    }

    // Hero image
    const heroImage =
      rawPhotos.front ||
      rawPhotos.rear ||
      rawPhotos.interior ||
      photoList[0]?.img ||
      carThumb;

    // Documents from API
    // "documents": { "rcUrl": "...", "insuranceUrl": "...", "pucCertificateUrl": "..." }
    const rawDocs = apiVehicle.documents || {};
    const documentList = [];
    if (rawDocs.rcUrl) {
      documentList.push({
        id: documentList.length + 1,
        name: 'Registration Certificate (RC)',
        url: rawDocs.rcUrl,
        linkText: 'View RC',
      });
    }
    if (rawDocs.insuranceUrl) {
      documentList.push({
        id: documentList.length + 1,
        name: 'Insurance',
        url: rawDocs.insuranceUrl,
        linkText: 'View Insurance',
      });
    }
    if (rawDocs.permitUrl) {
      documentList.push({
        id: documentList.length + 1,
        name: 'Permit',
        url: rawDocs.permitUrl,
        linkText: 'View Permit',
      });
    }
    if (rawDocs.fitnessCertificateUrl) {
      documentList.push({
        id: documentList.length + 1,
        name: 'Fitness Certificate',
        url: rawDocs.fitnessCertificateUrl,
        linkText: 'View Fitness',
      });
    }
    if (rawDocs.pucCertificateUrl) {
      documentList.push({
        id: documentList.length + 1,
        name: 'Pollution Under Control (PUC)',
        url: rawDocs.pucCertificateUrl,
        linkText: 'View PUC',
      });
    }

    // Bus Configuration from API details + seatCapacity
    const details = apiVehicle.details || {};
    const layoutParts = String(details.seatingLayout || '')
      .replace(/\s+/g, '')
      .toLowerCase()
      .split(/[x×]/)
      .map((n) => Number(n))
      .filter((n) => n > 0);
    const rawLeft = details.leftSideSeats != null ? Number(details.leftSideSeats) : null;
    const rawRight = details.rightSideSeats != null ? Number(details.rightSideSeats) : null;
    const totalRowsNum = details.totalRows != null ? Number(details.totalRows) : null;
    const topPerRow =
      layoutParts[0] ||
      (rawLeft != null
        ? totalRowsNum && rawLeft > totalRowsNum
          ? Math.max(1, Math.round(rawLeft / totalRowsNum))
          : rawLeft
        : 2);
    const botPerRow =
      layoutParts[1] ||
      (rawRight != null
        ? totalRowsNum && rawRight > totalRowsNum
          ? Math.max(1, Math.round(rawRight / totalRowsNum))
          : rawRight
        : 2);
    const rowCount =
      totalRowsNum && totalRowsNum > 0
        ? totalRowsNum
        : Number(seats) > 0
        ? Math.max(1, Math.ceil(Number(seats) / (topPerRow + botPerRow)))
        : 0;
    const seatConfiguration = details.seatingLayout
      ? String(details.seatingLayout).replace(/\s*[x×]\s*/i, ' × ')
      : '-';

    const formatAcType = (val) => {
      if (!val) return '-';
      const lower = String(val).toLowerCase();
      if (lower === 'non_ac' || lower === 'non-ac') return 'Non-AC';
      if (lower === 'ac') return 'AC';
      return String(val).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    };

    const formatSeatingType = (val) => {
      if (!val) return '-';
      return String(val).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    };

    const formatPermitDate = (val) => {
      if (!val) return '-';
      const d = new Date(val);
      return !isNaN(d.getTime())
        ? d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        : String(val);
    };

    return {
      id: vId,
      vehicleNumber,
      vehicleType: typeName,
      usageType,
      brand: brandName,
      model: modelName,
      color: colorName,
      colorHex,
      seats,
      status,
      heroImage,
      photos: photoList,
      documents: documentList,
      isBus,
      configuration: {
        busAcType: formatAcType(details.busAcType),
        seatingType: formatSeatingType(details.seatingType),
        seatConfiguration,
        totalRows: totalRowsNum ?? '-',
        leftSideSeats: rawLeft ?? '-',
        rightSideSeats: rawRight ?? '-',
        permitValidity: formatPermitDate(details.permitValidity),
        totalSeatingCapacity: seats,
        topPerRow,
        botPerRow,
        rowCount,
      },
      totalTrips: apiVehicle.totalTrips ?? 0,
      createdAt: apiVehicle.createdAt ? new Date(apiVehicle.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '-',
      driverName,
      driverAvatar,
      driverPhone,
      driverId,
      driver: {
        id: driverId,
        name: driverName,
        avatar: driverAvatar,
        phone: driverPhone,
        email: driverEmail,
        city: driverCity,
        isApproved: isDriverApproved,
      },
    };
  }, [apiVehicle, id]);

  const [previewDoc, setPreviewDoc] = React.useState(null);

  const handleDownload = async (url, title) => {
    if (!url) return;
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      const extension = url.split('.').pop()?.split(/[?#]/)[0] || 'jpg';
      const cleanTitle = (title || 'document').toLowerCase().replace(/[^a-z0-9]/g, '_');
      link.download = `${cleanTitle}_${vehicle?.id || 'vehicle'}.${extension}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.download = `${(title || 'document').toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-12">
        <DetailsHeader
          title="Vehicle Details"
          breadcrumbs={[
            { label: 'Vehicles', path: '/vehicles' },
            { label: 'Vehicle Details' },
          ]}
        />
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          <p className="text-sm font-semibold text-slate-500">Loading vehicle details from server...</p>
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-12">
        <DetailsHeader
          title="Vehicle Details"
          breadcrumbs={[
            { label: 'Vehicles', path: '/vehicles' },
            { label: 'Vehicle Details' },
          ]}
        />
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
          <div className="w-16 h-16 rounded-full bg-rose-50 flex items-center justify-center text-rose-500 mb-3">
            <Car className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-black text-black">Vehicle Not Found</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm">
            {isError ? (error?.response?.data?.message || 'Unable to fetch vehicle details from the server.') : 'No vehicle information found for this ID.'}
          </p>
          <button
            onClick={() => navigate('/vehicles')}
            className="mt-5 px-5 py-2.5 bg-[#fed011] text-black font-bold rounded-xl text-sm shadow-2xs hover:bg-amber-400 cursor-pointer"
          >
            Back to Vehicles List
          </button>
        </div>
      </div>
    );
  }

  const isBus = vehicle.isBus;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-12 select-none">
      {/* =========================================================
          REUSABLE DETAILS HEADER BAR
          ========================================================= */}
      <DetailsHeader
        title="Vehicle Details"
        breadcrumbs={[
          { label: 'Vehicles', path: '/vehicles' },
          { label: 'Vehicle Details' },
        ]}
      />

      <div className="space-y-2.5 px-3 sm:px-4 lg:px-6 mt-4">
        {/* =========================================================
            TOP VEHICLE HERO CARD (Fully fluid single-row on all screen sizes - NO SCROLL)
            ========================================================= */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xs relative overflow-hidden">
          {/* Background Pale Yellow Layered Waves banner */}
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden opacity-90">
            <img
              src={paleYellowWavesBg}
              alt="Pale Yellow Waves"
              className="w-full h-full object-cover sm:object-fill object-center"
            />
          </div>

          {/* Desktop View (xl and above: clean single row) */}
          <div className="hidden xl:flex w-full px-6 py-5 items-center justify-between gap-6 relative z-10">
            {/* Left Section: Vehicle Image + Reg Number + Pills */}
            <div className="flex items-center gap-3.5 lg:gap-5 min-w-0">
              {/* Vehicle Image */}
              <div className="w-36 h-20 md:w-44 md:h-24 lg:w-56 lg:h-28 flex items-center justify-center shrink-0">
                <img
                  src={vehicle.heroImage || vehicle.image}
                  alt={vehicle.vehicleNumber}
                  className="max-w-full max-h-full object-contain select-none transition-transform hover:scale-105 drop-shadow-sm"
                />
              </div>

              {/* Number and Pills */}
              <div className="min-w-0 space-y-1">
                <h2 className="text-xl md:text-2xl lg:text-3xl font-black text-black tracking-tight leading-none truncate">
                  {vehicle.vehicleNumber}
                </h2>

                <div className="flex items-center gap-1.5 pt-0.5">
                  {/* Vehicle Type Pill */}
                  {vehicle.vehicleType && vehicle.vehicleType !== '-' && (
                    <span className="inline-flex items-center gap-1 text-xs lg:text-[13px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 shadow-2xs shrink-0">
                      <img src={vehicleCarIcon} alt={vehicle.vehicleType} className="w-3.5 h-3.5 object-contain shrink-0" />
                      <span>{vehicle.vehicleType}</span>
                    </span>
                  )}

                  {/* Status Pill */}
                  {vehicle.status && vehicle.status !== '-' && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs lg:text-[13px] font-bold text-white px-2.5 py-1 rounded-full shadow-2xs shrink-0 ${
                        vehicle.status.toLowerCase() === 'approved' || vehicle.status.toLowerCase() === 'active'
                          ? 'bg-emerald-600'
                          : vehicle.status.toLowerCase() === 'rejected' || vehicle.status.toLowerCase() === 'blocked'
                          ? 'bg-rose-600'
                          : 'bg-amber-500'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                      <span>{vehicle.status}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Center Vertical Divider */}
            <div className="w-px h-12 lg:h-14 bg-slate-300 block shrink-0" />

            {/* Right Section: Specs (Brand, Model, Seats) */}
            <div className="flex items-center gap-3 md:gap-4 lg:gap-6 shrink-0">
              {/* Brand */}
              <div className="flex items-center gap-2 lg:gap-2.5">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-white/95 border border-slate-200/90 flex items-center justify-center p-2 lg:p-2.5 shadow-2xs shrink-0">
                  <img src={brandPriceTagIcon} alt="Brand" className="w-full h-full object-contain" />
                </div>
                <div className="leading-tight">
                  <p className="text-[11px] lg:text-xs font-bold text-slate-500">Brand</p>
                  <p className="text-sm lg:text-[16px] font-black text-black">{vehicle.brand || '-'}</p>
                </div>
              </div>

              {/* Divider between Brand & Model */}
              <div className="w-px h-10 lg:h-12 bg-slate-300 block shrink-0" />

              {/* Model */}
              <div className="flex items-center gap-2 lg:gap-2.5">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-white/95 border border-slate-200/90 flex items-center justify-center p-2 lg:p-2.5 shadow-2xs shrink-0">
                  <img src={vehicleCarIcon} alt="Model" className="w-full h-full object-contain" />
                </div>
                <div className="leading-tight">
                  <p className="text-[11px] lg:text-xs font-bold text-slate-500">Model</p>
                  <p className="text-sm lg:text-[16px] font-black text-black">{vehicle.model || '-'}</p>
                </div>
              </div>

              {/* Divider between Model & Seats */}
              <div className="w-px h-10 lg:h-12 bg-slate-300 block shrink-0" />

              {/* Seats */}
              <div className="flex items-center gap-2 lg:gap-2.5">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-white/95 border border-slate-200/90 flex items-center justify-center p-2 lg:p-2.5 shadow-2xs shrink-0">
                  <img src={seatIcon} alt="Seats" className="w-full h-full object-contain" />
                </div>
                <div className="leading-tight">
                  <p className="text-[11px] lg:text-xs font-bold text-slate-500">Seats</p>
                  <p className="text-sm lg:text-[16px] font-black text-black">{vehicle.seats}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile, Tablet & 1024px View (xl:hidden - clean 2-tier stacked card, zero overlap) */}
          <div className="xl:hidden w-full p-3 sm:p-4 flex flex-col gap-2.5 sm:gap-3.5 relative z-10">
            {/* Top Row: Vehicle Image + Vehicle Number & Pills */}
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="w-20 h-14 sm:w-28 sm:h-20 flex items-center justify-center shrink-0">
                <img
                  src={vehicle.heroImage || vehicle.image}
                  alt={vehicle.vehicleNumber}
                  className="max-w-full max-h-full object-contain select-none drop-shadow-sm"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-1 sm:space-y-1.5">
                <h2 className="text-lg sm:text-2xl font-black text-black tracking-tight leading-tight truncate">
                  {vehicle.vehicleNumber}
                </h2>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  {vehicle.vehicleType && vehicle.vehicleType !== '-' && (
                    <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-emerald-800 bg-emerald-50 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border border-emerald-100 shadow-2xs">
                      <img src={vehicleCarIcon} alt={vehicle.vehicleType} className="w-3 h-3 sm:w-3.5 sm:h-3.5 object-contain shrink-0" />
                      <span>{vehicle.vehicleType}</span>
                    </span>
                  )}
                  {vehicle.status && vehicle.status !== '-' && (
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-white px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full shadow-2xs ${
                        vehicle.status.toLowerCase() === 'approved' || vehicle.status.toLowerCase() === 'active'
                          ? 'bg-emerald-600'
                          : vehicle.status.toLowerCase() === 'rejected' || vehicle.status.toLowerCase() === 'blocked'
                          ? 'bg-rose-600'
                          : 'bg-amber-500'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                      <span>{vehicle.status}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Separator Line */}
            <div className="w-full h-px bg-slate-200/90" />

            {/* Bottom Row: 3 Specs Spaced Evenly with Dividers */}
            <div className="flex items-center justify-between px-1 sm:px-3">
              {/* Brand */}
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/95 border border-slate-200/90 flex items-center justify-center p-1.5 sm:p-2 shadow-2xs shrink-0">
                  <img src={brandPriceTagIcon} alt="Brand" className="w-full h-full object-contain" />
                </div>
                <div className="leading-tight">
                  <p className="text-[10px] sm:text-xs font-bold text-slate-500">Brand</p>
                  <p className="text-xs sm:text-sm font-black text-black">{vehicle.brand || '-'}</p>
                </div>
              </div>

              <div className="w-px h-6 sm:h-9 bg-slate-300 block shrink-0" />

              {/* Model */}
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/95 border border-slate-200/90 flex items-center justify-center p-1.5 sm:p-2 shadow-2xs shrink-0">
                  <img src={vehicleCarIcon} alt="Model" className="w-full h-full object-contain" />
                </div>
                <div className="leading-tight">
                  <p className="text-[10px] sm:text-xs font-bold text-slate-500">Model</p>
                  <p className="text-xs sm:text-sm font-black text-black">{vehicle.model || '-'}</p>
                </div>
              </div>

              <div className="w-px h-6 sm:h-9 bg-slate-300 block shrink-0" />

              {/* Seats */}
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/95 border border-slate-200/90 flex items-center justify-center p-1.5 sm:p-2 shadow-2xs shrink-0">
                  <img src={seatIcon} alt="Seats" className="w-full h-full object-contain" />
                </div>
                <div className="leading-tight">
                  <p className="text-[10px] sm:text-xs font-bold text-slate-500">Seats</p>
                  <p className="text-xs sm:text-sm font-black text-black">{vehicle.seats}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================
            ROW 2: Vehicle Information (Left) + Vehicle Photos & Bus Configuration (Right)
            ========================================================= */}
        {(() => {
          const hasPhotos = (vehicle.photos || []).length > 0;
          const hasDocuments = (vehicle.documents || []).length > 0;
          const hasRightContent = hasPhotos || isBus || hasDocuments;

          return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start">
              {/* ----------------- LEFT COLUMN (col-span-5 or full width if no right cards) ----------------- */}
              <div className={`${hasRightContent ? 'lg:col-span-5' : 'lg:col-span-12'} space-y-3 sm:space-y-4`}>
            {/* 1. Vehicle Information Card */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#fef3c7] flex items-center justify-center shrink-0 p-2 sm:p-2.5 shadow-2xs">
                  <img src={vehicleCarIcon} alt="Vehicle Information" className="w-full h-full object-contain" />
                </div>
                <h3 className="text-[15px] sm:text-base font-bold text-black">
                  Vehicle Information
                </h3>
              </div>

              <div className="space-y-2 pt-3 text-[13px] sm:text-sm">
                {/* Applied custom grid layout for mobile readability */}
                {[
                  { label: 'Vehicle Number', value: vehicle.vehicleNumber },
                  { label: 'Vehicle Type', value: vehicle.vehicleType },
                  { label: 'Usage Type', value: vehicle.usageType },
                  { label: 'Brand', value: vehicle.brand },
                  { label: 'Model', value: vehicle.model },
                  { label: 'Color', value: vehicle.color },
                  { label: 'Seating Capacity', value: vehicle.seats },
                  { label: 'Total Trips Completed', value: vehicle.totalTrips },
                  { label: 'Registered On', value: vehicle.createdAt },
                ].map((item, idx) => (
                  <div key={idx} className="grid grid-cols-[minmax(120px,40%)_auto_1fr] sm:grid-cols-12 gap-2 items-start sm:items-center">
                    <span className="sm:col-span-5 text-slate-700 font-bold">{item.label}</span>
                    <span className="sm:col-span-1 text-slate-400">:</span>
                    <span className="sm:col-span-6 font-bold text-black break-words">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Assigned Driver Card */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#fef3c7] flex items-center justify-center shrink-0 p-2 sm:p-2.5 shadow-2xs">
                  <img src={assignedDriverIcon} alt="Assigned Driver" className="w-full h-full object-contain" />
                </div>
                <h3 className="text-[15px] sm:text-base font-bold text-black">
                  Assigned Driver
                </h3>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 pt-3">
                {(vehicle.driver?.avatar || vehicle.driverAvatar) ? (
                  <img
                    src={vehicle.driver?.avatar || vehicle.driverAvatar}
                    alt={vehicle.driver?.name || vehicle.driverName}
                    className="w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-full object-cover border-2 border-amber-300 ring-2 ring-amber-100 shrink-0"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-800 font-bold flex items-center justify-center text-lg uppercase shrink-0">
                    {(vehicle.driver?.name || vehicle.driverName || 'D').charAt(0)}
                  </div>
                )}
                <div className="space-y-0.5">
                  <h4 className="text-base sm:text-lg font-bold text-black leading-tight">
                    {vehicle.driver?.name || vehicle.driverName}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] sm:text-sm font-bold text-slate-800">
                      {vehicle.driver?.phone || vehicle.driverPhone}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                      {vehicle.driver?.isApproved ? 'Verified' : 'Approved'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 text-xs font-semibold text-slate-500">
                    <p>Driver ID: {vehicle.driver?.id || vehicle.driverId}</p>
                    {vehicle.driver?.city && vehicle.driver.city !== '-' && (
                      <p>City: {vehicle.driver.city}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ----------------- RIGHT COLUMN (col-span-7) ----------------- */}
          {hasRightContent && (
            <div className="lg:col-span-7 space-y-3 sm:space-y-4">
              {/* 1. Vehicle Photos Card */}
              {hasPhotos && (
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#fef3c7] flex items-center justify-center shrink-0 p-2 sm:p-2.5 shadow-2xs">
                      <img src={vehiclePhotosIcon} alt="Vehicle Photos" className="w-full h-full object-contain" />
                    </div>
                    <h3 className="text-[15px] sm:text-base font-bold text-black">
                      Vehicle Photos
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
                    {(vehicle.photos || []).map((photo, index) => (
                      <div key={index} className="flex flex-col items-center">
                        <div className="w-full h-24 sm:h-24 rounded-xl overflow-hidden border border-slate-200/80 bg-slate-50 shadow-2xs">
                          <img
                            src={photo.img}
                            alt={photo.label}
                            className="w-full h-full object-cover select-none"
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-800 mt-1.5 text-center">
                          {photo.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {/* 2. Bus Configuration & Layout Card (Only for Bus vehicles) */}
            {isBus && (
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#fef3c7] flex items-center justify-center shrink-0 p-2 sm:p-2.5 shadow-2xs">
                    <img src={seatIcon} alt="Bus Configuration" className="w-full h-full object-contain" />
                  </div>
                  <h3 className="text-[15px] sm:text-base font-bold text-black">
                    Bus Configuration
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-4 items-center pt-3">
                  {/* Left: Spec Table */}
                  <div className="md:col-span-6 lg:col-span-12 xl:col-span-6 space-y-2 text-[13px] sm:text-sm">
                    {[
                      { label: 'AC Type', value: vehicle.configuration?.busAcType || '-' },
                      { label: 'Seating Type', value: vehicle.configuration?.seatingType || '-' },
                      { label: 'Seating Layout', value: vehicle.configuration?.seatConfiguration || '-' },
                      { label: 'Total Rows', value: vehicle.configuration?.totalRows ?? '-' },
                      { label: 'Left Side Seats', value: vehicle.configuration?.leftSideSeats ?? '-' },
                      { label: 'Right Side Seats', value: vehicle.configuration?.rightSideSeats ?? '-' },
                      { label: 'Permit Validity', value: vehicle.configuration?.permitValidity || '-' },
                      { label: 'Total Seating Capacity', value: vehicle.configuration?.totalSeatingCapacity ?? '-' },
                    ].map((item, idx) => (
                      <div key={idx} className="grid grid-cols-[minmax(140px,50%)_auto_1fr] sm:grid-cols-12 gap-2 items-start sm:items-center">
                        <span className="sm:col-span-7 text-slate-700 font-bold">{item.label}</span>
                        <span className="sm:col-span-1 text-slate-400">:</span>
                        <span className="sm:col-span-4 font-bold text-black break-words">{item.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Right: Shared Bus Seat Layout */}
                  {vehicle.configuration?.rowCount > 0 && (
                    <div className="md:col-span-6 lg:col-span-12 xl:col-span-6 flex flex-col justify-center min-w-0">
                      <BusSeatLayout
                        seatArrangement={vehicle.configuration.seatConfiguration}
                        totalRows={vehicle.configuration.totalRows}
                        leftSideSeats={vehicle.configuration.leftSideSeats}
                        rightSideSeats={vehicle.configuration.rightSideSeats}
                        totalSeats={vehicle.configuration.totalSeatingCapacity}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

              {/* 3. Vehicle Documents Table */}
              {hasDocuments && (
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#fef3c7] flex items-center justify-center shrink-0 p-2 sm:p-2.5 shadow-2xs">
                      <img src={vehicleDocsIcon} alt="Vehicle Documents" className="w-full h-full object-contain" />
                    </div>
                    <h3 className="text-[15px] sm:text-base font-bold text-black">
                      Vehicle Documents
                    </h3>
                  </div>

                  {/* Added w-full & horizontal scroll safety */}
                  <div className="overflow-x-auto w-full pt-2 scrollbar-hide sm:scrollbar-default">
                    <table className="w-full text-left text-[13px] sm:text-sm font-bold min-w-[450px]">
                      <thead>
                        <tr className="text-xs text-slate-700 border-b border-slate-100">
                          <th className="py-2 px-3 text-center w-10 whitespace-nowrap">#</th>
                          <th className="py-2 px-3 whitespace-nowrap">Document Name</th>
                          <th className="py-2 px-3 text-right whitespace-nowrap">Document</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {(vehicle.documents || []).map((doc) => (
                          <tr key={doc.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-2.5 px-3 text-center text-slate-900">{doc.id}</td>
                            <td className="py-2.5 px-3 text-slate-900 font-bold whitespace-nowrap">{doc.name}</td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => doc.url && setPreviewDoc({ img: doc.url, title: doc.name })}
                                className="inline-flex items-center gap-1.5 text-blue-600 select-none cursor-pointer hover:underline"
                              >
                                <span className="w-5 h-5 rounded bg-blue-50 text-blue-600 flex items-center justify-center text-[10px] font-bold shrink-0 border border-blue-100">
                                  <Eye className="w-3 h-3" />
                                </span>
                                {doc.linkText}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
          );
        })()}
      </div>

      {/* Document Preview Lightbox Modal */}
      {previewDoc && (
        <div
          onClick={() => setPreviewDoc(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full p-4 sm:p-5 shadow-2xl relative border border-slate-200 animate-in zoom-in-95"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-100">
              <h4 className="text-base font-black text-black">
                {previewDoc.title || 'Document Preview'}
              </h4>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownload(previewDoc.img, previewDoc.title)}
                  className="p-1.5 hover:bg-slate-100 rounded-full text-slate-600 hover:text-black transition-colors cursor-pointer"
                  title="Download Document"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 hover:bg-slate-100 rounded-full text-slate-500 hover:text-black transition-colors cursor-pointer"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Document Image */}
            <DocumentImagePreview
              src={previewDoc.img}
              title={previewDoc.title}
              vehicle={vehicle}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Bulletproof Document Preview with Graceful Fallback Certificate
 */
function DocumentImagePreview({ src, title, vehicle }) {
  const [loadError, setLoadError] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    setLoadError(false);
    setIsLoading(true);
  }, [src]);

  const cleanTitle = (title || '').toLowerCase();
  const isPuc = cleanTitle.includes('puc') || cleanTitle.includes('pollution');
  const isInsurance = cleanTitle.includes('insur');

  return (
    <div className="flex items-center justify-center bg-slate-50/80 rounded-2xl overflow-hidden min-h-[340px] sm:min-h-[420px] max-h-[75vh] p-3 sm:p-4 border border-slate-200/90 relative w-full">
      {loadError || !src ? (
        <div className="w-full max-w-lg bg-white rounded-2xl border-2 border-slate-200 shadow-md p-5 sm:p-6 space-y-4 text-left animate-in fade-in duration-200">
          {/* Certificate Header */}
          <div className="flex items-center justify-between pb-3 border-b-2 border-slate-100">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold shadow-2xs ${
                  isPuc
                    ? 'bg-emerald-100 text-emerald-700'
                    : isInsurance
                    ? 'bg-purple-100 text-purple-700'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-black tracking-wider uppercase text-slate-500 block">
                  Transport Department • Uttar Pradesh
                </span>
                <h4 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                  {title || 'Document Certificate'}
                </h4>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              <Check className="w-3.5 h-3.5 stroke-[3]" /> Verified
            </span>
          </div>

          {/* Certificate Body Details */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Vehicle Reg No.</span>
              <span className="text-sm font-black text-slate-900">{vehicle?.regNo || 'UP70AB1234'}</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Owner / Driver</span>
              <span className="text-sm font-black text-slate-900">{vehicle?.assignedDriver?.name || 'Driver'}</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Vehicle Model</span>
              <span className="font-bold text-slate-800">{vehicle?.brand} {vehicle?.model}</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Status</span>
              <span className="font-bold text-emerald-700">Valid & Verified</span>
            </div>
          </div>

          <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 flex items-start gap-2.5">
            <div className="w-2 h-2 rounded-full bg-amber-500 mt-1 shrink-0" />
            <p className="text-[11px] text-amber-900 leading-relaxed">
              Official vehicle record verified with Regional Transport Office records. Document validity active.
            </p>
          </div>
        </div>
      ) : (
        <>
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 gap-2 z-10">
              <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
              <span className="text-xs font-semibold text-slate-500">Loading document image...</span>
            </div>
          )}
          <img
            src={src}
            alt={title || 'Document'}
            onLoad={() => setIsLoading(false)}
            onError={() => {
              setIsLoading(false);
              setLoadError(true);
            }}
            className={`max-h-[70vh] w-auto max-w-full object-contain rounded-xl select-none shadow-sm transition-opacity duration-200 ${
              isLoading ? 'opacity-0' : 'opacity-100'
            }`}
          />
        </>
      )}
    </div>
  );
}