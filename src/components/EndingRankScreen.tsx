import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { BACKGROUNDS, CHARACTERS } from '../data/episodes';
import type { EpisodeConfig, StageResult, StudentProfile } from '../types/game';
import { calculateAccuracy, summarizeResults } from '../utils/scoring';
import { generateBrightRankCardPng } from '../utils/rankCardCanvas';
import { fireConfetti } from '../utils/confetti';
import { playClick, playFanfare } from '../utils/sound';

interface EndingRankScreenProps {
  profile: StudentProfile | null;
  episodes: EpisodeConfig[];
  results: Record<string, StageResult>;
  onUpdateName: (name: string) => void;
  onRestartAll: () => void;
  onGoHome: () => void;
}

export function EndingRankScreen({
  profile,
  episodes,
  results,
  onUpdateName,
  onRestartAll,
  onGoHome,
}: EndingRankScreenProps) {
  const [agentName, setAgentName] = useState(profile?.name ?? '');
  const [previewModal, setPreviewModal] = useState<{ dataUrl: string; fileName: string } | null>(
    null
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const summary = summarizeResults(results);
  const rank = summary.gradeInfo.grade;
  const rankGrad =
    rank === 'S'
      ? 'from-amber-500 via-orange-500 to-sky-500'
      : rank === 'A'
      ? 'from-sky-500 to-teal-600'
      : rank === 'B'
      ? 'from-emerald-500 to-sky-500'
      : 'from-rose-500 to-amber-500';

  useEffect(() => {
    playFanfare();
    fireConfetti();
  }, []);

  const handleSaveCard = async () => {
    if (saving) return;
    playClick();
    setSaving(true);
    try {
      const trimmed = agentName.trim();
      if (trimmed) onUpdateName(trimmed);
      const out = await generateBrightRankCardPng({
        agentName: trimmed || '시간여행 특파원',
        episodes,
        results,
      });
      fireConfetti();
      setStatusMsg('✅ 랭크 카드 이미지가 저장되었습니다!');
      setPreviewModal(out);
    } catch (err) {
      console.error(err);
      setStatusMsg('⚠️ 이 환경에서는 자동 이미지 저장에 실패해 화면을 직접 캡처해 주세요.');
    } finally {
      setSaving(false);
    }
  };

  const domainRows = [
    { key: 'transport' as const, label: '교통의 변화 (p.94~119)', color: '#0284c7', bg: '#e0f2fe' },
    { key: 'communication' as const, label: '통신의 변화 (p.120~135)', color: '#0d9488', bg: '#ccfbf1' },
    { key: 'safety' as const, label: '교통 안전 · 통신 예절 (p.111~113, 136~138)', color: '#ea580c', bg: '#ffedd5' },
  ];

  return (
    <section className="relative overflow-hidden rounded-2xl border-2 border-amber-300 bg-white shadow-2xl">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-25"
        style={{ backgroundImage: `url('${BACKGROUNDS.smart_school.img}')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-white via-white/90 to-sky-50/80" />

      <div className="relative z-10 p-5 sm:p-8 text-center space-y-5">
        <div>
          <span className="slant-badge bg-amber-400 px-4 py-1 text-xs font-black text-amber-950 shadow-xs">
            <span>ALL MISSIONS COMPLETE · 5부작 완결 · 5대 톱니 회수</span>
          </span>
          <h1 className="mt-3 font-display text-2xl sm:text-4xl lg:text-5xl text-slate-900">
            시간여행 특파원 3인방: 완결!
          </h1>
          <p className="mt-2 text-xs sm:text-base text-slate-600 font-medium">
            조선시대 나루터·봉수대부터 미래 하늘도시, 스마트 교실까지 모두 탐험한 최고의 사회 특파원!
          </p>
        </div>

        <div className="mx-auto flex max-w-2xl flex-col sm:flex-row items-center justify-around gap-5 rounded-2xl border-2 border-sky-300 bg-white/95 p-5 shadow-md">
          <div>
            <div className="text-xs font-black text-slate-500">최종 신중함 랭크</div>
            <div
              className={`font-display text-7xl bg-gradient-to-b ${rankGrad} bg-clip-text text-transparent leading-none mt-1`}
            >
              {rank}
            </div>
            <div className="text-xs font-black text-amber-700 mt-1">{summary.gradeInfo.title}</div>
          </div>

          <div className="text-left space-y-1.5 text-xs sm:text-sm">
            <div>
              최종 싱크로 점수:{' '}
              <strong className="text-sky-700 text-base sm:text-lg tabular-nums">
                {summary.totalScore.toLocaleString()}점
              </strong>
            </div>
            <div>
              정확도:{' '}
              <strong className="text-emerald-700 tabular-nums">
                {summary.accuracy}% (정답 {summary.totalCorrect}개)
              </strong>
            </div>
            <div>
              총 오답 · 감점:{' '}
              <strong className="text-rose-600 tabular-nums">
                {summary.totalWrong}회 (-{summary.totalPenalty}점)
              </strong>
            </div>
            <div>
              최고 연속 콤보:{' '}
              <strong className="text-amber-600 tabular-nums">{summary.maxCombo}x</strong> · 모은 별{' '}
              <strong className="text-amber-600">
                ⭐ {summary.totalStars}/{episodes.length * 3}
              </strong>
            </div>
            <div className="text-[11px] text-slate-500">
              랭크 기준: S 96% 이상 · A 88% · B 75% · C 그 아래 (오답 없이 풀수록 등급 상승!)
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white/92 p-4 sm:p-5 text-left space-y-3 shadow-xs">
          <h3 className="text-sm font-black text-slate-800">📊 교과서 영역별 성취도</h3>
          {domainRows.map((row) => {
            const st = summary.domainStats[row.key];
            const acc = calculateAccuracy(st.correct, st.wrong);
            return (
              <div key={row.key}>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-700">{row.label}</span>
                  <span style={{ color: row.color }}>
                    정답 {st.correct} · 오답 {st.wrong} ({acc}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: row.bg }}>
                  <div className="h-full rounded-full" style={{ width: `${acc}%`, backgroundColor: row.color }} />
                </div>
              </div>
            );
          })}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
            {episodes.map((ep) => {
              const res = results[ep.id];
              return (
                <div
                  key={ep.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs"
                >
                  <div className="truncate pr-2">
                    <span className="font-black text-sky-700">{ep.code}</span>{' '}
                    <span className="font-bold text-slate-800">{ep.title}</span>
                    {res && (
                      <div className="text-[11px] text-slate-500">
                        {res.score}점 · 오답 {res.wrongCount}회
                      </div>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-4 w-4 ${
                          res && s <= res.stars
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-slate-200 text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mx-auto max-w-xl rounded-xl border-2 border-teal-300 bg-teal-50/85 p-4 space-y-3">
          <div className="text-xs sm:text-sm font-black text-teal-900">
            📸 내 이름이 적힌 시간여행 특파원 랭크 인증서 이미지로 저장해 보세요!
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="rank-name-input"
              type="text"
              maxLength={18}
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              placeholder="학번·이름 입력 (예: 3-2 김민준)"
              className="flex-1 rounded-lg border border-teal-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveCard}
              className="slant-btn glow-cyan bg-gradient-to-r from-amber-300 via-yellow-300 to-sky-400 px-5 py-2.5 text-xs sm:text-sm font-black text-slate-950 shrink-0"
            >
              <span>{saving ? '생성 중...' : '📸 랭크 카드 이미지 저장'}</span>
            </button>
          </div>
          {statusMsg && <p className="text-xs font-bold text-sky-800">{statusMsg}</p>}
        </div>

        <div className="relative mx-auto flex h-[220px] sm:h-[275px] max-w-lg items-end justify-center pt-4">
          <img
            src={CHARACTERS.doyun.sprites.cheer}
            alt="도윤"
            className="absolute left-0 bottom-0 h-[84%] w-auto object-contain object-bottom drop-shadow-[0_10px_18px_rgba(15,23,42,0.22)] anim-bounce"
          />
          <img
            src={CHARACTERS.harin.sprites.cheer}
            alt="하린"
            className="absolute right-0 bottom-0 h-[86%] w-auto object-contain object-bottom drop-shadow-[0_10px_18px_rgba(15,23,42,0.22)] anim-enter"
          />
          <img
            src={CHARACTERS.minjun.sprites.base}
            alt="민준"
            className="relative z-10 h-[92%] w-auto object-contain object-bottom drop-shadow-[0_12px_22px_rgba(2,132,199,0.28)] anim-enter"
          />
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('지금까지 모은 점수와 클리어 기록을 모두 지우고 처음부터 다시 도전할까요?')) {
                onRestartAll();
              }
            }}
            className="slant-btn bg-gradient-to-r from-sky-400 to-cyan-400 px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-black text-slate-950"
          >
            <span>🔄 처음부터 새로 도전하기</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              onGoHome();
            }}
            className="slant-btn border border-teal-300 bg-teal-50 px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-teal-800"
          >
            <span>타이틀 화면으로</span>
          </button>
        </div>
      </div>

      {previewModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewModal(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
        >
          <div className="cyber-panel max-h-[90svh] w-full max-w-3xl overflow-y-auto p-5">
            <div className="mb-3 flex items-center justify-between border-b border-sky-200 pb-2.5">
              <h3 className="text-base sm:text-lg font-black text-sky-800">
                📸 나의 시간여행 특파원 랭크 카드 (저장 완료)
              </h3>
              <button
                type="button"
                onClick={() => setPreviewModal(null)}
                className="rounded bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700"
              >
                닫기 ✕
              </button>
            </div>
            <div className="space-y-3 text-center">
              <img
                src={previewModal.dataUrl}
                alt="특파원 랭크 카드"
                className="w-full rounded-lg border-2 border-sky-300 shadow-lg"
              />
              <p className="text-xs text-slate-600">
                자동 다운로드가 시작되었습니다. 모바일·태블릿에서는 위 이미지를 길게 눌러서도 저장할 수 있습니다.
              </p>
              <a
                href={previewModal.dataUrl}
                download={previewModal.fileName}
                className="inline-block slant-btn bg-sky-400 px-5 py-2 text-xs sm:text-sm font-black text-slate-950"
              >
                <span>⬇ 다시 다운로드 ({previewModal.fileName})</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
