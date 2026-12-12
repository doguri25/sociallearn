import { CheckCircle2 } from 'lucide-react';
import type { CitySlotItem, CityZoneId } from '../../types/game';
import { SocialIllustration } from '../illustrations/SocialIllustrations';

interface TrafficCityBuilderMissionProps {
  items: CitySlotItem[];
  currentIndex: number;
  placedByZone: Record<CityZoneId, CitySlotItem[]>;
  isLocked: boolean;
  onSelectZone: (zone: CityZoneId) => void;
}

const ZONES: Array<{
  id: CityZoneId;
  title: string;
  emoji: string;
  subtitle: string;
  borderCls: string;
  bgCls: string;
  badgeCls: string;
}> = [
  {
    id: 'sky',
    title: '하늘 공항 구역',
    emoji: '🛫',
    subtitle: '하늘길 · 공항 시설과 항공 직업',
    borderCls: 'border-sky-300 hover:border-sky-500',
    bgCls: 'bg-sky-50/80 hover:bg-sky-100/70',
    badgeCls: 'bg-sky-500 text-white',
  },
  {
    id: 'sea',
    title: '바다 항구 구역',
    emoji: '🚢',
    subtitle: '바닷길 · 항구·등대와 선박 안내',
    borderCls: 'border-indigo-300 hover:border-indigo-500',
    bgCls: 'bg-indigo-50/80 hover:bg-indigo-100/70',
    badgeCls: 'bg-indigo-500 text-white',
  },
  {
    id: 'land',
    title: '육지 도로·철도 구역',
    emoji: '🚄',
    subtitle: '땅 위 · 고속도로·철도 시설과 물류',
    borderCls: 'border-amber-300 hover:border-amber-500',
    bgCls: 'bg-amber-50/80 hover:bg-amber-100/70',
    badgeCls: 'bg-amber-400 text-amber-950',
  },
  {
    id: 'eco',
    title: '친환경·안전 거리',
    emoji: '🚲',
    subtitle: '환경 보호 · 교통약자 배려·안전',
    borderCls: 'border-emerald-300 hover:border-emerald-500',
    bgCls: 'bg-emerald-50/80 hover:bg-emerald-100/70',
    badgeCls: 'bg-emerald-500 text-white',
  },
];

export function TrafficCityBuilderMission({
  items,
  currentIndex,
  placedByZone,
  isLocked,
  onSelectZone,
}: TrafficCityBuilderMissionProps) {
  const currentItem = items[currentIndex];
  if (!currentItem) return null;

  return (
    <div className="animate-pop space-y-5">
      <div className="flex items-center justify-between text-xs font-black text-slate-500">
        <span>배치할 교통 카드 ({currentIndex + 1} / {items.length})</span>
        <span className="rounded-full bg-amber-100 px-3 py-0.5 text-amber-900">
          4구역 교통 도시 설계
        </span>
      </div>

      {/* 대형 삽화 현재 배치 카드 */}
      <div className="mx-auto max-w-xl rounded-xl border-2 border-sky-300 bg-gradient-to-b from-sky-50/75 to-white p-5 shadow-sm flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
        <SocialIllustration
          id={currentItem.illustration}
          className="w-20 h-20 sm:w-24 sm:h-24"
        />
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-0.5 text-xs font-black text-sky-800 mb-1.5">
            {currentItem.roleTag}
          </div>
          <h3 className="font-display text-2xl sm:text-3xl text-slate-900">{currentItem.label}</h3>
          <p className="mt-1.5 text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
            {currentItem.description}
          </p>
        </div>
      </div>

      {/* 4구역 도시 보드 */}
      <div>
        <p className="text-xs font-black text-slate-500 mb-2.5">
          위 카드가 들어가야 할 알맞은 도시 구역을 클릭해 배치하세요:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ZONES.map((z) => {
            const placed = placedByZone[z.id] ?? [];
            return (
              <button
                key={z.id}
                type="button"
                disabled={isLocked}
                onClick={() => onSelectZone(z.id)}
                className={`rounded-xl border-2 p-4 text-left transition-all flex flex-col justify-between min-h-[132px] ${
                  isLocked
                    ? 'border-slate-200 bg-slate-100 opacity-55 cursor-not-allowed'
                    : `${z.borderCls} ${z.bgCls} cursor-pointer shadow-xs active:scale-[0.99]`
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-black text-sm sm:text-base text-slate-900">
                      <span className="text-2xl">{z.emoji}</span>
                      {z.title}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${z.badgeCls}`}>
                      {placed.length}개 배치
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-slate-600">{z.subtitle}</p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {placed.length === 0 ? (
                    <span className="text-[11px] font-bold text-slate-400">
                      여기를 눌러 배치하기
                    </span>
                  ) : (
                    placed.map((p) => (
                      <span
                        key={p.id}
                        className="inline-flex items-center gap-1 rounded-md bg-white/95 border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-800 shadow-2xs"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        <SocialIllustration id={p.illustration} className="w-5 h-5" />
                        {p.label}
                      </span>
                    ))
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
