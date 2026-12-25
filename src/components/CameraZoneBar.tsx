import { CAMERA_ZONES } from '../config/officeLayout';
import { useOfficeStore } from '../store/useOfficeStore';

export function CameraZoneBar() {
  const activeCameraZone = useOfficeStore((s) => s.activeCameraZone);
  const setCameraZone = useOfficeStore((s) => s.setCameraZone);

  return (
    <nav
      aria-label="Chuyển góc nhìn văn phòng"
      className="pointer-events-auto cozy-glass fixed left-3.5 bottom-[148px] z-30 hidden md:flex flex-col gap-1 rounded-2xl border border-[#F0E1D3] p-1.5"
    >
      {CAMERA_ZONES.map((zone) => {
        const isActive = activeCameraZone === zone.id;
        return (
          <button
            key={zone.id}
            type="button"
            onClick={() => setCameraZone(zone.id)}
            title={`Chuyển camera tới ${zone.label}`}
            className={`cozy-btn flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-bold cursor-pointer transition-colors ${
              isActive
                ? 'bg-[#FFD6E0] text-[#5A3D33] shadow-2xs'
                : 'text-[#8E6E62] hover:bg-[#FFF3EB] hover:text-[#5A3D33]'
            }`}
          >
            <span className="text-xs leading-none" aria-hidden="true">
              {zone.emoji}
            </span>
            <span className="hidden xl:inline">{zone.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
