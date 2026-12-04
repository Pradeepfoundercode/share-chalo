import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  Eye,
  Car,
  ChevronDown,
  Briefcase,
  Home,
  Activity,
  RotateCcw,
  Download,
  Filter,
  Loader2,
} from 'lucide-react';
import { getVehiclesApi } from '../../services/vehicle.services';
import carThumb from '../../assets/common/White Compact Hatchback Car Cutout.png';
import busThumb from '../../assets/common/commercial_bus.png';
import Pagination from '../../components/common/Pagination';
import StatsCards from '../../components/common/StatsCards';

// Assets for Stats Cards
import totalVehiclesIcon from '../../assets/common/vehicle-document.svg';
import activeVehiclesIcon from '../../assets/common/active-status-check.svg';
import blockedVehiclesIcon from '../../assets/common/blocked-cancelled.svg';
import inactiveVehiclesIcon from '../../assets/vehicles/inactive-vehicles.svg';

export default function Vehicles() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [usageTypeFilter, setUsageTypeFilter] = useState('Usage Type');
  const [statusFilter, setStatusFilter] = useState('All Status');

  const [usageTypeOpen, setUsageTypeOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(20);

  // Applied filter state
  const [appliedFilters, setAppliedFilters] = useState({
    search: '',
    usageType: 'Usage Type',
    status: 'All Status',
  });

  // Debounce search input (3s) so API triggers automatically without clicking Apply
  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (trimmed === appliedFilters.search.trim()) return;

    const timer = setTimeout(() => {
      setAppliedFilters((prev) => ({
        ...prev,
        search: trimmed,
      }));
      setCurrentPage(1);
    }, 3000);

    return () => clearTimeout(timer);
  }, [searchTerm, appliedFilters.search]);

  // Build server-side query params
  const queryParams = useMemo(() => {
    const categoryMap = {
      'Usage Type': '',
      'Rent a Driver': 'rent_a_driver',
      Commercial: 'commercial',
      Bus: 'bus',
    };
    const statusMap = {
      'All Status': 'all',
      Approved: 'approved',
      Pending: 'pending',
      Rejected: 'rejected',
      'Not Submitted': 'not_submitted',
    };
    const mappedStatus = statusMap[appliedFilters.status] ?? 'all';

    return {
      category: categoryMap[appliedFilters.usageType] ?? '',
      status: mappedStatus,
      approvalStatus: 'all',
      brandId: '',
      typeId: '',
      modelId: '',
      colorId: '',
      driverId: '',
      minSeats: '',
      maxSeats: '',
      city: '',
      dateFrom: '',
      dateTo: '',
      search: appliedFilters.search.trim(),
      page: currentPage,
      limit: entriesPerPage,
    };
  }, [appliedFilters, currentPage, entriesPerPage]);

  // Fetch Vehicles API
  const { data: vehiclesResponse, isLoading } = useQuery({
    queryKey: ['admin-vehicles', queryParams],
    queryFn: () => getVehiclesApi(queryParams),
  });

  // Extract raw vehicles array safely
  const rawVehicles = useMemo(() => {
    if (!vehiclesResponse) return [];
    if (Array.isArray(vehiclesResponse.data)) return vehiclesResponse.data;
    if (Array.isArray(vehiclesResponse.data?.vehicles)) return vehiclesResponse.data.vehicles;
    if (Array.isArray(vehiclesResponse.data?.rows)) return vehiclesResponse.data.rows;
    if (Array.isArray(vehiclesResponse.vehicles)) return vehiclesResponse.vehicles;
    return [];
  }, [vehiclesResponse]);

  // Map API vehicle items to consistent UI model
  const mappedVehicles = useMemo(() => {
    return rawVehicles.map((item, index) => {
      const id = item.vehicleId ?? item.id ?? item._id ?? index + 1;
      const vehicleId = item.vehicleId ?? item.id ?? (index + 1);
      const vehicleNumber =
        item.registrationNumber ||
        item.vehicleNumber ||
        item.number ||
        item.plateNumber ||
        `VH-${id}`;

      let vehicleType =
        item.vehicleType?.name ||
        item.vehicleTypeName ||
        item.vehicleType ||
        item.type ||
        '-';
      if (typeof vehicleType === 'string' && vehicleType !== '-') {
        const lower = vehicleType.toLowerCase();
        if (lower.includes('bus')) vehicleType = 'Bus';
        else if (lower.includes('car')) vehicleType = 'Car';
        else vehicleType = vehicleType.charAt(0).toUpperCase() + vehicleType.slice(1);
      }

      let usageType =
        item.vehicleCategoryLabel ||
        item.vehicleCategory ||
        item.category ||
        item.usageType ||
        item.usage ||
        '-';
      if (typeof usageType === 'string' && usageType !== '-') {
        const lower = usageType.toLowerCase();
        if (lower === 'rent_a_driver' || lower === 'rent a driver') usageType = 'Rent a Driver';
        else if (lower.includes('com')) usageType = 'Commercial';
        else if (lower === 'bus') usageType = 'Bus';
        else if (lower.includes('priv')) usageType = 'Private';
        else usageType = usageType.charAt(0).toUpperCase() + usageType.slice(1);
      }

      const driver = item.driver || item.driverDetails || item.assignedDriver;
      const driverName =
        (typeof driver === 'object' ? driver?.name || driver?.fullName : driver) ||
        item.driverName ||
        '-';
      const driverAvatar =
        (typeof driver === 'object'
          ? driver?.profileImage || driver?.avatar || driver?.profilePhoto || driver?.image
          : null) ||
        item.driverAvatar ||
        item.profileImage ||
        '';
      const isTopDriver = Boolean(
        item.isTopDriver || (typeof driver === 'object' && driver?.isTopDriver)
      );

      const seats =
        item.seats ??
        item.seatingCapacity ??
        item.seatCapacity ??
        item.totalSeats ??
        item.capacity ??
        '-';

      let status = item.status;
      if (status && typeof status === 'string') {
        const lower = status.toLowerCase();
        if (lower === 'active' || lower === 'approved') status = 'Active';
        else if (lower === 'blocked' || lower === 'rejected') status = 'Blocked';
        else if (lower === 'inactive') status = 'Inactive';
        else if (lower === 'pending') status = 'Pending';
        else status = status.charAt(0).toUpperCase() + status.slice(1);
      } else {
        status = '-';
      }

      const defaultImg = vehicleType === 'Bus' ? busThumb : carThumb;
      const image =
        item.image ||
        item.photo ||
        item.vehiclePhoto ||
        (Array.isArray(item.photos) && item.photos[0]?.img) ||
        (Array.isArray(item.photos) && typeof item.photos[0] === 'string' && item.photos[0]) ||
        defaultImg;

      return {
        ...item,
        id,
        vehicleId,
        vehicleNumber,
        vehicleType,
        usageType,
        driverName,
        driverAvatar,
        isTopDriver,
        seats,
        status,
        image,
      };
    });
  }, [rawVehicles]);

  const handleApplyFilters = () => {
    setAppliedFilters({
      search: searchTerm.trim(),
      usageType: usageTypeFilter,
      status: statusFilter,
    });
    setCurrentPage(1);
  };

  // Reset Filters
  const handleReset = () => {
    setSearchTerm('');
    setUsageTypeFilter('Usage Type');
    setStatusFilter('All Status');
    setAppliedFilters({
      search: '',
      usageType: 'Usage Type',
      status: 'All Status',
    });
    setCurrentPage(1);
  };

  // Server-side API handles filtering; preserve API response order
  const filteredVehicles = mappedVehicles;

  // Stats
  const stats = vehiclesResponse?.data?.stats || vehiclesResponse?.stats || vehiclesResponse?.data?.summary;
  const meta = vehiclesResponse?.meta || vehiclesResponse?.data?.meta;

  // Reusable StatsCards configuration
  const vehicleStatsItems = [
    {
      id: 1,
      label: 'Total Vehicles',
      value: stats?.totalVehicles ?? meta?.total ?? rawVehicles.length,
      image: totalVehiclesIcon,
      cardColor: 'bg-[#fffbeb] border-amber-200/80',
      iconBg: 'bg-amber-200/80',
      iconBoxSize: 'w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl',
      iconSize: 'w-6 h-6 sm:w-8 sm:h-8',
      labelClassName: 'text-xs font-bold text-black',
      valueClassName: 'text-xl sm:text-2xl font-black text-black',
    },
    {
      id: 2,
      label: 'Active Vehicles',
      value:
        stats?.activeVehicles ??
        stats?.active ??
        rawVehicles.filter((v) => (v.status || '').toLowerCase() === 'active').length,
      image: activeVehiclesIcon,
      cardColor: 'bg-[#f0fdf4] border-emerald-200/80',
      iconBg: 'bg-emerald-100',
      iconBoxSize: 'w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl',
      iconSize: 'w-6 h-6 sm:w-8 sm:h-8',
      labelClassName: 'text-xs font-bold text-black',
      valueClassName: 'text-xl sm:text-2xl font-black text-black',
    },
    {
      id: 3,
      label: 'Blocked Vehicles',
      value:
        stats?.blockedVehicles ??
        stats?.blocked ??
        rawVehicles.filter((v) => (v.status || '').toLowerCase() === 'blocked').length,
      image: blockedVehiclesIcon,
      cardColor: 'bg-[#fef2f2] border-rose-200/80',
      iconBg: 'bg-rose-100',
      iconBoxSize: 'w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl',
      iconSize: 'w-5 h-5 sm:w-7 sm:h-7',
      labelClassName: 'text-xs font-bold text-black',
      valueClassName: 'text-xl sm:text-2xl font-black text-black',
    },
    {
      id: 4,
      label: 'Inactive Vehicles',
      value:
        stats?.inactiveVehicles ??
        stats?.inactive ??
        rawVehicles.filter(
          (v) =>
            (v.status || '').toLowerCase() === 'inactive' ||
            (v.status || '').toLowerCase() === 'pending'
        ).length,
      image: inactiveVehiclesIcon,
      cardColor: 'bg-[#faf5ff] border-purple-200/80',
      iconBg: 'bg-purple-100',
      iconBoxSize: 'w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl',
      iconSize: 'w-6 h-6 sm:w-8 sm:h-8',
      labelClassName: 'text-xs font-bold text-black',
      valueClassName: 'text-xl sm:text-2xl font-black text-black',
    },
  ];

  return (
    <div className="space-y-4 select-none pb-8">
      {/* =========================================================
          STATS CARDS (Reusable StatsCards - 4 Columns)
          ========================================================= */}
      <StatsCards
        items={vehicleStatsItems}
        columns="grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
        cardHeight="p-3.5 sm:p-3.5"
      />

      {/* =========================================================
          FILTER BAR (Search input + 3 Dropdown Filters + Reset)
          ========================================================= */}
      <div className="bg-white p-3 sm:p-3.5 rounded-2xl border border-gray-100 shadow-2xs flex flex-col xl:flex-row items-stretch xl:items-end justify-between gap-3 sm:gap-2.5">
        {/* Left: Search input */}
        <div className="relative w-full xl:max-w-sm 2xl:max-w-md">
          <Search className="w-4.5 h-4.5 sm:w-5 sm:h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by vehicle number or driver name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleApplyFilters()}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all placeholder:text-slate-400 font-medium"
          />
        </div>

        {/* Right: Dropdowns Group & Reset */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5 sm:gap-2 w-full lg:w-auto">
          {/* Status Filter */}
          <div className="relative w-full sm:w-38">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Status
            </label>
            <button
              type="button"
              onClick={() => {
                setStatusOpen(!statusOpen);
                setUsageTypeOpen(false);
              }}
              className="w-full flex items-center justify-between px-3.5 py-2 text-sm font-semibold rounded-xl border border-gray-200 bg-white text-slate-800 hover:bg-slate-50 cursor-pointer shadow-2xs transition-colors"
            >
              <span className="truncate">{statusFilter}</span>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  statusOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {statusOpen && (
              <div className="absolute left-0 right-0 sm:right-auto mt-1.5 sm:w-44 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 z-40 space-y-0.5 animate-in fade-in zoom-in-95">
                {['All Status', 'Approved', 'Pending', 'Rejected', 'Not Submitted'].map((st) => {
                  const isSelected = statusFilter === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setStatusFilter(st);
                        setStatusOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#fed011] text-black shadow-2xs'
                          : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Usage Type Filter */}
          <div className="relative w-full sm:w-42">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Usage Type
            </label>
            <button
              type="button"
              onClick={() => {
                setUsageTypeOpen(!usageTypeOpen);
                setStatusOpen(false);
              }}
              className="w-full flex items-center justify-between px-3.5 py-2 text-sm font-semibold rounded-xl border border-gray-200 bg-white text-slate-800 hover:bg-slate-50 cursor-pointer shadow-2xs transition-colors"
            >
              <span className="truncate">{usageTypeFilter}</span>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  usageTypeOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {usageTypeOpen && (
              <div className="absolute left-0 right-0 sm:right-auto mt-1.5 sm:w-44 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 z-40 space-y-0.5 animate-in fade-in zoom-in-95">
                {['Usage Type', 'Rent a Driver', 'Commercial', 'Bus'].map((usage) => {
                  const isSelected = usageTypeFilter === usage;
                  return (
                    <button
                      key={usage}
                      type="button"
                      onClick={() => {
                        setUsageTypeFilter(usage);
                        setUsageTypeOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#fed011] text-black shadow-2xs'
                          : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'
                      }`}
                    >
                      {usage}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reset Action Button */}
          {(searchTerm || usageTypeFilter !== 'Usage Type' || statusFilter !== 'All Status') && (
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
              title="Reset all filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}

          {/* Apply Button */}
          <button
            type="button"
            onClick={handleApplyFilters}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-5 py-2 text-sm font-bold text-black bg-[#fed011] hover:bg-amber-400 rounded-xl shadow-xs transition-all cursor-pointer"
          >
            <Filter className="w-4 h-4 fill-black" />
            <span>Apply</span>
          </button>
        </div>
      </div>

      {/* =========================================================
          TABLE CONTAINER (Ratings & Reviews Style)
          ========================================================= */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-left text-xs sm:text-sm min-w-[900px]">
            <thead>
              <tr className="bg-[#feea98]/60 text-slate-900 font-black border-b border-amber-200/60 text-sm sm:text-base">
                <th className="py-2.5 px-3.5 text-center w-12 whitespace-nowrap">#</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Vehicle Number</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Usage Type</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Driver Name</th>
                <th className="py-2.5 px-3.5 text-center whitespace-nowrap">Seats</th>
                <th className="py-2.5 px-3.5 text-center whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-semibold text-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-slate-500 font-semibold text-sm">
                      <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
                      Loading vehicles...
                    </div>
                  </td>
                </tr>
              ) : filteredVehicles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-bold text-sm sm:text-base">
                    No vehicles found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredVehicles.map((vehicle, index) => {
                  return (
                    <tr
                      key={vehicle.id}
                      onClick={() => navigate(`/vehicles/${vehicle.id}`, { state: { vehicle } })}
                      className="hover:bg-amber-50/20 transition-colors cursor-pointer"
                    >
                      {/* 1. Vehicle ID (Number only, no '#' symbol) */}
                      <td className="py-2 px-3.5 text-center font-bold text-slate-500 text-sm sm:text-base">
                        {vehicle.vehicleId ?? vehicle.id}
                      </td>

                      {/* 2. Vehicle Number Pill */}
                      <td className="py-2 px-3.5">
                        <span className="inline-block px-3 py-1 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-bold tracking-wide text-xs sm:text-sm shadow-2xs">
                          {vehicle.vehicleNumber}
                        </span>
                      </td>

                      {/* 3. Usage Type (Vehicle Category) Badge */}
                      <td className="py-2 px-3.5">
                        {vehicle.usageType === 'Commercial' ? (
                          <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 whitespace-nowrap">
                            Commercial
                          </span>
                        ) : vehicle.usageType === 'Rent a Driver' ? (
                          <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold text-sky-700 bg-sky-50 border border-sky-100 whitespace-nowrap">
                            Rent a Driver
                          </span>
                        ) : vehicle.usageType === 'Bus' ? (
                          <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold text-purple-700 bg-purple-50 border border-purple-100 whitespace-nowrap">
                            Bus
                          </span>
                        ) : vehicle.usageType && vehicle.usageType !== '-' ? (
                          <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold text-slate-700 bg-slate-100/80 border border-slate-200/80 whitespace-nowrap">
                            {vehicle.usageType}
                          </span>
                        ) : (
                          <span className="text-slate-500 font-bold text-sm">-</span>
                        )}
                      </td>

                      {/* 6. Driver Avatar & Name */}
                      <td className="py-2 px-3.5">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={vehicle.driverAvatar || ''}
                            alt={vehicle.driverName || 'Driver'}
                            className="w-11 h-11 rounded-full object-cover border border-amber-300 ring-1 ring-amber-100/60 shrink-0 bg-slate-50"
                          />
                          <span className="font-bold text-slate-900 text-sm sm:text-base">
                            {vehicle.driverName}
                            {vehicle.isTopDriver && (
                              <span className="text-amber-500 ml-1 font-bold text-base">★</span>
                            )}
                          </span>
                        </div>
                      </td>

                      {/* 7. Seats */}
                      <td className="py-2 px-3.5 text-center font-bold text-slate-900 text-sm sm:text-base">
                        {vehicle.seats}
                      </td>

                      {/* 8. Action Button */}
                      <td className="py-2 px-3.5 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/vehicles/${vehicle.id}`, { state: { vehicle } });
                          }}
                          className="p-1.5 rounded-full hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer inline-flex items-center justify-center"
                          title="View Vehicle"
                        >
                          <Eye className="w-4.5 h-4.5 text-slate-800" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* =========================================================
            PAGINATION FOOTER (Reusable Component)
            ========================================================= */}
        <Pagination
          currentPage={currentPage}
          totalItems={meta?.total ?? filteredVehicles.length}
          itemsPerPage={entriesPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={(size) => {
            setEntriesPerPage(size);
            setCurrentPage(1);
          }}
          pageSizeOptions={[5, 10, 20, 50]}
          itemLabel="vehicles"
        />
      </div>
    </div>
  );
}

