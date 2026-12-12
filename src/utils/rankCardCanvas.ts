import { BACKGROUNDS, CHARACTERS } from '../data/episodes';
import { calculateAccuracy, summarizeResults } from './scoring';
import type { EpisodeConfig, StageResult } from '../types/game';

function loadImgAsync(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => resolve(im);
    im.onerror = () => resolve(null);
    im.src = src;
  });
}

export async function generateBrightRankCardPng(params: {
  agentName: string;
  episodes: EpisodeConfig[];
  results: Record<string, StageResult>;
  noImages?: boolean;
}): Promise<{ dataUrl: string; fileName: string }> {
  const { agentName, episodes, results, noImages = false } = params;
  const summary = summarizeResults(results);
  const rank = summary.gradeInfo.grade;
  const rankTitle = summary.gradeInfo.title;

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {
    // ignore
  }

  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  const [bgIm, doyunIm, harinIm, minjunIm] = noImages
    ? [null, null, null, null]
    : await Promise.all([
        loadImgAsync(BACKGROUNDS.smart_school.img),
        loadImgAsync(CHARACTERS.doyun.sprites.cheer),
        loadImgAsync(CHARACTERS.harin.sprites.cheer),
        loadImgAsync(CHARACTERS.minjun.sprites.base),
      ]);

  // Bright Daylight Background
  ctx.fillStyle = '#f3f8ff';
  ctx.fillRect(0, 0, 1200, 675);

  if (bgIm) {
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.drawImage(bgIm, 0, 0, 1200, 675);
    ctx.restore();
  }

  const grad = ctx.createLinearGradient(0, 0, 1200, 675);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  grad.addColorStop(0.58, 'rgba(240, 249, 255, 0.88)');
  grad.addColorStop(1, 'rgba(224, 242, 254, 0.65)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 675);

  ctx.strokeStyle = 'rgba(14, 165, 233, 0.09)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 1200; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 675);
    ctx.stroke();
  }
  for (let y = 0; y < 675; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1200, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 5;
  ctx.strokeRect(20, 20, 1160, 635);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 1144, 619);

  // Draw 3 New Characters on Right Side (box-free!)
  const drawFitBottom = (
    im: HTMLImageElement | null,
    cx: number,
    bottomY: number,
    targetH: number
  ) => {
    if (!im) return;
    const w = im.width * (targetH / im.height);
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.24)';
    ctx.shadowBlur = 18;
    ctx.drawImage(im, cx - w / 2, bottomY - targetH, w, targetH);
    ctx.restore();
  };
  drawFitBottom(doyunIm, 745, 645, 445);
  drawFitBottom(harinIm, 1055, 645, 455);
  drawFitBottom(minjunIm, 900, 650, 505);

  // Top slanted badge
  ctx.save();
  ctx.fillStyle = '#0284c7';
  ctx.font = '900 20px "Noto Sans KR", sans-serif';
  const badgeText = '초등 3학년 2학기 사회 · 교통과 통신의 발전';
  const badgeRight = Math.max(430, 70 + ctx.measureText(badgeText).width + 32);
  ctx.beginPath();
  ctx.moveTo(64, 58);
  ctx.lineTo(badgeRight, 58);
  ctx.lineTo(badgeRight - 18, 96);
  ctx.lineTo(46, 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(badgeText, 72, 84);
  ctx.restore();

  ctx.fillStyle = '#0f172a';
  ctx.font = '900 44px "Noto Sans KR", sans-serif';
  ctx.fillText('시간여행 특파원 3인방', 62, 158);

  ctx.fillStyle = '#0d9488';
  ctx.font = '800 24px "Noto Sans KR", sans-serif';
  ctx.fillText(`인증 특파원: ${agentName || '시간여행 특파원'}`, 64, 202);

  // Rank Card Box
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(60, 228, 560, 278, 16);
  } else {
    ctx.rect(60, 228, 560, 278);
  }
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = '800 17px "Noto Sans KR", sans-serif';
  ctx.fillText('FINAL CAREFULNESS RANK', 90, 266);

  const rGrad = ctx.createLinearGradient(0, 285, 0, 440);
  if (rank === 'S') {
    rGrad.addColorStop(0, '#f59e0b');
    rGrad.addColorStop(1, '#0284c7');
  } else if (rank === 'A') {
    rGrad.addColorStop(0, '#0284c7');
    rGrad.addColorStop(1, '#0d9488');
  } else if (rank === 'B') {
    rGrad.addColorStop(0, '#059669');
    rGrad.addColorStop(1, '#0284c7');
  } else {
    rGrad.addColorStop(0, '#e11d48');
    rGrad.addColorStop(1, '#f59e0b');
  }
  ctx.fillStyle = rGrad;
  ctx.font = '900 136px "Black Han Sans", "Noto Sans KR", sans-serif';
  ctx.fillText(rank, 92, 412);

  ctx.fillStyle = '#b45309';
  ctx.font = '900 22px "Noto Sans KR", sans-serif';
  ctx.fillText(rankTitle, 236, 298);

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 20px "Noto Sans KR", sans-serif';
  ctx.fillText(`총 싱크로 점수 : ${summary.totalScore.toLocaleString()}점`, 236, 342);

  ctx.fillStyle = '#047857';
  ctx.fillText(
    `정확도 : ${summary.accuracy}% (정답 ${summary.totalCorrect} / 오답 ${summary.totalWrong})`,
    236,
    378
  );

  ctx.fillStyle = '#be123c';
  ctx.fillText(
    `오답 감점 합계 : -${summary.totalPenalty}점 · 별 ${summary.totalStars}/${episodes.length * 3}`,
    236,
    414
  );

  ctx.fillStyle = '#0369a1';
  ctx.fillText(
    `최고 콤보 : ${summary.maxCombo}x · 완료 : ${summary.completedStages}/${episodes.length}`,
    236,
    450
  );

  const trAcc = calculateAccuracy(
    summary.domainStats.transport.correct,
    summary.domainStats.transport.wrong
  );
  const cmAcc = calculateAccuracy(
    summary.domainStats.communication.correct,
    summary.domainStats.communication.wrong
  );
  const sfAcc = calculateAccuracy(
    summary.domainStats.safety.correct,
    summary.domainStats.safety.wrong
  );
  ctx.fillStyle = '#475569';
  ctx.font = '700 16px "Noto Sans KR", sans-serif';
  ctx.fillText(`영역 성취도  교통 ${trAcc}%  ·  통신 ${cmAcc}%  ·  안전·예절 ${sfAcc}%`, 90, 486);

  ctx.fillStyle = '#475569';
  ctx.font = '700 17px "Noto Sans KR", sans-serif';
  ctx.fillText(`발급일: ${dateStr}  |  TIME REPORTERS: SOCIAL OPS`, 62, 548);
  ctx.fillStyle = '#0284c7';
  ctx.font = '800 20px "Noto Sans KR", sans-serif';
  ctx.fillText('“옛날과 오늘날의 교통·통신 변화를 꿰뚫어 본 최고의 특파원!”', 62, 594);

  let dataUrl: string;
  try {
    dataUrl = canvas.toDataURL('image/png');
  } catch {
    if (!noImages) {
      return generateBrightRankCardPng({ agentName, episodes, results, noImages: true });
    }
    throw new Error('Failed to export rank card canvas');
  }

  const safeFileAgent = (agentName || '특파원').replace(/\s+/g, '_');
  const fileName = `시간여행특파원_교통통신_랭크카드_${safeFileAgent}_${rank}.png`;

  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return { dataUrl, fileName };
}
