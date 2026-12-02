import React, { useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

const TIME_FILTERS = ['Today', 'This Week', 'This Month'];

const VARIANT_STYLES = {
  amber: {
    activePill: 'bg-amber-100/70 text-amber-900 border-amber-200 shadow-2xs',
    activeIcon: 'text-amber-900',
    headerIcon: 'text-amber-500',
    dayActive: 'bg-amber-100/90 text-amber-900 font-bold shadow-2xs',
    dayInRange: 'bg-amber-50 text-amber-900 rounded-none w-full',
    applyBtn: 'bg-amber-100/80 hover:bg-amber-200/80 text-amber-900',
  },
  emerald: {
    activePill: 'bg-emerald-700 text-white border-emerald-700 shadow-xs',
    activeIcon: 'text-white',
    headerIcon: 'text-emerald-700',
    dayActive: 'bg-emerald-700 text-white font-bold shadow-2xs',
    dayInRange: 'bg-emerald-50 text-emerald-800 rounded-none w-full',
    applyBtn: 'bg-emerald-700 hover:bg-emerald-800 text-white',
  },
};

/**
 * Reusable date-range filter pills (Today, This Week, This Month, Custom Range).
 */
export default function DateFilterPills({
  value = 'Today',
  customRange = { dateFrom: '', dateTo: '' },
  onChange,
  onCustomRangeChange,
  variant = 'amber',
}) {
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [calendarViewDate, setCalendarViewDate] = useState(new Date(2026, 10, 1));
  const [tempStart, setTempStart] = useState('');
  const [tempEnd, setTempEnd] = useState('');

  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.amber;
  const isCustomActive = value === 'Custom Range' || datePickerOpen;

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap relative">
      {TIME_FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          onClick={() => {
            onChange?.(filter);
            setDatePickerOpen(false);
          }}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            value === filter && !datePickerOpen
              ? styles.activePill
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          {filter}
        </button>
      ))}

      <div className="relative">
        <button
          type="button"
          onClick={() => {
            if (!datePickerOpen) {
              setTempStart(customRange.dateFrom || '');
              setTempEnd(customRange.dateTo || '');
              if (customRange.dateFrom) {
                const [y, m] = customRange.dateFrom.split('-').map(Number);
                if (y && m) setCalendarViewDate(new Date(y, m - 1, 1));
              }
            }
            setDatePickerOpen(!datePickerOpen);
          }}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            isCustomActive
              ? styles.activePill
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Calendar className={`w-3.5 h-3.5 ${isCustomActive ? styles.activeIcon : 'text-slate-600'}`} />
          <span>Custom Range</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${
              isCustomActive ? styles.activeIcon : 'text-slate-400'
            } ${datePickerOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {datePickerOpen && (
          <div className="absolute right-0 mt-1.5 w-68 sm:w-72 bg-white border border-slate-200 rounded-2xl shadow-xl p-3 z-50 space-y-2.5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-1.5">
                <Calendar className={`w-3.5 h-3.5 ${styles.headerIcon}`} />
                <span className="text-xs font-bold text-slate-900">Select Date Range</span>
              </div>
              {(tempStart || tempEnd || customRange.dateFrom || customRange.dateTo) && (
                <button
                  type="button"
                  onClick={() => {
                    setTempStart('');
                    setTempEnd('');
                    onCustomRangeChange?.({ dateFrom: '', dateTo: '' });
                  }}
                  className="text-[10px] font-semibold text-rose-500 hover:text-rose-700 hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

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
                        new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() - 1, 1)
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
                        new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() + 1, 1)
                      )
                    }
                    className="p-1 hover:bg-white rounded-md text-slate-600 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-0.5 text-center mb-1">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                  <span key={d} className="text-[9px] font-bold text-slate-400">
                    {d}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-0.5">
                {(() => {
                  const year = calendarViewDate.getFullYear();
                  const month = calendarViewDate.getMonth();
                  const firstDayIndex = new Date(year, month, 1).getDay();
                  const totalDays = new Date(year, month + 1, 0).getDate();
                  const days = [];

                  for (let i = 0; i < firstDayIndex; i++) {
                    days.push(<div key={`empty-${i}`} className="h-6 w-full" />);
                  }

                  for (let day = 1; day <= totalDays; day++) {
                    const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const isStart = tempStart === dateString;
                    const isEnd = tempEnd === dateString;
                    const inRange =
                      tempStart && tempEnd && dateString >= tempStart && dateString <= tempEnd;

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
                            ? styles.dayActive
                            : inRange
                            ? styles.dayInRange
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

            <div className="pt-0.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTempStart(customRange.dateFrom || '');
                  setTempEnd(customRange.dateTo || '');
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
                  onCustomRangeChange?.({ dateFrom: tempStart, dateTo: tempEnd });
                  onChange?.('Custom Range');
                  setDatePickerOpen(false);
                }}
                className={`flex-1 h-8 rounded-xl disabled:opacity-50 text-xs font-bold shadow-xs cursor-pointer transition-colors ${styles.applyBtn}`}
              >
                Apply Range
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
