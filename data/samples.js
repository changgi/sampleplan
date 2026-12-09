/*! 표본 — 모두 가상 기관(한빛기록원 성남분원)·가상 층. 언어별 머리글만 다르다. */
export const SAMPLE_VULNERABLE_KO = "﻿층,모집단,기대오류율(%),표준편차,위험도\n성남서고 A,240,8,1.8,높음\n성남서고A,180,8,1.6,보통\n성남서고 C,,4,1.4,보통\n오송서고,90,4,1.2,높음\n전산실,,약 40,0.9,높음\n미디어실,12,2,0.8,낮음\n";
export const SAMPLE_READY_KO = "﻿층,모집단,기대오류율(%),표준편차,위험도\n성남서고 A,240,3,1.2,높음\n성남서고 B,180,3,1.0,보통\n성남서고 C,120,2,0.9,보통\n오송서고,90,2,0.8,낮음\n전산실,60,1,0.6,높음\n";
export const SAMPLE_VULNERABLE_EN = "﻿Stratum,Population,Expected error (%),Std deviation,Risk\nSeongnam A,240,8,1.8,High\nSeongnamA,180,8,1.6,Medium\nSeongnam C,,4,1.4,Medium\nOsong,90,4,1.2,High\nServer room,,about 40,0.9,High\nMedia room,12,2,0.8,Low\n";
export const SAMPLE_READY_EN = "﻿Stratum,Population,Expected error (%),Std deviation,Risk\nSeongnam A,240,3,1.2,High\n성남서고 B,180,3,1.0,Medium\nSeongnam C,120,2,0.9,Medium\nOsong,90,2,0.8,Low\nServer room,60,1,0.6,High\n";

export function sample(kind, lang = 'ko') {
  const en = lang === 'en';
  if (kind === 'ready') return en ? SAMPLE_READY_EN : SAMPLE_READY_KO;
  return en ? SAMPLE_VULNERABLE_EN : SAMPLE_VULNERABLE_KO;
}

/** 표본별로 화면에서 함께 놓는 조건 */
export const PRESET = {
  vulnerable: { conf: 95, e: 5, p: 50, minPer: 3, capacity: 45, declared: 610, seed: 20261209, method: 'proportional' },
  ready: { conf: 95, e: 5, p: 50, minPer: 3, capacity: 300, declared: 690, seed: 20261209, method: 'proportional' },
};
