// 토스 기능(광고, 진동, 안전 영역)을 감싼다. 토스 밖(일반 브라우저)에서는 조용히 건너뛴다.
let ait = null;

// 광고 그룹 번호: 개발 중엔 토스 공식 시험용 번호. 출시판은 빌드할 때 콘솔에서 만든 번호로 바꾼다.
const AD = {
  rewarded: import.meta.env.VITE_AD_REWARDED || 'ait-ad-test-rewarded-id',
  interstitial: import.meta.env.VITE_AD_INTERSTITIAL || 'ait-ad-test-interstitial-id',
};
const loaded = { rewarded: false, interstitial: false };

export async function initToss() {
  try {
    ait = await import('@apps-in-toss/web-framework');
  } catch {
    ait = null;
  }
  applyInsets();
  preload('rewarded');
  preload('interstitial');
}

function applyInsets() {
  const root = document.documentElement;
  const set = (i) => {
    if (!i) return;
    for (const side of ['top', 'bottom']) {
      const v = Number(i[side]);
      if (Number.isFinite(v) && v >= 0 && v <= 400) root.style.setProperty(`--sdk-${side}`, `${v}px`);
    }
  };
  try {
    set(ait.SafeAreaInsets.get());
    ait.SafeAreaInsets.subscribe({ onEvent: set });
  } catch { /* 토스 밖 */ }
}

export function haptic(type) {
  try { ait?.generateHapticFeedback({ type }).catch(() => {}); } catch { /* 토스 밖 */ }
}

function supported() {
  try { return !!ait && ait.loadFullScreenAd.isSupported() && ait.showFullScreenAd.isSupported(); } catch { return false; }
}

function preload(kind) {
  if (!supported() || loaded[kind]) return;
  try {
    ait.loadFullScreenAd({
      options: { adGroupId: AD[kind] },
      onEvent: (e) => { if (e.type === 'loaded') loaded[kind] = true; },
      onError: () => { loaded[kind] = false; },
    });
  } catch { loaded[kind] = false; }
}

/** 광고를 띄운다. 끝나면 {shown, rewarded}로 알린다. */
function show(kind) {
  return new Promise((resolve) => {
    if (!supported() || !loaded[kind]) { preload(kind); resolve({ shown: false, rewarded: false }); return; }
    loaded[kind] = false;
    let rewarded = false;
    let done = false;
    const finish = (shown) => { if (done) return; done = true; preload(kind); resolve({ shown, rewarded }); };
    try {
      ait.showFullScreenAd({
        options: { adGroupId: AD[kind] },
        onEvent: (e) => {
          if (e.type === 'userEarnedReward') rewarded = true;
          if (e.type === 'dismissed') finish(true);
          if (e.type === 'failedToShow') finish(false);
        },
        onError: () => finish(false),
      });
    } catch { finish(false); }
  });
}

export const isInToss = () => supported();
export const showRewarded = () => show('rewarded');
export const showInterstitial = () => show('interstitial');

/** 처음 열 때 받은 초대 방 번호(?room=ABC234). */
export function launchRoom() {
  const read = (u) => {
    try { return new URL(u, location.href).searchParams.get('room'); } catch { return null; }
  };
  let room = read(location.href);
  if (!room) { try { room = read(ait?.getSchemeUri?.() || ''); } catch { /* 토스 밖 */ } }
  return room && /^[A-Z2-9]{6}$/.test(room) ? room : null;
}

/** 친구 초대: 토스 안이면 토스 공유, 밖이면 기기 공유나 복사. */
export async function shareInvite(code) {
  const text = 'Few Moves 같이 풀어요';
  try {
    if (ait?.Share?.createLink) {
      const link = await ait.Share.createLink({ path: `intoss://few-moves?room=${code}` });
      await ait.Share.sendMessage({ message: `${text} ${link}` });
      return;
    }
  } catch { /* 토스 밖이거나 공유 취소 */ }
  const url = `${location.origin}${location.pathname}?room=${code}`;
  try {
    if (navigator.share) { await navigator.share({ text, url }); return; }
  } catch { return; }
  try { await navigator.clipboard.writeText(url); } catch { /* 복사 불가 */ }
}
