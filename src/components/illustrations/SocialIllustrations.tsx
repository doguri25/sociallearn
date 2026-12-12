import type { IllustrationId } from '../../types/game';

interface SocialIllustrationProps {
  id: IllustrationId;
  className?: string;
}

export function SocialIllustration({
  id,
  className = 'w-16 h-16 sm:w-20 sm:h-20',
}: SocialIllustrationProps) {
  return (
    <svg
      viewBox="0 0 96 96"
      className={`${className} shrink-0 drop-shadow-[0_4px_8px_rgba(15,23,42,0.14)]`}
      role="img"
      aria-label={id}
    >
      {/* 공통 밝은 파스텔 배지 배경 + 굵은 외곽선 */}
      <rect x="4" y="4" width="88" height="88" rx="22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />

      {id === 'gama' && (
        <g stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <line x1="10" y1="62" x2="86" y2="62" stroke="#92400E" strokeWidth="5" />
          <rect x="28" y="34" width="40" height="34" rx="4" fill="#FDE68A" />
          <path d="M22 36 L48 20 L74 36 Z" fill="#0284C7" />
          <rect x="38" y="42" width="20" height="16" rx="2" fill="#FFFFFF" />
          <line x1="48" y1="42" x2="48" y2="58" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="48" cy="25" r="3" fill="#FBBF24" />
        </g>
      )}

      {id === 'narutbae' && (
        <g stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 70 Q28 64 48 70 T86 70" fill="none" stroke="#38BDF8" strokeWidth="4" />
          <path d="M16 56 L80 56 L70 68 L26 68 Z" fill="#D97706" />
          <line x1="34" y1="56" x2="34" y2="68" />
          <line x1="62" y1="56" x2="62" y2="68" />
          <line x1="56" y1="30" x2="36" y2="74" stroke="#78350F" strokeWidth="4" />
          <ellipse cx="34" cy="74" rx="7" ry="3.5" fill="#B45309" />
          <circle cx="48" cy="40" r="7" fill="#FFE4C4" />
          <path d="M40 56 C40 46 56 46 56 56 Z" fill="#38BDF8" />
        </g>
      )}

      {id === 'dalguji' && (
        <g stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="34" y="36" width="44" height="22" rx="3" fill="#D97706" />
          <path d="M38 36 L38 26 M52 36 L52 26 M66 36 L66 26 M78 36 L78 26" stroke="#92400E" strokeWidth="3" />
          <line x1="34" y1="27" x2="78" y2="27" stroke="#92400E" strokeWidth="3" />
          <line x1="16" y1="50" x2="34" y2="50" stroke="#78350F" strokeWidth="4" />
          <circle cx="22" cy="46" r="10" fill="#B45309" />
          <path d="M16 38 Q12 32 16 30 M28 38 Q32 32 28 30" fill="none" stroke="#FEF3C7" strokeWidth="3" />
          <circle cx="56" cy="64" r="13" fill="#FDE68A" />
          <circle cx="56" cy="64" r="4" fill="#78350F" />
          <line x1="43" y1="64" x2="69" y2="64" />
          <line x1="56" y1="51" x2="56" y2="77" />
        </g>
      )}

      {id === 'dotdanbae' && (
        <g stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 72 Q28 66 48 72 T86 72" fill="none" stroke="#0EA5E9" strokeWidth="4" />
          <path d="M18 58 L78 58 L68 70 L28 70 Z" fill="#B45309" />
          <line x1="46" y1="16" x2="46" y2="58" stroke="#78350F" strokeWidth="3.5" />
          <path d="M46 18 Q74 34 46 52 Z" fill="#FEF3C7" />
          <path d="M46 22 Q26 36 46 50 Z" fill="#FDE68A" />
          <path d="M46 16 L60 20 L46 24 Z" fill="#F43F5E" />
        </g>
      )}

      {id === 'steam' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="28" cy="22" r="7" fill="#E2E8F0" stroke="#94A3B8" />
          <circle cx="40" cy="17" r="9" fill="#F1F5F9" stroke="#94A3B8" />
          <rect x="22" y="28" width="10" height="14" fill="#334155" />
          <rect x="18" y="40" width="44" height="22" rx="4" fill="#EF4444" />
          <rect x="52" y="28" width="24" height="34" rx="3" fill="#1E293B" />
          <rect x="57" y="34" width="14" height="12" rx="2" fill="#BAE6FD" />
          <circle cx="26" cy="68" r="8" fill="#475569" />
          <circle cx="46" cy="68" r="9" fill="#475569" />
          <circle cx="67" cy="68" r="9" fill="#475569" />
          <line x1="12" y1="77" x2="84" y2="77" stroke="#64748B" strokeWidth="3" />
        </g>
      )}

      {id === 'car' && (
        <g stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 48 L32 30 L64 30 L74 48 Z" fill="#38BDF8" />
          <path d="M35 34 L46 34 L46 47 L28 47 Z" fill="#E0F2FE" />
          <path d="M50 34 L61 34 L68 47 L50 47 Z" fill="#E0F2FE" />
          <rect x="14" y="47" width="68" height="20" rx="8" fill="#0284C7" />
          <circle cx="22" cy="56" r="4" fill="#FEF08A" />
          <circle cx="74" cy="56" r="4" fill="#FB7185" />
          <circle cx="30" cy="68" r="9" fill="#334155" />
          <circle cx="30" cy="68" r="4" fill="#CBD5E1" />
          <circle cx="66" cy="68" r="9" fill="#334155" />
          <circle cx="66" cy="68" r="4" fill="#CBD5E1" />
        </g>
      )}

      {id === 'ktx' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="10" y1="70" x2="86" y2="70" stroke="#64748B" strokeWidth="4" />
          <path d="M14 62 Q16 38 42 36 L84 36 L84 62 Z" fill="#FFFFFF" />
          <path d="M16 54 L84 54 L84 62 L14 62 Z" fill="#0284C7" />
          <path d="M24 44 Q32 38 44 40 L44 48 L22 48 Z" fill="#1E293B" />
          <rect x="50" y="40" width="12" height="8" rx="2" fill="#BAE6FD" />
          <rect x="66" y="40" width="12" height="8" rx="2" fill="#BAE6FD" />
          <line x1="12" y1="28" x2="36" y2="28" stroke="#38BDF8" strokeWidth="3" />
          <line x1="18" y1="22" x2="30" y2="22" stroke="#38BDF8" strokeWidth="3" />
        </g>
      )}

      {id === 'plane' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 50 L44 42 L76 28 C82 26 86 30 82 36 L52 54 L36 74 L30 72 L38 56 L22 58 L14 66 L10 62 L18 52 Z" fill="#FFFFFF" />
          <path d="M36 44 L22 24 L32 22 L52 40 Z" fill="#38BDF8" />
          <path d="M44 54 L54 74 L44 76 L34 58 Z" fill="#0284C7" />
          <ellipse cx="70" cy="36" rx="5" ry="2.5" transform="rotate(-24 70 36)" fill="#1E293B" />
        </g>
      )}

      {id === 'bike' && (
        <g stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="26" cy="64" r="14" fill="none" stroke="#059669" strokeWidth="4" />
          <circle cx="70" cy="64" r="14" fill="none" stroke="#059669" strokeWidth="4" />
          <path d="M26 64 L44 44 L64 44 L48 64 Z" fill="none" stroke="#10B981" strokeWidth="4" />
          <line x1="64" y1="36" x2="70" y2="64" stroke="#10B981" strokeWidth="4" />
          <line x1="58" y1="36" x2="70" y2="36" stroke="#0F172A" strokeWidth="4" />
          <line x1="38" y1="38" x2="48" y2="38" stroke="#0F172A" strokeWidth="4" />
          <rect x="66" y="42" width="12" height="10" rx="2" fill="#FDE68A" />
        </g>
      )}

      {id === 'uam' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="16" y1="30" x2="40" y2="30" stroke="#0EA5E9" strokeWidth="4" />
          <line x1="56" y1="30" x2="80" y2="30" stroke="#0EA5E9" strokeWidth="4" />
          <line x1="28" y1="30" x2="28" y2="46" stroke="#64748B" strokeWidth="3" />
          <line x1="68" y1="30" x2="68" y2="46" stroke="#64748B" strokeWidth="3" />
          <rect x="22" y="44" width="52" height="22" rx="11" fill="#34D399" />
          <rect x="32" y="48" width="32" height="10" rx="5" fill="#E0F2FE" />
          <path d="M18 68 L78 68" stroke="#94A3B8" strokeWidth="3" strokeDasharray="5 5" />
        </g>
      )}

      {id === 'maglev' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="10" y="66" width="76" height="8" rx="4" fill="#38BDF8" />
          <path d="M14 54 Q22 32 52 32 L84 32 L84 54 Z" fill="#E0F2FE" />
          <path d="M20 46 Q30 36 46 38 L46 46 Z" fill="#0F172A" />
          <rect x="52" y="38" width="24" height="8" rx="3" fill="#0284C7" />
          <path d="M24 60 L34 60 M44 60 L54 60 M64 60 L74 60" stroke="#F59E0B" strokeWidth="3" />
        </g>
      )}

      {id === 'spaceship' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M36 68 L48 84 L60 68 Z" fill="#FB923C" />
          <path d="M48 12 C62 24 66 46 62 66 L34 66 C30 46 34 24 48 12 Z" fill="#FFFFFF" />
          <path d="M34 52 L20 66 L34 64 Z" fill="#F43F5E" />
          <path d="M62 52 L76 66 L62 64 Z" fill="#F43F5E" />
          <circle cx="48" cy="38" r="8" fill="#38BDF8" />
          <circle cx="22" cy="24" r="2.5" fill="#FBBF24" stroke="none" />
          <circle cx="76" cy="22" r="2.5" fill="#FBBF24" stroke="none" />
        </g>
      )}

      {id === 'airport' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="12" y="66" width="72" height="10" rx="2" fill="#475569" />
          <line x1="20" y1="71" x2="76" y2="71" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="6 5" />
          <rect x="58" y="30" width="12" height="36" fill="#E2E8F0" />
          <polygon points="50,30 78,30 73,20 55,20" fill="#0EA5E9" />
          <path d="M16 40 L40 34 L50 28 L44 38 L22 46 Z" fill="#FFFFFF" />
          <path d="M26 36 L20 26 L28 25 L36 35 Z" fill="#38BDF8" />
        </g>
      )}

      {id === 'harbor' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 72 Q28 66 48 72 T86 72" fill="none" stroke="#0284C7" strokeWidth="4" />
          <polygon points="24,68 38,68 35,28 27,28" fill="#FFFFFF" />
          <rect x="26" y="42" width="10" height="8" fill="#F43F5E" />
          <polygon points="24,28 38,28 31,18" fill="#F43F5E" />
          <polygon points="38,26 68,18 68,36" fill="#FEF08A" stroke="none" opacity="0.85" />
          <path d="M46 56 L82 56 L76 68 L50 68 Z" fill="#334155" />
          <rect x="56" y="46" width="18" height="10" fill="#38BDF8" />
        </g>
      )}

      {id === 'ship_pilot' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="48" cy="48" r="24" fill="none" stroke="#B45309" strokeWidth="5" />
          <circle cx="48" cy="48" r="8" fill="#FBBF24" />
          <line x1="48" y1="16" x2="48" y2="80" stroke="#B45309" strokeWidth="4" />
          <line x1="16" y1="48" x2="80" y2="48" stroke="#B45309" strokeWidth="4" />
          <line x1="26" y1="26" x2="70" y2="70" stroke="#B45309" strokeWidth="3.5" />
          <line x1="70" y1="26" x2="26" y2="70" stroke="#B45309" strokeWidth="3.5" />
        </g>
      )}

      {id === 'station' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 38 L48 20 L80 38 Z" fill="#F59E0B" />
          <rect x="20" y="38" width="56" height="36" rx="3" fill="#FEF3C7" />
          <rect x="38" y="50" width="20" height="24" rx="2" fill="#0284C7" />
          <circle cx="48" cy="30" r="6" fill="#FFFFFF" />
          <path d="M48 27 V30 H51" fill="none" stroke="#0F172A" strokeWidth="2" />
        </g>
      )}

      {id === 'control_tower' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="40" y="36" width="16" height="40" fill="#CBD5E1" />
          <polygon points="28,36 68,36 62,22 34,22" fill="#0EA5E9" />
          <line x1="48" y1="22" x2="48" y2="12" stroke="#0F172A" strokeWidth="3" />
          <path d="M36 16 Q48 8 60 16" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
          <path d="M16 62 L30 48 L34 52 L20 66 Z" fill="#F59E0B" />
        </g>
      )}

      {id === 'lowfloor' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="14" y="28" width="68" height="36" rx="8" fill="#10B981" />
          <rect x="20" y="34" width="18" height="14" rx="2" fill="#E0F2FE" />
          <rect x="42" y="34" width="18" height="14" rx="2" fill="#E0F2FE" />
          <rect x="64" y="34" width="12" height="26" rx="2" fill="#BAE6FD" />
          <circle cx="28" cy="68" r="7" fill="#334155" />
          <circle cx="64" cy="68" r="7" fill="#334155" />
          <path d="M76 64 L88 74 L76 74 Z" fill="#FBBF24" />
        </g>
      )}

      {id === 'truck' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="14" y="32" width="44" height="32" rx="4" fill="#F59E0B" />
          <path d="M58 40 L76 40 L82 52 L82 64 L58 64 Z" fill="#0284C7" />
          <rect x="62" y="44" width="13" height="10" rx="2" fill="#E0F2FE" />
          <circle cx="28" cy="68" r="8" fill="#334155" />
          <circle cx="70" cy="68" r="8" fill="#334155" />
        </g>
      )}

      {id === 'crosswalk' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="34" y="14" width="28" height="44" rx="8" fill="#1E293B" />
          <circle cx="48" cy="27" r="7" fill="#F43F5E" />
          <circle cx="48" cy="45" r="7" fill="#10B981" />
          <rect x="14" y="66" width="68" height="12" rx="2" fill="#475569" />
          <rect x="20" y="68" width="12" height="8" fill="#FFFFFF" stroke="none" />
          <rect x="42" y="68" width="12" height="8" fill="#FFFFFF" stroke="none" />
          <rect x="64" y="68" width="12" height="8" fill="#FFFFFF" stroke="none" />
        </g>
      )}

      {id === 'bongsu' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 76 L32 48 L64 48 L84 76 Z" fill="#86EFAC" />
          <polygon points="36,52 60,52 55,34 41,34" fill="#94A3B8" />
          <path d="M48 34 Q42 26 48 20 Q54 26 48 34 Z" fill="#FB923C" />
          <circle cx="54" cy="18" r="6" fill="#E2E8F0" stroke="#94A3B8" />
          <circle cx="64" cy="13" r="5" fill="#F1F5F9" stroke="#94A3B8" />
        </g>
      )}

      {id === 'pabal' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 68 L28 46 L60 44 L70 68" fill="none" stroke="#92400E" strokeWidth="4.5" />
          <ellipse cx="46" cy="48" rx="18" ry="10" fill="#B45309" />
          <path d="M58 42 L68 26 L78 32 L66 46 Z" fill="#B45309" />
          <rect x="34" y="24" width="16" height="14" rx="2" fill="#FEF3C7" />
          <line x1="37" y1="30" x2="47" y2="30" stroke="#D97706" strokeWidth="2" />
        </g>
      )}

      {id === 'drum_wall' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="38" cy="48" rx="18" ry="22" fill="#FDE68A" />
          <ellipse cx="38" cy="48" rx="11" ry="15" fill="#F59E0B" />
          <rect x="54" y="24" width="26" height="32" rx="3" fill="#FFFFFF" />
          <line x1="60" y1="33" x2="74" y2="33" stroke="#0284C7" strokeWidth="2.5" />
          <line x1="60" y1="41" x2="74" y2="41" stroke="#64748B" strokeWidth="2.5" />
          <line x1="60" y1="49" x2="70" y2="49" stroke="#64748B" strokeWidth="2.5" />
        </g>
      )}

      {id === 'walkie' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="36" y1="14" x2="36" y2="32" stroke="#0F172A" strokeWidth="4" />
          <rect x="28" y="30" width="40" height="50" rx="8" fill="#F59E0B" />
          <rect x="35" y="38" width="26" height="16" rx="3" fill="#BAE6FD" />
          <line x1="37" y1="62" x2="59" y2="62" />
          <line x1="37" y1="69" x2="59" y2="69" />
          <path d="M62 20 Q72 28 62 36" fill="none" stroke="#0EA5E9" strokeWidth="3" />
        </g>
      )}

      {id === 'alarm' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="26" y="64" width="44" height="12" rx="3" fill="#475569" />
          <path d="M32 64 L32 42 C32 28 64 28 64 42 L64 64 Z" fill="#F43F5E" />
          <path d="M40 42 C40 36 56 36 56 42" fill="none" stroke="#FECDD3" strokeWidth="3" />
          <line x1="48" y1="14" x2="48" y2="22" stroke="#F59E0B" strokeWidth="3.5" />
          <line x1="20" y1="24" x2="26" y2="30" stroke="#F59E0B" strokeWidth="3.5" />
          <line x1="76" y1="24" x2="70" y2="30" stroke="#F59E0B" strokeWidth="3.5" />
        </g>
      )}

      {id === 'smartboard' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="14" y="22" width="68" height="46" rx="6" fill="#0D9488" />
          <rect x="20" y="28" width="56" height="34" rx="3" fill="#E0F2FE" />
          <circle cx="38" cy="45" r="10" fill="#38BDF8" />
          <rect x="53" y="36" width="18" height="6" rx="2" fill="#FBBF24" />
          <rect x="53" y="46" width="14" height="6" rx="2" fill="#34D399" />
          <line x1="36" y1="68" x2="30" y2="78" stroke="#475569" strokeWidth="4" />
          <line x1="60" y1="68" x2="66" y2="78" stroke="#475569" strokeWidth="4" />
        </g>
      )}

      {id === 'smartphone' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="28" y="14" width="40" height="68" rx="9" fill="#1E293B" />
          <rect x="33" y="22" width="30" height="50" rx="4" fill="#E0F2FE" />
          <rect x="37" y="28" width="18" height="9" rx="4" fill="#38BDF8" />
          <rect x="41" y="41" width="18" height="9" rx="4" fill="#FDE68A" />
          <circle cx="48" cy="76" r="2.5" fill="#CBD5E1" stroke="none" />
        </g>
      )}

      {id === 'phone_early' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="28" y="34" width="40" height="42" rx="4" fill="#92400E" />
          <polygon points="40,48 56,48 52,58 44,58" fill="#1E293B" />
          <circle cx="48" cy="43" r="6" fill="#FBBF24" />
          <path d="M20 44 L28 44 L28 60 L20 60 Z" fill="#475569" />
          <path d="M68 24 C68 18 76 18 76 26 L76 48" fill="none" stroke="#1E293B" strokeWidth="4" />
        </g>
      )}

      {id === 'phone_wired' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 46 L74 46 L78 72 L18 72 Z" fill="#0284C7" />
          <path d="M18 34 C30 22 66 22 78 34 L72 42 C64 36 32 36 24 42 Z" fill="#38BDF8" />
          <circle cx="48" cy="59" r="9" fill="#FFFFFF" />
          <circle cx="48" cy="59" r="3" fill="#0284C7" />
        </g>
      )}

      {id === 'phone_mobile' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="36" y1="14" x2="36" y2="28" stroke="#0F172A" strokeWidth="4" />
          <rect x="30" y="26" width="36" height="54" rx="7" fill="#64748B" />
          <rect x="36" y="32" width="24" height="16" rx="2" fill="#BBF7D0" />
          <rect x="36" y="54" width="24" height="18" rx="2" fill="#E2E8F0" />
          <line x1="44" y1="54" x2="44" y2="72" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="52" y1="54" x2="52" y2="72" stroke="#94A3B8" strokeWidth="1.5" />
        </g>
      )}

      {id === 'etq_mute' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="28" y="16" width="38" height="64" rx="8" fill="#1E293B" />
          <rect x="33" y="24" width="28" height="46" rx="4" fill="#DCFCE7" />
          <path d="M47 36 C41 36 39 42 39 48 L36 52 H58 L55 48 C55 42 53 36 47 36 Z" fill="#10B981" />
          <line x1="35" y1="58" x2="59" y2="34" stroke="#E11D48" strokeWidth="3.5" />
        </g>
      )}

      {id === 'etq_walk' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="48" cy="24" r="9" fill="#FFE4C4" />
          <path d="M36 58 L44 36 L56 38 L52 60 Z" fill="#F43F5E" />
          <rect x="56" y="36" width="14" height="22" rx="3" fill="#38BDF8" />
          <line x1="42" y1="60" x2="34" y2="78" stroke="#1E293B" strokeWidth="4" />
          <line x1="50" y1="60" x2="60" y2="78" stroke="#1E293B" strokeWidth="4" />
          <circle cx="72" cy="24" r="9" fill="#FEE2E2" stroke="#E11D48" />
          <text x="72" y="29" textAnchor="middle" fontSize="14" fontWeight="900" fill="#E11D48" stroke="none">!</text>
        </g>
      )}

      {id === 'etq_chat' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 26 H64 V54 H38 L24 66 V54 H16 Z" fill="#A7F3D0" />
          <path d="M40 44 C40 38 48 36 52 42 C56 36 64 38 64 44 C64 52 52 58 52 58 C52 58 40 52 40 44 Z" fill="#FB7185" transform="translate(-12 -5)" />
          <path d="M46 46 H80 V68 H68 L62 76 V68 H46 Z" fill="#BAE6FD" />
        </g>
      )}

      {id === 'etq_timer' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="48" cy="50" r="24" fill="#FEF3C7" />
          <circle cx="48" cy="50" r="18" fill="#FFFFFF" />
          <path d="M48 38 V50 L58 55" fill="none" stroke="#D97706" strokeWidth="3.5" />
          <rect x="42" y="18" width="12" height="7" rx="2" fill="#F59E0B" />
        </g>
      )}

      {id === 'etq_photo' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="18" y="30" width="60" height="42" rx="8" fill="#475569" />
          <path d="M36 30 L42 22 H54 L60 30 Z" fill="#64748B" />
          <circle cx="48" cy="51" r="12" fill="#BAE6FD" />
          <circle cx="48" cy="51" r="22" fill="none" stroke="#E11D48" strokeWidth="4" />
          <line x1="33" y1="36" x2="63" y2="66" stroke="#E11D48" strokeWidth="4" />
        </g>
      )}

      {id === 'etq_balance' && (
        <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="34" cy="48" r="16" fill="#FDE68A" />
          <path d="M22 48 H46 M34 32 V64" fill="none" stroke="#D97706" strokeWidth="2.5" />
          <rect x="54" y="30" width="24" height="36" rx="4" fill="#34D399" />
          <line x1="60" y1="40" x2="72" y2="40" stroke="#FFFFFF" strokeWidth="3" />
          <line x1="60" y1="50" x2="72" y2="50" stroke="#FFFFFF" strokeWidth="3" />
        </g>
      )}
    </svg>
  );
}
