import { useState } from 'react';
import { ChevronDown, DoorOpen, Users } from 'lucide-react';

const ROOMS = [
  {
    name: 'Tiếp tân',
    detail: 'Tiếp đón & điều phối',
    staff: 'Lễ tân Bear',
    color: '#FFDDBA',
  },
  {
    name: 'Đội chuyên môn',
    detail: 'Quản lý, SEO, Nội dung & IT',
    staff: '4 nhân viên',
    color: '#C7F0DB',
  },
  {
    name: 'Họp & Lounge',
    detail: 'Briefing, nghỉ trưa & trao đổi',
    staff: 'Không gian chung',
    color: '#E5DCF7',
  },
] as const;

export function OfficeDirectory() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <aside className="fixed bottom-4 left-4 z-40 w-[min(280px,calc(100vw-32px))]">
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        className="cozy-glass cozy-btn flex w-full items-center justify-between rounded-2xl border border-[#F0DCCB] px-3.5 py-2.5 text-left text-[#5A3D33]"
        aria-expanded={isOpen}
      >
        <span className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFF0F4] text-[#C66E88]">
            <DoorOpen size={17} />
          </span>
          <span>
            <span className="block text-xs font-extrabold">Sơ đồ văn phòng</span>
            <span className="block text-[10px] font-semibold text-[#8E6E62]">
              3 khu chức năng · 5 nhân viên
            </span>
          </span>
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="cozy-glass mt-2 rounded-2xl border border-[#F0DCCB] p-2">
          {ROOMS.map((room) => (
            <div
              key={room.name}
              className="flex items-center gap-2.5 rounded-xl px-2 py-2"
            >
              <span
                className="h-9 w-9 shrink-0 rounded-xl border border-white/80"
                style={{ backgroundColor: room.color }}
              />
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-extrabold">{room.name}</span>
                <span className="block truncate text-[10px] text-[#8E6E62]">
                  {room.detail}
                </span>
              </span>
              <span className="flex items-center gap-1 text-[9px] font-bold text-[#8E6E62]">
                <Users size={11} />
                {room.staff}
              </span>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
