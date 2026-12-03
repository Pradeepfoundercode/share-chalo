import React, { useState } from 'react';
import { Eye, X } from 'lucide-react';

import vehiclePhotoIcon from '../../assets/drivers/vehicle-photo-tag.svg';
import vehicleYellowIcon from '../../assets/common/car-yellow.svg';
import busConfigIcon from '../../assets/drivers/bus-config.svg';

export default function VehicleBusDetailsTab({ driver }) {
  const isBus =
    driver.vehicleCategory?.toLowerCase() === 'bus' ||
    (driver.vehicleType || '').toLowerCase().includes('bus');

  // State for preview photo modal
  const [previewPhoto, setPreviewPhoto] = useState(null);

  const vehiclePhotoList = React.useMemo(() => {
    const raw = driver.photos;
    if (!raw) return [];
    if (Array.isArray(raw)) {
      return raw
        .filter((p) => p && (typeof p === 'string' ? p : p.url || p.img))
        .map((p, idx) => ({
          img: typeof p === 'string' ? p : p.url || p.img,
          label: (typeof p === 'object' && (p.label || p.name)) || `Photo ${idx + 1}`,
        }));
    }
    const labelMap = {
      front: 'Front View',
      rear: isBus ? 'Rear / Side View' : 'Rear View',
      left: isBus ? 'Side Profile' : 'Side View',
      side: 'Side View',
      interior: isBus ? 'Passenger Interior' : 'Dashboard',
      dashboard: 'Dashboard',
      right: isBus ? 'Driver Cockpit' : 'Interior Seats',
    };
    return Object.entries(raw)
      .filter(([_, url]) => url && typeof url === 'string' && url.trim().length > 0)
      .map(([key, url]) => ({
        img: url,
        label: labelMap[key.toLowerCase()] || `${key.charAt(0).toUpperCase() + key.slice(1)} View`,
      }));
  }, [driver.photos, isBus]);

  return (
    <div className="space-y-4">
      {/* =========================================================
          ROW 1: Vehicle Details (Col 7) + Bus/Car Configuration (Col 5)
          ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Vehicle Details (lg:col-span-7 for Bus, full width for Commercial/Private) */}
        <div
          className={`${
            isBus ? 'lg:col-span-7' : 'lg:col-span-12'
          } bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between`}
        >
          <div>
            {/* Header */}
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <div className="w-8 h-8 flex items-center justify-center shrink-0">
                <img src={vehicleYellowIcon} alt="Vehicle Details" className="w-full h-full object-contain" />
              </div>
              <h3 className="text-sm sm:text-base font-black text-black">
                {isBus ? 'Bus & Vehicle Details' : 'Vehicle Details'}
              </h3>
            </div>

            {/* Specs Table (No image, API data only) */}
            <div className="space-y-2 pt-3 text-xs sm:text-[13px]">
              <div className="grid grid-cols-12 gap-1.5">
                <span className="col-span-5 text-slate-700 font-bold">Vehicle Type</span>
                <span className="col-span-1 text-slate-400">:</span>
                <span className="col-span-6 text-black font-bold">{driver.vehicleType || '-'}</span>
              </div>

              <div className="grid grid-cols-12 gap-1.5">
                <span className="col-span-5 text-slate-700 font-bold">Registration No.</span>
                <span className="col-span-1 text-slate-400">:</span>
                <span className="col-span-6 text-black font-bold">{driver.regNo || driver.plate || '-'}</span>
              </div>

              <div className="grid grid-cols-12 gap-1.5">
                <span className="col-span-5 text-slate-700 font-bold">Brand</span>
                <span className="col-span-1 text-slate-400">:</span>
                <span className="col-span-6 text-black font-bold">{driver.brand || '-'}</span>
              </div>

              <div className="grid grid-cols-12 gap-1.5">
                <span className="col-span-5 text-slate-700 font-bold">Model</span>
                <span className="col-span-1 text-slate-400">:</span>
                <span className="col-span-6 text-black font-bold">{driver.model || '-'}</span>
              </div>

              {isBus && (
                <div className="grid grid-cols-12 gap-1.5">
                  <span className="col-span-5 text-slate-700 font-bold">Bus Type</span>
                  <span className="col-span-1 text-slate-400">:</span>
                  <span className="col-span-6 text-black font-bold">{driver.busType || '-'}</span>
                </div>
              )}

              <div className="grid grid-cols-12 gap-1.5">
                <span className="col-span-5 text-slate-700 font-bold">Capacity</span>
                <span className="col-span-1 text-slate-400">:</span>
                <span className="col-span-6 text-black font-bold">{driver.capacity ?? '-'}</span>
              </div>

              <div className="grid grid-cols-12 gap-1.5">
                <span className="col-span-5 text-slate-700 font-bold">Color</span>
                <span className="col-span-1 text-slate-400">:</span>
                <span className="col-span-6 text-black font-bold">{driver.color || '-'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Bus Configuration (Only for Bus; lg:col-span-5, non-clickable API data) */}
        {isBus && (
          <div className="lg:col-span-5 bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div>
              {/* Header */}
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <div className="w-8 h-8 flex items-center justify-center shrink-0">
                  <img src={busConfigIcon} alt="Configuration" className="w-full h-full object-contain" />
                </div>
                <h3 className="text-sm sm:text-base font-black text-black">
                  Bus Configuration
                </h3>
              </div>

              <div className="space-y-2 pt-3 text-xs sm:text-[13px]">
                {[
                  { label: 'Bus Type', value: driver.seatingType || '-' },
                  { label: 'AC Type', value: driver.acType || '-' },
                  { label: 'Seat Arrangement', value: driver.seatArrangement || '-' },
                  { label: 'Total Rows', value: driver.totalRows ?? '-' },
                  { label: 'Left Side Seats', value: driver.leftSideSeats ?? '-' },
                  { label: 'Right Side Seats', value: driver.rightSideSeats ?? '-' },
                  { label: 'Total Seats', value: driver.totalSeats ?? '-' },
                ].map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-1.5 items-center py-0.5">
                    <span className="col-span-6 text-slate-700 font-bold">{item.label}</span>
                    <span className="col-span-1 text-slate-400">:</span>
                    <span className="col-span-5 text-black font-bold">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================
          ROW 2: Bus / Vehicle Photos (Full-Width Card)
          ========================================================= */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
        {/* Header */}
        <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
          <div className="w-8 h-8 flex items-center justify-center shrink-0">
            <img src={vehiclePhotoIcon} alt="Vehicle Photos" className="w-full h-full object-contain" />
          </div>
          <h3 className="text-sm sm:text-base font-black text-black">
            {isBus ? 'Bus Photos' : 'Vehicle Photos'}
          </h3>
        </div>

        {/* Vehicle Photos Grid */}
        {vehiclePhotoList.length === 0 ? (
          <p className="py-6 text-center text-xs sm:text-sm font-semibold text-slate-400">
            No photos available.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 pt-1">
            {vehiclePhotoList.map((item, idx) => (
              <div
                key={idx}
                onClick={() => setPreviewPhoto(item)}
                className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 aspect-4/3 flex items-center justify-center cursor-pointer hover:border-amber-400 hover:shadow-xs transition-all shadow-2xs"
              >
                <img
                  src={item.img}
                  alt={item.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <Eye className="w-5 h-5" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox / Modal for Photo Viewing */}
      {previewPhoto && (
        <div
          onClick={() => setPreviewPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full p-4 sm:p-5 shadow-2xl relative border border-slate-200"
          >
            {/* Header with Close Button Only */}
            <div className="flex items-center justify-end pb-2">
              <button
                onClick={() => setPreviewPhoto(null)}
                className="p-1.5 hover:bg-slate-100 rounded-full text-slate-500 hover:text-black transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Large Image Preview Only */}
            <div className="flex items-center justify-center bg-slate-50/70 rounded-2xl overflow-hidden max-h-[75vh]">
              <img
                src={typeof previewPhoto === 'string' ? previewPhoto : previewPhoto.img}
                alt="Preview"
                className="max-h-[70vh] w-auto max-w-full object-contain rounded-xl select-none shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
