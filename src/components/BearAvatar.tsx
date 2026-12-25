import { AGENT_PROFILES, type AgentId } from '../config/agents';

interface BearAvatarProps {
  agentId: AgentId;
  size?: number;
  className?: string;
}

export function BearAvatar({ agentId, size = 36, className = '' }: BearAvatarProps) {
  const profile = AGENT_PROFILES[agentId];

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-2xl border-2 border-white shadow-xs overflow-hidden ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: profile.shirtColor,
      }}
      title={`${profile.name} — ${profile.role}`}
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        aria-hidden="true"
      >
        {/* Ears */}
        <circle cx="17" cy="21" r="8.5" fill={profile.furColor} />
        <circle cx="17" cy="21" r="4.8" fill={profile.innerEarColor} />
        <circle cx="47" cy="21" r="8.5" fill={profile.furColor} />
        <circle cx="47" cy="21" r="4.8" fill={profile.innerEarColor} />

        {/* Subtle shoulders / shirt collar */}
        <ellipse cx="32" cy="60" rx="18" ry="12" fill={profile.accentColor} opacity="0.55" />

        {/* Head */}
        <ellipse cx="32" cy="36" rx="20" ry="17.5" fill={profile.furColor} />

        {/* Snout */}
        <ellipse cx="32" cy="40.5" rx="9" ry="6.8" fill={profile.snoutColor} />

        {/* Blush cheeks */}
        <ellipse cx="19" cy="40.5" rx="4.2" ry="2.6" fill={profile.blushColor} opacity="0.82" />
        <ellipse cx="45" cy="40.5" rx="4.2" ry="2.6" fill={profile.blushColor} opacity="0.82" />

        {/* Eyes + catchlights */}
        <circle cx="24" cy="33.5" r="2.8" fill="#2A1D18" />
        <circle cx="25" cy="32.4" r="1.05" fill="#FFFFFF" />
        <circle cx="40" cy="33.5" r="2.8" fill="#2A1D18" />
        <circle cx="41" cy="32.4" r="1.05" fill="#FFFFFF" />

        {/* Nose + cute smile */}
        <ellipse cx="32" cy="38.2" rx="2.6" ry="1.9" fill="#3E2723" />
        <path
          d="M28.8 41.2C29.7 42.6 31.1 42.6 32 41.2C32.9 42.6 34.3 42.6 35.2 41.2"
          stroke="#4E342E"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Role Accessories */}
        {agentId === 'boss' && (
          <g transform="translate(21, 9) rotate(-8)">
            <path
              d="M2 12L4 3L10 8L15 1L20 8L26 3L28 12Z"
              fill="#F6C65B"
              stroke="#E1A832"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <circle cx="4" cy="3" r="1.7" fill="#FFF2A8" />
            <circle cx="15" cy="1" r="2" fill="#FFF2A8" />
            <circle cx="26" cy="3" r="1.7" fill="#FFF2A8" />
          </g>
        )}

        {agentId === 'seo' && (
          <g>
            <circle cx="23.5" cy="33.5" r="5.8" stroke="#D9A74A" strokeWidth="1.8" fill="#FFFFFF" fillOpacity="0.18" />
            <circle cx="40.5" cy="33.5" r="5.8" stroke="#D9A74A" strokeWidth="1.8" fill="#FFFFFF" fillOpacity="0.18" />
            <path d="M29.3 33.5H34.7" stroke="#D9A74A" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        {agentId === 'content' && (
          <g transform="translate(15, 11) rotate(12)">
            <ellipse cx="14" cy="11" rx="14" ry="6.2" fill="#F4A6BE" />
            <ellipse cx="14" cy="9.5" rx="11" ry="4" fill="#F9BFD0" opacity="0.7" />
            <circle cx="14" cy="4.2" r="2.1" fill="#F4A6BE" />
          </g>
        )}

        {agentId === 'it' && (
          <g>
            <path
              d="M12 33C12 20.5 20.8 14 32 14C43.2 14 52 20.5 52 33"
              stroke="#A992D8"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <rect x="8.5" y="29" width="6.5" height="11" rx="3.2" fill="#FFFFFF" stroke="#A992D8" strokeWidth="1.6" />
            <rect x="49" y="29" width="6.5" height="11" rx="3.2" fill="#FFFFFF" stroke="#A992D8" strokeWidth="1.6" />
          </g>
        )}
      </svg>
    </span>
  );
}
