import React from 'react';
import steeringWheelIcon from '../../assets/drivers/Bold Black Steering Wheel Icon.png';

/**
 * Shared horizontal bus seat layout diagram (steering wheel + seat grid).
 */
export default function BusSeatLayout({
  seatArrangement = '2x2',
  totalRows,
  leftSideSeats,
  rightSideSeats,
  totalSeats,
  className = '',
}) {
  const layoutParts = String(seatArrangement || '2x2')
    .replace(/\s+/g, '')
    .toLowerCase()
    .split(/[x×]/)
    .map((n) => Number(n))
    .filter((n) => n > 0);

  const topPerRow = layoutParts[0] || 2;
  const botPerRow = layoutParts[1] || 2;
  const rowCount =
    Number(totalRows) > 0
      ? Number(totalRows)
      : Math.max(1, Math.ceil((Number(totalSeats) || 40) / (topPerRow + botPerRow)));
  const leftTotal = Number(leftSideSeats) > 0 ? Number(leftSideSeats) : rowCount * topPerRow;
  const rightTotal = Number(rightSideSeats) > 0 ? Number(rightSideSeats) : rowCount * botPerRow;

  return (
    <div
      className={`bg-[#fafbfc] border border-slate-200/80 rounded-2xl p-2.5 sm:p-3 flex items-center gap-3 ${className}`}
    >
      <div className="shrink-0 flex items-center justify-center pr-2 border-r border-slate-200">
        <img
          src={steeringWheelIcon}
          alt="Steering Wheel"
          className="w-7 h-7 object-contain opacity-90"
        />
      </div>

      <div className="flex-1 flex flex-col gap-1 overflow-x-auto no-scrollbar py-0.5">
        {Array.from({ length: botPerRow }).map((_, subRowIdx) => (
          <div key={`bot-${subRowIdx}`} className="flex gap-1.5">
            {Array.from({ length: rowCount }).map((__, colIdx) => {
              const seatIndex = colIdx * botPerRow + subRowIdx;
              return seatIndex < rightTotal ? (
                <div
                  key={`b-${subRowIdx}-${colIdx}`}
                  className="w-3.5 h-3.5 rounded-[3px] bg-slate-300 border border-slate-400/60 shrink-0"
                />
              ) : (
                <div key={`b-empty-${subRowIdx}-${colIdx}`} className="w-3.5 h-3.5 shrink-0" />
              );
            })}
          </div>
        ))}
        <div className="h-1.5" />
        {Array.from({ length: topPerRow }).map((_, subRowIdx) => (
          <div key={`top-${subRowIdx}`} className="flex gap-1.5">
            {Array.from({ length: rowCount }).map((__, colIdx) => {
              const seatIndex = colIdx * topPerRow + subRowIdx;
              return seatIndex < leftTotal ? (
                <div
                  key={`t-${subRowIdx}-${colIdx}`}
                  className="w-3.5 h-3.5 rounded-[3px] bg-slate-300 border border-slate-400/60 shrink-0"
                />
              ) : (
                <div key={`t-empty-${subRowIdx}-${colIdx}`} className="w-3.5 h-3.5 shrink-0" />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
