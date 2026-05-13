"use client";

import React, { useState, useEffect, useRef } from 'react';
import {
  Camera, PieChart, Settings,
  Loader2, TrendingUp, Calendar, X, MapPin, ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ─────────────────────────────────────────────────────
// 타입
// ─────────────────────────────────────────────────────
type Item = {
  id: number;
  name: string;
  icon: string;
  gain: number;
  price: number;
  category: string;
  timestamp: string;
  date: string;
};

type Reward = {
  id: string;
  name: string;
  icon: string;
  desc: string;
  type: 'coupon' | 'delivery';
};

type ExchangeStep = 'select' | 'confirm' | 'farewell' | 'ship';

type Store = {
  id: number;
  name: string;
  icon: string;
  category: string;
  dispatchMinutes: number;
  reward: { name: string; icon: string; gain: number };
  distance: string;
};

type Dispatch = {
  store: Store;
  startTime: number;
  endTime: number;
};

type ShopItem = {
  id: string;
  name: string;
  icon: string;
  desc: string;
  price: number;
  currency: 'coin' | 'ad';
  tag: string;
  tagColor: string;
};

type GraduatedGoblin = {
  id: number;
  name: string;
  feedCount: number;
  totalSpend: number;
  days: number;
  rewardName: string;
  graduatedAt: string;
};

// ─────────────────────────────────────────────────────
// 데이터
// ─────────────────────────────────────────────────────
const ITEM_DB = [
  { name: '진수성찬',     icon: '🍱', gain: 15, price: 0, category: '식비'   },
  { name: '달달한 음료',  icon: '🧋', gain:  8, price: 0, category: '카페'   },
  { name: '황금 안주',    icon: '🍖', gain: 12, price: 0, category: '음주'   },
  { name: '특제 라멘',    icon: '🍜', gain: 10, price: 0, category: '식비'   },
  { name: '고급 디저트',  icon: '🎂', gain:  9, price: 0, category: '카페'   },
  { name: '신선한 과일',  icon: '🍇', gain:  6, price: 0, category: '식비'   },
  { name: '야식 세트',    icon: '🌙', gain: 11, price: 0, category: '식비'   },
  { name: '비타민',       icon: '💊', gain:  5, price: 0, category: '건강'   },
  { name: '에너지 드링크',icon: '⚡', gain:  7, price: 0, category: '편의점' },
  { name: '프리미엄 커피',icon: '☕', gain: 13, price: 0, category: '카페'  },
];

const GOBLINS = [
  { id: 1, name: '빠몽'  },
  { id: 2, name: '반디지' },
  { id: 3, name: '트루펍' },
];

const LEVELS = [
  { lv: 1, name: '꼬마 깨비', maxExp: 100  },
  { lv: 2, name: '냠냠 깨비', maxExp: 200  },
  { lv: 3, name: '통쑥 깨비', maxExp: 350  },
  { lv: 4, name: '탐식 깨비', maxExp: 500  },
  { lv: 5, name: '대왕 깨비', maxExp: Infinity },
];

const REWARDS: Reward[] = [
  { id: 'beef',   name: '프리미엄 소고기 세트', icon: '🥩', desc: '1++ 등급 200g',  type: 'delivery' },
  { id: 'coffee', name: '스타벅스 음료권 5장',  icon: '☕', desc: '아메리카노 포함', type: 'coupon'   },
  { id: 'beer',   name: '수제맥주 6캔 세트',    icon: '🍺', desc: '다양한 종류',    type: 'delivery' },
  { id: 'goods',  name: '깨비 굿즈 박스',       icon: '🎁', desc: '한정판 피규어',  type: 'delivery' },
];

const STORES: Store[] = [
  { id: 1, name: '스타벅스',  icon: '☕', category: '카페',   dispatchMinutes: 30,  reward: { name: '아메리카노', icon: '☕', gain: 6  }, distance: '도보 3분' },
  { id: 2, name: 'GS25',      icon: '🏪', category: '편의점', dispatchMinutes: 20,  reward: { name: '삼각김밥',  icon: '🍙', gain: 3  }, distance: '도보 1분' },
  { id: 3, name: '동네 식당', icon: '🍽️', category: '식당',   dispatchMinutes: 60,  reward: { name: '정식 한상', icon: '🥘', gain: 12 }, distance: '도보 5분' },
  { id: 4, name: '이자카야',  icon: '🍺', category: '술집',   dispatchMinutes: 120, reward: { name: '사케 한 잔',icon: '🍶', gain: 16 }, distance: '도보 8분' },
  { id: 5, name: '베이커리',  icon: '🧁', category: '카페',   dispatchMinutes: 40,  reward: { name: '케이크',    icon: '🎂', gain: 7  }, distance: '도보 4분' },
  { id: 6, name: 'CU',        icon: '🏬', category: '편의점', dispatchMinutes: 20,  reward: { name: '도시락',    icon: '🍱', gain: 4  }, distance: '도보 2분' },
];

const SHOP_ITEMS: ShopItem[] = [
    { id: 'digest_1', name: '소화제',         icon: '💊', desc: '급여 1회 추가 (하루 3개 한도)', price: 30,  currency: 'coin', tag: '기본', tagColor: 'bg-yellow-100 text-yellow-800' },
    { id: 'digest_3', name: '소화제 3개팩',   icon: '💊', desc: '광고 보면 3개 즉시 지급',       price: 0,   currency: 'ad',   tag: '광고', tagColor: 'bg-emerald-100 text-emerald-800' },
    { id: 'dispatch', name: '파견 단축권',    icon: '⚡', desc: '파견 즉시 완료',                price: 50,  currency: 'coin', tag: '편의', tagColor: 'bg-blue-100 text-blue-800'    },
    { id: 'gacha',    name: '황금 뽑기',      icon: '🎰', desc: '희귀 아이템 확률 UP',           price: 100, currency: 'coin', tag: '인기', tagColor: 'bg-red-100 text-red-800'      },
    { id: 'exp2x',    name: 'EXP 2배 부스터', icon: '✨', desc: '오늘 하루 EXP 2배',            price: 0,   currency: 'ad',   tag: '무료', tagColor: 'bg-emerald-100 text-emerald-800' },
    { id: 'lucky',    name: '행운의 먹이',    icon: '🍀', desc: '랜덤 아이템 즉시 획득',         price: 0,   currency: 'ad',   tag: '무료', tagColor: 'bg-emerald-100 text-emerald-800' },
  ];

const GACHA_ITEMS = [
  { name: '전설의 코스',    icon: '🌟', gain: 50, rarity: '전설', color: 'from-yellow-400 to-amber-500'  },
  { name: '트러플 스테이크',icon: '🥩', gain: 35, rarity: '희귀', color: 'from-red-400 to-rose-500'      },
  { name: '오마카세',       icon: '🍣', gain: 30, rarity: '희귀', color: 'from-blue-400 to-indigo-500'   },
  { name: '샴페인',         icon: '🥂', gain: 25, rarity: '일반', color: 'from-purple-400 to-violet-500' },
  { name: '수제 버거',      icon: '🍔', gain: 20, rarity: '일반', color: 'from-orange-400 to-amber-400'  },
];

const DAILY_FEED_LIMIT = 5;
const COIN_DIGEST_PRICE = 30;

// ─────────────────────────────────────────────────────
// 메인 컴포넌트
// ─────────────────────────────────────────────────────
export default function StrangeLedger() {
  const startDate = useRef(new Date());

  const [activeTab, setActiveTab] = useState<'home' | 'play' | 'ledger' | 'shop'>('home');
  const [level, setLevel]         = useState(1);
  const [exp, setExp]             = useState(0);
  const [feedCount, setFeedCount] = useState(0);
  const [coins, setCoins]         = useState(0);
  const [isPremium, setIsPremium] = useState(false);
  const [exp2x, setExp2x]         = useState(false);

  const [dailyFeedCount, setDailyFeedCount]   = useState(0);
  const [digestCount, setDigestCount]         = useState(0);
  const [dailyDigestBuyCount, setDailyDigestBuyCount] = useState(0);
const DAILY_DIGEST_LIMIT = 3;
  const [showDigestModal, setShowDigestModal] = useState(false);
  const [pendingFeedItem, setPendingFeedItem] = useState<Item | null>(null);

  const [dailyScanCount, setDailyScanCount] = useState(0);
  const [totalReceipts, setTotalReceipts]   = useState(0);
  const [coinPopup, setCoinPopup]           = useState<string | null>(null);

  const [inventory, setInventory]   = useState<Item[]>([]);
  const [ledgerData, setLedgerData] = useState<Item[]>([]);

  const [isAnalyzing, setIsAnalyzing]   = useState(false);
  const [acquiredItem, setAcquiredItem] = useState<any | null>(null);
  const [isBagOpen, setIsBagOpen]       = useState(false);
  const [feedingItem, setFeedingItem]   = useState<string | null>(null);

  const [showEvoAd, setShowEvoAd]       = useState(false);
  const [isWatchingAd, setIsWatchingAd] = useState(false);

  const [showExchange, setShowExchange]     = useState(false);
  const [exchangeStep, setExchangeStep]     = useState<ExchangeStep>('select');
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);

  const [dispatch, setDispatch]                 = useState<Dispatch | null>(null);
  const [dispatchTimer, setDispatchTimer]       = useState(0);
  const [dispatchReturned, setDispatchReturned] = useState<Store | null>(null);

  const [showGacha, setShowGacha]     = useState(false);
  const [gachaResult, setGachaResult] = useState<typeof GACHA_ITEMS[0] | null>(null);
  const [isRolling, setIsRolling]     = useState(false);

  const [attendanceDays, setAttendanceDays] = useState<string[]>([]);
  const [showAttendance, setShowAttendance] = useState(false);
  const [todayChecked, setTodayChecked]     = useState(false);
  const [streakCount, setStreakCount]       = useState(0);

  const [selectedGoblinId, setSelectedGoblinId] = useState(1);
  const [showGoblinSelect, setShowGoblinSelect] = useState(false);
  const [isFirstVisit, setIsFirstVisit]         = useState(false);

  const [graduatedGoblins, setGraduatedGoblins] = useState<GraduatedGoblin[]>([]);
  const [showDex, setShowDex] = useState(false);
  const [dexTab, setDexTab]   = useState<'evo' | 'record' | 'badge'>('evo');

  const currentLevel = LEVELS[level - 1];
  const expPercent   = currentLevel.maxExp === Infinity ? 100 : Math.round((exp / currentLevel.maxExp) * 100);
  const totalSpend   = ledgerData.reduce((s, i) => s + i.price, 0);
  const daysSince    = Math.max(1, Math.ceil((Date.now() - startDate.current.getTime()) / 86400000));

  // ── useEffect
  useEffect(() => {
    const lastDate = localStorage.getItem('lastFeedDate');
    const today    = new Date().toDateString();
    if (lastDate !== today) {
      setDailyFeedCount(0);
      setDailyScanCount(0);
      setDailyDigestBuyCount(0);

      localStorage.setItem('lastFeedDate', today);
    }
  }, []);

  useEffect(() => {
    if (level < 5 && currentLevel.maxExp !== Infinity && exp >= currentLevel.maxExp && !showEvoAd) {
      setShowEvoAd(true);
    }
  }, [exp]);

  useEffect(() => {
    if (!dispatch) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((dispatch.endTime - Date.now()) / 1000));
      setDispatchTimer(remaining);
      if (remaining === 0) {
        clearInterval(interval);
        setDispatchReturned(dispatch.store);
        setDispatch(null);
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('🎒 깨비가 돌아왔어요!', {
            body: `${dispatch.store.name}에서 ${dispatch.store.reward.name} 가져왔어요!`,
            icon: '/goblin-1-lv1.png',
          });
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [dispatch]);

  useEffect(() => {
    const saved     = localStorage.getItem('attendanceDays');
    const savedDays = saved ? JSON.parse(saved) : [];
    const today     = new Date().toDateString();
    setAttendanceDays(savedDays);
    setTodayChecked(savedDays.includes(today));
    let streak = 0;
    const now = new Date();
    for (let i = 0; i < 30; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      if (savedDays.includes(d.toDateString())) streak++;
      else break;
    }
    setStreakCount(streak);
    if (!savedDays.includes(today)) {
      setTimeout(() => setShowAttendance(true), 1000);
    }
  }, []);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      setTimeout(() => Notification.requestPermission(), 3000);
    }
  }, []);

  useEffect(() => {
    const visited = localStorage.getItem('hasVisited');
    if (!visited) setIsFirstVisit(true);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('selectedGoblinId');
    if (saved) setSelectedGoblinId(Number(saved));
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('graduatedGoblins');
    if (saved) setGraduatedGoblins(JSON.parse(saved));
  }, []);

  // ── 헬퍼
  const showCoinPopup = (msg: string) => {
    setCoinPopup(msg);
    setTimeout(() => setCoinPopup(null), 2500);
  };

  // ── 핸들러
  const handleScan = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const base = ITEM_DB[Math.floor(Math.random() * ITEM_DB.length)];
      setAcquiredItem({ ...base });
      setIsAnalyzing(false);
    }, 1500);
  };

  const collectItem = () => {
    if (!acquiredItem) return;
    const randomCoin = Math.floor(Math.random() * 20) + 1;
    setCoins(prev => prev + randomCoin);
    const newScanCount = dailyScanCount + 1;
    setDailyScanCount(newScanCount);
    if (totalReceipts === 0) {
      setCoins(prev => prev + 50);
      showCoinPopup('🎉 첫 스캔 보너스 +50🪙');
    } else if (newScanCount === 3) {
      setCoins(prev => prev + 20);
      showCoinPopup('🔥 오늘 3장 스캔! +20🪙');
    } else {
      showCoinPopup(`🧾 +${randomCoin}🪙 획득!`);
    }
    const newItem: Item = {
      ...acquiredItem,
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }),
    };
    setInventory(prev  => [newItem, ...prev]);
    setLedgerData(prev => [newItem, ...prev]);
    setTotalReceipts(prev => prev + 1);
    setAcquiredItem(null);
  };

  const executeFeed = (item: Item) => {
    setFeedingItem(item.icon);
    setIsBagOpen(false);
    setDailyFeedCount(prev => prev + 1);
    setFeedCount(prev => prev + 1);
    setTimeout(() => {
      setInventory(prev => prev.filter(i => i.id !== item.id));
      setExp(prev => prev + (exp2x ? item.gain * 2 : item.gain));
      setFeedingItem(null);
    }, 800);
  };

  const handleFeed = (item: Item) => {
    if (!isPremium && dailyFeedCount >= DAILY_FEED_LIMIT) {
      if (digestCount > 0) {
        setDigestCount(prev => prev - 1);
        executeFeed(item);
      } else {
        setPendingFeedItem(item);
        setShowDigestModal(true);
      }
      return;
    }
    executeFeed(item);
  };

  const handleWatchAdForDigest = () => {
    setIsWatchingAd(true);
    setTimeout(() => {
      setIsWatchingAd(false);
      setShowDigestModal(false);
      if (pendingFeedItem) { executeFeed(pendingFeedItem); setPendingFeedItem(null); }
    }, 2000);
  };

  const handleBuyDigest = () => {
    if (coins < COIN_DIGEST_PRICE) return;
    setCoins(prev => prev - COIN_DIGEST_PRICE);
    setShowDigestModal(false);
    if (pendingFeedItem) { executeFeed(pendingFeedItem); setPendingFeedItem(null); }
  };

  const handleEvoAdComplete = () => {
    setIsWatchingAd(true);
    setTimeout(() => {
      setIsWatchingAd(false);
      setShowEvoAd(false);
      if (level < 5) { setLevel(prev => prev + 1); setExp(0); }
      else { setShowExchange(true); setExchangeStep('select'); }
    }, 2000);
  };

  const handleDispatch = (store: Store) => {
    if (dispatch) return;
    const now = Date.now();
    setDispatch({ store, startTime: now, endTime: now + store.dispatchMinutes * 60 * 1000 });
    setDispatchTimer(store.dispatchMinutes * 60);
  };

  const handleSpeedUp = () => {
    if (!dispatch) return;
    setDispatch(prev => prev ? { ...prev, endTime: Math.max(Date.now() + 3000, prev.endTime - 30 * 60 * 1000) } : null);
  };

  const collectDispatchItem = () => {
    if (!dispatchReturned) return;
    const { reward } = dispatchReturned;
    const newItem: Item = {
      id: Date.now(), name: reward.name, icon: reward.icon, gain: reward.gain,
      price: 0, category: dispatchReturned.category,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }),
    };
    setInventory(prev => [newItem, ...prev]);
    setDispatchReturned(null);
  };

  const handleShopBuy = (item: ShopItem) => {
    if (item.currency === 'coin') {
      if (coins < item.price) { showCoinPopup('코인이 부족해요!'); return; }
      setCoins(prev => prev - item.price);
      if (item.id === 'digest_1') {
        if (dailyDigestBuyCount >= DAILY_DIGEST_LIMIT) {
          showCoinPopup('오늘 소화제 구매 한도예요! (하루 3개)');
          return;
        }
        setDigestCount(prev => prev + 1);
        setDailyDigestBuyCount(prev => prev + 1);
        showCoinPopup(`💊 소화제 1개 획득! (오늘 ${dailyDigestBuyCount + 1}/${DAILY_DIGEST_LIMIT}개)`);
      }
      if (item.id === 'dispatch' && dispatch) {
        setDispatch(prev => prev ? { ...prev, endTime: Date.now() + 1000 } : null);
        showCoinPopup('⚡ 파견 즉시 완료!');
      }
      if (item.id === 'gacha') { setShowGacha(true); rollGacha(); }
    }
    if (item.currency === 'ad') {
      setIsWatchingAd(true);
      setTimeout(() => {
        setIsWatchingAd(false);
        if (item.id === 'digest_3') {
          setDigestCount(prev => prev + 3);
          showCoinPopup('💊 소화제 3개 획득!');
        }
        if (item.id === 'exp2x') { setExp2x(true); showCoinPopup('✨ EXP 2배 부스터 ON!'); }
        if (item.id === 'lucky') {
          const random = ITEM_DB[Math.floor(Math.random() * ITEM_DB.length)];
          const newItem: Item = {
            id: Date.now(), name: random.name, icon: random.icon,
            gain: random.gain, price: 0, category: random.category,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            date: new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }),
          };
          setInventory(prev => [newItem, ...prev]);
          showCoinPopup(`🍀 ${random.icon} ${random.name} 획득!`);
        }
      }, 2000);
    }
  };

  const rollGacha = () => {
    setIsRolling(true);
    setGachaResult(null);
    setTimeout(() => {
      const weights = [5, 15, 20, 30, 30];
      const rand = Math.random() * 100;
      let cumulative = 0;
      let result = GACHA_ITEMS[GACHA_ITEMS.length - 1];
      for (let i = 0; i < GACHA_ITEMS.length; i++) {
        cumulative += weights[i];
        if (rand < cumulative) { result = GACHA_ITEMS[i]; break; }
      }
      setGachaResult(result);
      setIsRolling(false);
      const newItem: Item = {
        id: Date.now(), name: result.name, icon: result.icon,
        gain: result.gain, price: 0, category: '뽑기',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }),
      };
      setInventory(prev => [newItem, ...prev]);
    }, 2000);
  };

  const handleAttendance = () => {
    const today = new Date().toDateString();
    if (todayChecked) return;
    const newDays   = [...attendanceDays, today];
    const newStreak = streakCount + 1;
    setAttendanceDays(newDays);
    setTodayChecked(true);
    setStreakCount(newStreak);
    localStorage.setItem('attendanceDays', JSON.stringify(newDays));
    if (newStreak >= 30)      { setCoins(prev => prev + 100); showCoinPopup('👑 30일 연속! +100🪙'); }
    else if (newStreak === 7) { setCoins(prev => prev + 30);  setDigestCount(prev => prev + 3); showCoinPopup('🎉 7일 연속! +30🪙 +💊×3'); }
    else if (newStreak === 3) { setCoins(prev => prev + 10);  setDigestCount(prev => prev + 1); showCoinPopup('🔥 3일 연속! +10🪙 +💊'); }
    else                      { setCoins(prev => prev + 5);   showCoinPopup(`📅 ${newStreak}일 연속 출석! +5🪙`); }
    setShowAttendance(false);
  };

  const handleFirstSelect = (goblinId: number) => {
    setSelectedGoblinId(goblinId);
    setIsFirstVisit(false);
    localStorage.setItem('hasVisited', 'true');
    localStorage.setItem('selectedGoblinId', String(goblinId));
  };

  const handleNewCycle = () => {
    const record: GraduatedGoblin = {
      id: Date.now(),
      name: currentLevel.name,
      feedCount,
      totalSpend,
      days: daysSince,
      rewardName: selectedReward?.name ?? '',
      graduatedAt: new Date().toLocaleDateString('ko-KR'),
    };
    const newRecords = [...graduatedGoblins, record];
    setGraduatedGoblins(newRecords);
    localStorage.setItem('graduatedGoblins', JSON.stringify(newRecords));
    setShowExchange(false);
    setLevel(1); setExp(0); setFeedCount(0);
    setExchangeStep('select'); setSelectedReward(null);
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // ─────────────────────────────────────────────────────
  // 렌더
  // ─────────────────────────────────────────────────────
  return (
    <main className="flex min-h-screen flex-col bg-[#fdf8f3] text-[#4e342e]">

      {/* 코인 토스트 */}
      <AnimatePresence>
        {coinPopup && (
          <motion.div
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[200] bg-[#4e342e] text-white font-black text-sm px-6 py-3 rounded-full shadow-xl whitespace-nowrap"
          >
            {coinPopup}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 상단 바 */}
      <div className="sticky top-0 z-40 px-4 py-3 flex justify-between items-center bg-[#fdf8f3]/90 backdrop-blur-md">
        <div className="flex gap-2 flex-wrap">
          <Pill emoji="🪙" value={coins.toLocaleString()} />
          <div className={`bg-white px-3 py-1.5 rounded-full border flex items-center gap-1.5 shadow-sm ${digestCount === 0 && !isPremium ? 'border-red-200 bg-red-50' : 'border-[#ede0d4]'}`}>
            <span>💊</span>
            <span className={`font-black text-xs ${digestCount === 0 && !isPremium ? 'text-red-400' : ''}`}>
              {isPremium ? '∞' : digestCount}
            </span>
          </div>
          {exp2x && (
            <div className="bg-yellow-100 px-3 py-1.5 rounded-full border border-yellow-200 flex items-center gap-1">
              <span className="text-xs">✨</span>
              <span className="font-black text-xs text-yellow-700">2배</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAttendance(true)}
            className={`px-3 py-1.5 rounded-full border flex items-center gap-1.5 shadow-sm text-xs font-black transition-all
              ${todayChecked ? 'bg-blue-50 border-blue-200 text-blue-500' : 'bg-amber-50 border-amber-200 text-amber-600 animate-pulse'}`}
          >
            📅 {todayChecked ? `${streakCount}일째 🔥` : '출석!'}
          </button>
          <Settings className="text-[#a89085]" size={20} />
        </div>
      </div>

      <AnimatePresence mode="wait">

        {/* ────── HOME ────── */}
        {activeTab === 'home' && (
          <motion.div key="home"
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col items-center px-6 pt-2 pb-32 overflow-y-auto"
          >
            <h2 className="text-[#8d6e63] font-black text-sm mb-4 uppercase tracking-[0.2em]">성장 화면</h2>

            <div className="relative w-full aspect-[4/5] bg-[#e7dcd3] rounded-[56px] shadow-inner flex flex-col items-center p-8 border-[10px] border-white/40 overflow-hidden">
              <div className="z-10 text-center mb-4 w-full">
                <h3 className="text-2xl font-black mb-1">Lv.{level} {currentLevel.name}</h3>
                <div className="relative w-44 h-8 bg-[#3e2723]/15 rounded-full overflow-hidden border-2 border-[#4e342e]/10 p-0.5 mx-auto">
                  <motion.div className="h-full bg-[#ffca28] rounded-full"
                    animate={{ width: `${Math.min(expPercent, 100)}%` }}
                    transition={{ type: 'spring', stiffness: 50 }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white drop-shadow-md">
                    {level === 5 ? 'MAX' : `${exp} / ${currentLevel.maxExp} EXP`}
                  </span>
                </div>
                <div className="flex items-center justify-center gap-1 mt-2">
                  {Array.from({ length: DAILY_FEED_LIMIT }).map((_, i) => (
                    <div key={i} className={`w-4 h-4 rounded-full border-2 border-[#4e342e]/20 ${i < dailyFeedCount ? 'bg-[#ffca28]' : 'bg-white/40'}`} />
                  ))}
                  <span className="text-[9px] text-[#8d6e63] font-black ml-1">
                    {isPremium ? '무제한' : `오늘 ${dailyFeedCount}/${DAILY_FEED_LIMIT}`}
                  </span>
                </div>
                <button
                  onClick={() => setShowGoblinSelect(true)}
                  className="mt-2 bg-white/20 text-white text-xs font-black px-4 py-1.5 rounded-full"
                >
                  🎭 깨비 바꾸기
                </button>
                {level === 5 && (
                  <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }}
                    onClick={() => { setShowExchange(true); setExchangeStep('select'); }}
                    className="mt-2 bg-amber-400 text-white font-black text-xs px-5 py-2 rounded-full"
                  >
                    👴 망태기 할아버지한테 보내기
                  </motion.button>
                )}
              </div>

              <div className="flex-1 flex items-center justify-center relative">
                <AnimatePresence>
                  {feedingItem && (
                    <motion.div
                      initial={{ y: 250, scale: 0.2, opacity: 0 }}
                      animate={{ y: 0, scale: 2.5, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className="absolute z-30 text-7xl"
                    >{feedingItem}</motion.div>
                  )}
                </AnimatePresence>
                <motion.div
                  animate={feedingItem ? { scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] } : { y: [0, -10, 0] }}
                  transition={{ duration: feedingItem ? 0.5 : 3, repeat: feedingItem ? 0 : Infinity }}
                >
                  <GoblinImage level={level} goblinId={selectedGoblinId} />
                </motion.div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3 w-full mt-6 px-1">
              <MenuButton icon="🍱" label="먹이주기" color="bg-[#ff8a65]" onClick={() => setIsBagOpen(true)} count={inventory.length} />
              <MenuButton icon="⚽" label="놀아주기" color="bg-[#64b5f6]" onClick={() => setActiveTab('play')} />
              <MenuButton icon="🏪" label="상점"     color="bg-[#81c784]" onClick={() => setActiveTab('shop')} />
              <MenuButton icon="📖" label="도감"     color="bg-[#ffb74d]" onClick={() => setShowDex(true)} />
            </div>

            <SponsorBanner />
          </motion.div>
        )}

        {/* ────── PLAY ────── */}
        {activeTab === 'play' && (
          <motion.div key="play"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="flex-1 flex flex-col px-6 pt-2 pb-32 overflow-y-auto"
          >
            <div className="flex items-center gap-3 mb-4">
              <button onClick={() => setActiveTab('home')}
                className="w-8 h-8 bg-white rounded-full border border-[#ede0d4] flex items-center justify-center text-sm">←</button>
              <h2 className="text-[#8d6e63] font-black text-sm uppercase tracking-[0.2em]">놀아주기</h2>
            </div>

            <AnimatePresence>
              {dispatchReturned && (
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-4 flex items-center gap-3">
                  <div className="text-3xl">{dispatchReturned.reward.icon}</div>
                  <div className="flex-1">
                    <p className="font-black text-sm text-amber-800">깨비가 돌아왔어요!</p>
                    <p className="text-xs text-amber-600">{dispatchReturned.name}에서 {dispatchReturned.reward.name} 획득</p>
                  </div>
                  <button onClick={collectDispatchItem}
                    className="bg-amber-400 text-white font-black text-xs px-4 py-2 rounded-full">수집</button>
                </motion.div>
              )}
            </AnimatePresence>

            {dispatch && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="bg-blue-50 border border-blue-200 rounded-2xl p-5 mb-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{dispatch.store.icon}</span>
                    <div>
                      <p className="font-black text-sm text-blue-800">{dispatch.store.name} 파견 중</p>
                      <p className="text-xs text-blue-500">{dispatch.store.reward.icon} {dispatch.store.reward.name} 가져오는 중...</p>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="font-black text-xl text-blue-700">{formatTimer(dispatchTimer)}</p>
                    <p className="text-[9px] text-blue-400">남은 시간</p>
                  </div>
                </div>
                <div className="w-full h-2 bg-blue-100 rounded-full overflow-hidden mb-3">
                  <div className="h-full bg-blue-400 rounded-full transition-all"
                    style={{ width: `${Math.max(0, 100 - (dispatchTimer / (dispatch.store.dispatchMinutes * 60)) * 100)}%` }} />
                </div>
                <button onClick={handleSpeedUp}
                  className="w-full bg-white border border-blue-200 text-blue-600 font-black text-xs py-2 rounded-xl">
                  📺 광고 보고 30분 단축
                </button>
              </motion.div>
            )}

            <div className="flex items-center gap-2 mb-3">
              <MapPin size={14} className="text-[#a89085]" />
              <span className="text-sm font-black text-[#8d6e63]">근처 매장</span>
              <span className="text-xs text-[#a89085]">· 영수증 없이 아이템 획득</span>
            </div>

            <div className="space-y-3">
              {STORES.map(store => {
                const isDispatching = dispatch?.store.id === store.id;
                const isLocked      = !!dispatch && !isDispatching;
                return (
                  <motion.div key={store.id}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className={`bg-white rounded-2xl border p-4 flex items-center gap-3 ${isLocked ? 'opacity-40' : 'border-[#ede0d4]'}`}
                  >
                    <div className="w-12 h-12 bg-[#fdf8f3] rounded-2xl flex items-center justify-center text-2xl border border-[#ede0d4] flex-shrink-0">
                      {store.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-sm">{store.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-[#a89085]">📍 {store.distance}</span>
                        <span className="text-[10px] text-[#a89085]">⏱ {store.dispatchMinutes}분</span>
                      </div>
                      <p className="text-[10px] text-[#3182f6] font-black mt-1">
                        {store.reward.icon} {store.reward.name} +{store.reward.gain} EXP
                      </p>
                    </div>
                    {isDispatching ? (
                      <div className="bg-blue-100 text-blue-600 font-black text-[10px] px-3 py-2 rounded-xl text-center">
                        파견중<br/>{formatTimer(dispatchTimer)}
                      </div>
                    ) : (
                      <button onClick={() => handleDispatch(store)} disabled={isLocked}
                        className="bg-[#64b5f6] text-white font-black text-xs px-4 py-2 rounded-xl disabled:opacity-40 flex-shrink-0">
                        파견
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-4 bg-[#fdf8f3] rounded-2xl p-4 text-center">
              <p className="text-xs text-[#a89085] font-bold">
                💡 파견 아이템 EXP는 영수증의 60% 수준이에요<br/>영수증 스캔이 더 이득이에요!
              </p>
            </div>
          </motion.div>
        )}

        {/* ────── SHOP ────── */}
        {activeTab === 'shop' && (
          <motion.div key="shop"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="flex-1 flex flex-col px-6 pt-2 pb-32 overflow-y-auto"
          >
            <div className="flex items-center gap-3 mb-2">
              <button onClick={() => setActiveTab('home')}
                className="w-8 h-8 bg-white rounded-full border border-[#ede0d4] flex items-center justify-center text-sm">←</button>
              <h2 className="text-[#8d6e63] font-black text-sm uppercase tracking-[0.2em]">상점</h2>
            </div>
            <p className="text-center text-xs text-[#a89085] font-bold mb-4">보유 코인 🪙 {coins.toLocaleString()}</p>

            <div className="mb-4">
              <p className="text-xs font-black text-[#8d6e63] mb-2">📺 광고 보고 무료</p>
              <div className="grid grid-cols-2 gap-3">
                {SHOP_ITEMS.filter(i => i.currency === 'ad').map(item => (
                  <ShopCard key={item.id} item={item} onBuy={() => handleShopBuy(item)} isWatching={isWatchingAd} />
                ))}
              </div>
            </div>

            <div className="mb-4">
              <p className="text-xs font-black text-[#8d6e63] mb-2">🪙 코인으로 구매</p>
              <div className="grid grid-cols-2 gap-3">
                {SHOP_ITEMS.filter(i => i.currency === 'coin').map(item => (
                  <ShopCard key={item.id} item={item} onBuy={() => handleShopBuy(item)} disabled={coins < item.price} />
                ))}
              </div>
            </div>

            <div className="bg-[#fdf8f3] border border-[#ede0d4] rounded-2xl p-4">
              <p className="font-black text-sm text-[#4e342e] mb-3">🪙 코인 얻는 방법</p>
              <div className="space-y-2">
                {[
                  { icon: '🧾', text: '영수증 스캔 → 랜덤 1~20코인' },
                  { icon: '🎉', text: '첫 스캔 보너스 → +50코인'    },
                  { icon: '🔥', text: '하루 3장 스캔 → +20코인'     },
                  { icon: '📅', text: '출석 체크 → +5~30코인'       },
                ].map(row => (
                  <div key={row.text} className="flex items-center gap-2 bg-white rounded-xl px-3 py-2">
                    <span className="text-sm">{row.icon}</span>
                    <span className="text-xs text-[#8d6e63] font-bold">{row.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ────── LEDGER ────── */}
        {activeTab === 'ledger' && (
          <motion.div key="ledger"
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
            className="flex-1 flex flex-col px-6 pt-2 pb-32 overflow-y-auto"
          >
            <h2 className="text-[#8d6e63] font-black text-sm mb-4 uppercase tracking-[0.2em] text-center">가계부</h2>
            <div className="bg-white rounded-[32px] p-6 border border-[#ede0d4] mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[#a89085] font-bold text-sm">이번 달 총 소비</span>
                <Calendar size={18} className="text-[#a89085]" />
              </div>
              <h4 className="text-3xl font-black">₩{totalSpend.toLocaleString()}</h4>
              <p className="text-xs text-[#a89085] mt-1">영수증 {totalReceipts}장 스캔</p>
            </div>
            <div className="space-y-3">
              <h5 className="font-black text-sm text-[#8d6e63] px-2 flex items-center gap-2">
                <TrendingUp size={16} /> 최근 내역
              </h5>
              {ledgerData.length === 0 ? (
                <div className="bg-white/50 rounded-[32px] border-2 border-dashed border-[#ede0d4] py-16 text-center text-[#a89085] font-bold">
                  영수증을 찍으면 <br /> 자동으로 기록돼요!
                </div>
              ) : (
                ledgerData.map(item => (
                  <motion.div key={item.id}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-4 rounded-[24px] border border-[#ede0d4] flex justify-between items-center"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 bg-[#fdf8f3] rounded-2xl flex items-center justify-center text-2xl">{item.icon}</div>
                      <div>
                        <p className="font-black text-sm">{item.name}</p>
                        <p className="text-[10px] text-[#a89085]">{item.date} · {item.timestamp}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-sm text-green-500">무료 획득</p>
                      <p className="text-[9px] font-black text-[#81c784]">+{item.gain} EXP{exp2x ? ' ×2' : ''}</p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ────── 하단 탭 바 ────── */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-[#ede0d4] z-40"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="flex justify-around items-center h-20 px-6">
          <button onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'home' ? 'text-[#3182f6]' : 'text-[#a89085]'}`}>
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl transition-all ${activeTab === 'home' ? 'bg-blue-50' : 'bg-transparent'}`}>👾</div>
            <span className="text-[10px] font-black">도깨비 키우기</span>
          </button>

          <div className="flex flex-col items-center gap-1 -translate-y-5">
            <button onClick={handleScan} disabled={isAnalyzing}
              className="w-16 h-16 bg-[#3182f6] text-white rounded-[24px] shadow-2xl shadow-blue-200 flex items-center justify-center active:scale-95 transition-all disabled:opacity-50">
              {isAnalyzing ? <Loader2 className="animate-spin" size={28} /> : <Camera size={28} strokeWidth={2.5} />}
            </button>
            <span className="text-[10px] font-black text-[#3182f6]">영수증 찍기</span>
          </div>

          <button onClick={() => setActiveTab('ledger')}
            className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'ledger' ? 'text-[#3182f6]' : 'text-[#a89085]'}`}>
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl transition-all ${activeTab === 'ledger' ? 'bg-blue-50' : 'bg-transparent'}`}>📒</div>
            <span className="text-[10px] font-black">가계부</span>
          </button>
        </div>
      </nav>

      {/* ────── 아이템 획득 카드 ────── */}
      <AnimatePresence>
        {acquiredItem && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#4e342e]/90 backdrop-blur-xl flex items-center justify-center p-8"
          >
            <motion.div
              initial={{ scale: 0.5, y: 100 }} animate={{ scale: 1, y: 0 }}
              onClick={collectItem}
              className="w-full max-w-sm bg-white rounded-[48px] p-10 flex flex-col items-center text-center cursor-pointer border-[12px] border-white"
            >
              <p className="text-[#3182f6] font-black text-sm mb-6">영수증 인증 완료!</p>
              <div className="w-36 h-36 bg-[#fdf8f3] rounded-full flex items-center justify-center text-7xl mb-6 border-4 border-[#ede0d4]">
                {acquiredItem.icon}
              </div>
              <h4 className="text-2xl font-black mb-2">{acquiredItem.name}</h4>
              <p className="text-[#81c784] font-black text-sm mb-2">+{acquiredItem.gain} EXP</p>
              <p className="text-[#a89085] text-xs mb-6">🪙 코인도 랜덤으로 지급돼요!</p>
              <div className="bg-[#fdf8f3] px-6 py-2 rounded-full font-black text-[#3182f6] text-xs">탭하여 수집하기</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ────── 도감 모달 ────── */}
      <AnimatePresence>
        {showDex && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[115] bg-[#fdf8f3] flex flex-col"
          >
            <div className="bg-[#3d2b1f] px-4 pt-12 pb-0">
              <div className="flex items-center justify-between mb-3">
                <button onClick={() => setShowDex(false)}
                  className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-white text-sm">←</button>
                <h2 className="text-white font-black text-lg">도감</h2>
                <span className="text-xs text-amber-200 bg-white/10 px-3 py-1 rounded-full">
                  졸업 {graduatedGoblins.length}마리
                </span>
              </div>
              <div className="flex gap-1">
                {(['evo', 'record', 'badge'] as const).map((key) => (
                  <button key={key} onClick={() => setDexTab(key)}
                    className={`flex-1 py-2 text-xs font-black rounded-t-xl transition-all ${dexTab === key ? 'bg-[#fdf8f3] text-[#3d2b1f]' : 'text-amber-300'}`}>
                    {key === 'evo' ? '진화 트리' : key === 'record' ? '졸업 기록' : '소비 뱃지'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {dexTab === 'evo' && (
                <div className="space-y-4">
                  <p className="text-xs text-[#a89085] text-center">현재 Lv.{level} · 레벨업할수록 해금돼요</p>
                  {LEVELS.map((lv, i) => {
                    const isUnlocked = level >= lv.lv;
                    const isCurrent  = level === lv.lv;
                    return (
                      <motion.div key={lv.lv}
                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className={`bg-white rounded-2xl border p-4 flex items-center gap-4 ${isCurrent ? 'border-[#3182f6] shadow-md' : isUnlocked ? 'border-[#ede0d4]' : 'border-[#ede0d4] opacity-40'}`}
                      >
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 ${isUnlocked ? 'bg-[#fdf8f3]' : 'bg-gray-100'}`}>
                          {isUnlocked
                            ? <img src={`/goblin-${selectedGoblinId}-lv${lv.lv}.png`} alt={lv.name} className="w-14 h-14 object-contain" />
                            : <span className="text-2xl">❓</span>
                          }
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-xs font-black px-2 py-0.5 rounded-full ${isCurrent ? 'bg-blue-100 text-blue-700' : isUnlocked ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                              Lv.{lv.lv}
                            </span>
                            {isCurrent && <span className="text-xs text-[#3182f6] font-black">현재</span>}
                          </div>
                          <p className={`font-black text-sm ${isUnlocked ? 'text-[#4e342e]' : 'text-gray-400'}`}>
                            {isUnlocked ? lv.name : '???'}
                          </p>
                          <p className="text-xs text-[#a89085] mt-1">
                            {lv.maxExp === Infinity ? '최종 진화 · 교환 가능' : `목표 EXP: ${lv.maxExp}`}
                          </p>
                        </div>
                        {isCurrent && (
                          <div className="text-right">
                            <p className="text-xs font-black text-[#3182f6]">{exp}</p>
                            <p className="text-[9px] text-[#a89085]">/ {lv.maxExp === Infinity ? 'MAX' : lv.maxExp}</p>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {dexTab === 'record' && (
                <div className="space-y-3">
                  {graduatedGoblins.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-dashed border-[#ede0d4] py-20 text-center">
                      <div className="text-5xl mb-3">👴</div>
                      <p className="text-[#a89085] font-bold text-sm">아직 졸업한 깨비가 없어요</p>
                      <p className="text-[#c0b0a0] text-xs mt-1">Lv.5 달성 후 망태기에 보내면 기록돼요</p>
                    </div>
                  ) : (
                    graduatedGoblins.map((g, i) => (
                      <motion.div key={g.id}
                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className="bg-white rounded-2xl border border-[#ede0d4] p-4"
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-2xl">👑</div>
                          <div>
                            <p className="font-black text-sm text-[#4e342e]">Lv.5 {g.name}</p>
                            <p className="text-xs text-[#a89085]">{g.graduatedAt} 졸업</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { label: '함께한 날', value: `${g.days}일` },
                            { label: '먹이기',    value: `${g.feedCount}회` },
                            { label: '총 소비',   value: `₩${Math.round(g.totalSpend/1000)}k` },
                          ].map(item => (
                            <div key={item.label} className="bg-[#fdf8f3] rounded-xl p-2 text-center">
                              <p className="text-xs font-black text-[#4e342e]">{item.value}</p>
                              <p className="text-[9px] text-[#a89085] mt-0.5">{item.label}</p>
                            </div>
                          ))}
                        </div>
                        {g.rewardName && (
                          <div className="mt-2 bg-blue-50 rounded-xl px-3 py-2 text-center">
                            <p className="text-xs text-blue-600 font-black">🎁 {g.rewardName} 교환</p>
                          </div>
                        )}
                      </motion.div>
                    ))
                  )}
                </div>
              )}

              {dexTab === 'badge' && (
                <div>
                  <p className="text-xs text-[#a89085] text-center mb-4">영수증을 찍을수록 뱃지가 해금돼요</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'first_scan',   name: '첫 영수증',    icon: '📄', earned: totalReceipts >= 1,   condition: '영수증 1장'     },
                      { id: 'scan_10',      name: '영수증 수집가', icon: '🗂️', earned: totalReceipts >= 10,  condition: '영수증 10장'    },
                      { id: 'feeder_20',    name: '깨비 집사',    icon: '🍖', earned: feedCount >= 20,       condition: '먹이기 20회'   },
                      { id: 'streak_7',     name: '7일 개근',     icon: '🔥', earned: streakCount >= 7,     condition: '7일 연속 출석' },
                      { id: 'streak_30',    name: '한달 개근',    icon: '👑', earned: streakCount >= 30,    condition: '30일 연속 출석'},
                      { id: 'graduate',     name: '첫 졸업',      icon: '🎓', earned: graduatedGoblins.length >= 1, condition: 'Lv.5 달성' },
                    ].map((badge, i) => (
                      <motion.div key={badge.id}
                        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className={`bg-white rounded-2xl border p-4 flex flex-col items-center text-center gap-2 ${badge.earned ? 'border-[#ede0d4]' : 'border-[#ede0d4] opacity-40 grayscale'}`}
                      >
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl ${badge.earned ? 'bg-amber-50' : 'bg-gray-50'}`}>
                          {badge.icon}
                        </div>
                        <p className="font-black text-sm text-[#4e342e]">{badge.name}</p>
                        <p className="text-[10px] text-[#a89085]">{badge.condition}</p>
                        <span className={`text-[9px] font-black px-3 py-1 rounded-full ${badge.earned ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                          {badge.earned ? '✓ 획득' : '미달성'}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ────── 첫 방문 온보딩 ────── */}
      <AnimatePresence>
        {isFirstVisit && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="fixed inset-0 z-[150] bg-[#2d1a0e] flex flex-col items-center justify-center p-6"
          >
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="text-center mb-8">
              <h1 className="text-3xl font-black text-white mb-2">이상한 가계부</h1>
              <p className="text-amber-200/70 text-sm font-bold">함께할 도깨비를 골라봐요</p>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="w-full max-w-sm">
              <div className="grid grid-cols-3 gap-4 mb-6">
                {GOBLINS.map((goblin, i) => (
                  <motion.button key={goblin.id}
                    initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    onClick={() => setSelectedGoblinId(goblin.id)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all active:scale-95
                      ${selectedGoblinId === goblin.id ? 'border-amber-400 bg-amber-400/20' : 'border-white/10 bg-white/5'}`}
                  >
                    <img src={`/goblin-${goblin.id}-lv1.png`} alt={goblin.name} className="w-20 h-20 object-contain drop-shadow-lg" />
                    <span className="text-xs font-black text-white">{goblin.name}</span>
                    {selectedGoblinId === goblin.id && (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                        className="text-[9px] bg-amber-400 text-amber-900 px-2 py-0.5 rounded-full font-black">선택!</motion.span>
                    )}
                  </motion.button>
                ))}
              </div>

              <motion.div key={selectedGoblinId} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="bg-white/10 rounded-2xl p-4 text-center mb-6">
                <p className="text-amber-200 text-sm font-black mb-1">
                  {GOBLINS.find(g => g.id === selectedGoblinId)?.name}
                </p>
                <p className="text-white/50 text-xs">영수증을 찍어서 키워봐요!</p>
              </motion.div>

              <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
                onClick={() => handleFirstSelect(selectedGoblinId)}
                className="w-full bg-amber-400 text-amber-900 font-black py-4 rounded-[20px] text-base active:scale-95 transition-all">
                {GOBLINS.find(g => g.id === selectedGoblinId)?.name}(와)과 시작하기! 🎉
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ────── 캐릭터 선택 모달 ────── */}
      <AnimatePresence>
        {showGoblinSelect && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/70 flex items-end justify-center p-6"
            onClick={() => setShowGoblinSelect(false)}
          >
            <motion.div initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 120 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-[40px] w-full max-w-sm p-8"
            >
              <h3 className="text-xl font-black text-[#4e342e] text-center mb-2">내 깨비 고르기</h3>
              <p className="text-xs text-[#a89085] text-center mb-6">한 번 선택하면 레벨업까지 함께해요</p>
              <div className="grid grid-cols-3 gap-4">
                {GOBLINS.map(goblin => (
                  <button key={goblin.id}
                    onClick={() => { setSelectedGoblinId(goblin.id); setShowGoblinSelect(false); }}
                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all active:scale-95
                      ${selectedGoblinId === goblin.id ? 'border-[#3182f6] bg-blue-50' : 'border-[#ede0d4] bg-[#fdf8f3]'}`}
                  >
                    <img src={`/goblin-${goblin.id}-lv1.png`} alt={goblin.name} className="w-16 h-16 object-contain" />
                    <span className="text-[10px] font-black text-[#4e342e] text-center">{goblin.name}</span>
                    {selectedGoblinId === goblin.id && (
                      <span className="text-[9px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-black">선택중</span>
                    )}
                  </button>
                ))}
              </div>
              <button onClick={() => setShowGoblinSelect(false)}
                className="w-full mt-6 text-[#a89085] font-bold py-2 text-xs">닫기</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ────── 출석 체크 모달 ────── */}
      <AnimatePresence>
        {showAttendance && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/60 flex items-end justify-center p-6"
            onClick={() => setShowAttendance(false)}
          >
            <motion.div initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 120 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-[40px] w-full max-w-sm p-8"
            >
              <div className="text-center mb-6">
                <motion.div animate={{ rotate: [0, -10, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }}
                  className="text-5xl mb-3 inline-block">📅</motion.div>
                <h3 className="text-xl font-black text-[#4e342e]">
                  {streakCount > 0 ? `${streakCount}일 연속 출석 중!` : '오늘도 왔군요!'}
                </h3>
                <p className="text-[#8d6e63] text-sm font-bold mt-1">출석 체크하고 보상 받아요 🎁</p>
              </div>

              <div className="bg-[#fdf8f3] rounded-2xl p-4 mb-5">
                <p className="text-xs font-black text-[#8d6e63] mb-3 text-center">이번 주 출석 현황</p>
                <div className="grid grid-cols-7 gap-1">
                  {['월','화','수','목','금','토','일'].map(d => (
                    <div key={d} className="text-center text-[9px] text-[#a89085] font-bold mb-1">{d}</div>
                  ))}
                  {Array.from({ length: 7 }).map((_, i) => {
                    const now    = new Date();
                    const day    = now.getDay();
                    const monday = new Date(now);
                    monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1));
                    const target = new Date(monday);
                    target.setDate(monday.getDate() + i);
                    const isChecked = attendanceDays.includes(target.toDateString());
                    const isToday   = target.toDateString() === now.toDateString();
                    const isFuture  = target > now && !isToday;
                    return (
                      <div key={i} className={`aspect-square rounded-xl flex items-center justify-center text-xs font-black transition-all
                        ${isChecked ? 'bg-[#3182f6] text-white shadow-md' :
                          isToday   ? 'bg-blue-100 text-blue-600 border-2 border-blue-300' :
                          isFuture  ? 'bg-white text-[#d0c0b0] border border-[#ede0d4]' :
                                      'bg-gray-100 text-gray-300'}`}
                      >
                        {isChecked ? '✓' : target.getDate()}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 mb-6">
                {[
                  { day: 1,  label: '매일', reward: '+5🪙'         },
                  { day: 3,  label: '3일',  reward: '+10🪙\n+💊'   },
                  { day: 7,  label: '7일',  reward: '+30🪙\n+💊×3' },
                  { day: 30, label: '30일', reward: '+100🪙'        },
                ].map(item => {
                  const done = streakCount >= item.day;
                  return (
                    <div key={item.day}
                      className={`rounded-xl p-2 text-center border transition-all ${done ? 'bg-blue-50 border-blue-200' : 'bg-[#fdf8f3] border-[#ede0d4]'}`}>
                      <p className={`text-[10px] font-black ${done ? 'text-blue-600' : 'text-[#a89085]'}`}>{item.label}</p>
                      <p className="text-[9px] text-[#8d6e63] mt-1 whitespace-pre-line leading-tight">{item.reward}</p>
                      {done && <div className="text-blue-400 text-xs mt-1">✓</div>}
                    </div>
                  );
                })}
              </div>

              <button onClick={handleAttendance} disabled={todayChecked}
                className="w-full bg-[#3182f6] text-white font-black py-4 rounded-[20px] text-sm mb-3 disabled:opacity-50 disabled:bg-gray-300 active:scale-95 transition-all">
                {todayChecked ? `✓ 오늘 출석 완료! (${streakCount}일째 🔥)` : '📅 출석 체크하기'}
              </button>
              <button onClick={() => setShowAttendance(false)}
                className="w-full text-[#a89085] font-bold py-2 text-xs">닫기</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ────── 소화제 모달 ────── */}
      <AnimatePresence>
        {showDigestModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/80 flex items-end justify-center p-6">
            <motion.div initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 120 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="bg-white rounded-[40px] w-full max-w-sm p-8 text-center"
            >
              <div className="text-5xl mb-4">💊</div>
              <h3 className="text-xl font-black mb-1">오늘 급여를 다 했어요!</h3>
              <p className="text-[#8d6e63] font-bold text-sm mb-1">하루 {DAILY_FEED_LIMIT}개 제한이에요</p>
              <p className="text-[#a89085] text-xs mb-5">소화제가 있으면 더 먹일 수 있어요</p>
              <div className="bg-[#fdf8f3] rounded-2xl p-3 mb-5 flex items-center justify-center gap-2">
                <span className="text-2xl">💊</span>
                <span className="font-black text-[#4e342e]">소화제 {digestCount}개 보유</span>
                <span className="text-[#a89085] text-xs">· 🪙 {coins}코인</span>
              </div>
              <button onClick={handleWatchAdForDigest} disabled={isWatchingAd}
                className="w-full bg-[#3182f6] text-white font-black py-4 rounded-[20px] mb-3 text-sm disabled:opacity-60 flex items-center justify-center gap-2">
                {isWatchingAd ? <><Loader2 className="animate-spin" size={16} />광고 로딩 중...</> : '📺 광고 보고 소화제 받기 (무료)'}
              </button>
              <button onClick={handleBuyDigest} disabled={coins < COIN_DIGEST_PRICE}
                className="w-full bg-[#fdf8f3] border border-[#ede0d4] font-black py-4 rounded-[20px] mb-3 text-sm text-[#4e342e] disabled:opacity-40">
                🪙 코인 {COIN_DIGEST_PRICE}개로 구매
              </button>
              <button onClick={() => { setShowDigestModal(false); setPendingFeedItem(null); }}
                className="w-full text-[#a89085] font-bold py-2 text-xs">내일 다시 먹이기</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ────── 진화 광고 모달 ────── */}
      <AnimatePresence>
        {showEvoAd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/80 flex items-end justify-center p-6">
            <motion.div initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 120 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="bg-white rounded-[40px] w-full max-w-sm p-8 text-center"
            >
              <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} className="text-6xl mb-4">✨</motion.div>
              <h3 className="text-2xl font-black mb-1">진화할 준비가 됐어요!</h3>
              <p className="text-[#8d6e63] font-bold text-sm mb-1">Lv.{level} → Lv.{level + 1} {LEVELS[level]?.name}</p>
              <p className="text-[#a89085] text-xs mb-6">짧은 광고를 보면 바로 진화해요</p>
              <div className="flex items-center justify-center gap-4 bg-[#fdf8f3] rounded-2xl p-4 mb-6">
                <div className="text-center"><div className="text-3xl mb-1">🌑</div><p className="text-[10px] text-[#a89085] font-bold">Lv.{level}<br/>{currentLevel.name}</p></div>
                <motion.div animate={{ x: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 0.8 }} className="text-2xl text-[#3182f6]">→</motion.div>
                <div className="text-center"><div className="text-3xl mb-1">⭐</div><p className="text-[10px] text-[#3182f6] font-black">Lv.{level + 1}<br/>{LEVELS[level]?.name}</p></div>
              </div>
              <button onClick={handleEvoAdComplete} disabled={isWatchingAd}
                className="w-full bg-[#3182f6] text-white font-black py-4 rounded-[20px] mb-3 text-sm disabled:opacity-60 flex items-center justify-center gap-2">
                {isWatchingAd ? <><Loader2 className="animate-spin" size={16} />광고 로딩 중...</> : '📺 광고 보고 진화하기'}
              </button>
              <button onClick={() => setShowEvoAd(false)} className="w-full text-[#a89085] font-bold py-2 text-xs">나중에 진화하기</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ────── 황금 뽑기 모달 ────── */}
      <AnimatePresence>
        {showGacha && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[115] bg-black/90 flex items-center justify-center p-8">
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="w-full max-w-sm text-center">
              <p className="text-amber-300 font-black text-sm mb-6">🎰 황금 뽑기</p>
              {isRolling ? (
                <div className="space-y-4">
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.5, ease: 'linear' }}
                    className="text-8xl inline-block">🎰</motion.div>
                  <p className="text-white font-black">뽑는 중...</p>
                </div>
              ) : gachaResult ? (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
                  <div className={`w-40 h-40 rounded-full bg-gradient-to-br ${gachaResult.color} flex items-center justify-center text-7xl mx-auto mb-6 shadow-2xl`}>
                    {gachaResult.icon}
                  </div>
                  <div className={`inline-block px-4 py-1 rounded-full text-xs font-black mb-2 ${
                    gachaResult.rarity === '전설' ? 'bg-yellow-400 text-yellow-900' :
                    gachaResult.rarity === '희귀' ? 'bg-purple-400 text-white' : 'bg-gray-400 text-white'}`}>
                    {gachaResult.rarity}
                  </div>
                  <p className="text-white font-black text-2xl mb-2">{gachaResult.name}</p>
                  <p className="text-green-400 font-black mb-8">+{gachaResult.gain} EXP · 주머니에 추가됨!</p>
                  <button onClick={() => { setShowGacha(false); setGachaResult(null); }}
                    className="w-full bg-white text-[#4e342e] font-black py-4 rounded-[20px] mb-3">확인</button>
                  <button onClick={() => { if (coins >= 100) { setCoins(prev => prev - 100); rollGacha(); } }}
                    disabled={coins < 100}
                    className="w-full bg-amber-400 text-white font-black py-4 rounded-[20px] disabled:opacity-40">
                    한 번 더 뽑기 (🪙 100)
                  </button>
                </motion.div>
              ) : null}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ────── Lv.5 교환 모달 ────── */}
      <AnimatePresence>
        {showExchange && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-[#2d1a0e]/95 flex flex-col items-center justify-end p-6">
            <AnimatePresence mode="wait">
              {exchangeStep === 'select' && (
                <motion.div key="select" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0 }} className="w-full max-w-sm">
                  <div className="text-center mb-6">
                    <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="text-7xl mb-3">👴</motion.div>
                    <div className="bg-white/10 rounded-2xl px-5 py-3 inline-block">
                      <p className="text-amber-200 font-black text-sm">"오호, 이 녀석 꽤 잘 컸구나."</p>
                      <p className="text-amber-300/70 text-xs mt-1">내 망태기에 넣어줄 테니 원하는 걸 골라봐.</p>
                    </div>
                  </div>
                  <div className="bg-white rounded-[32px] p-6">
                    <h3 className="font-black text-[#4e342e] text-center mb-4">교환 상품 선택</h3>
                    <div className="space-y-3">
                      {REWARDS.map(reward => (
                        <button key={reward.id} onClick={() => { setSelectedReward(reward); setExchangeStep('confirm'); }}
                          className="w-full bg-[#fdf8f3] border border-[#ede0d4] rounded-2xl p-4 flex items-center gap-3 active:scale-95 transition-all">
                          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-2xl border border-[#ede0d4]">{reward.icon}</div>
                          <div className="flex-1 text-left">
                            <p className="font-black text-sm text-[#4e342e]">{reward.name}</p>
                            <p className="text-[10px] text-[#a89085]">{reward.desc}</p>
                          </div>
                          <span className={`text-[9px] font-black px-2 py-1 rounded-full ${reward.type === 'coupon' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                            {reward.type === 'coupon' ? '즉시 발급' : '택배'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {exchangeStep === 'confirm' && (
                <motion.div key="confirm" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0 }}
                  className="w-full max-w-sm bg-white rounded-[40px] p-8 text-center">
                  <div className="text-5xl mb-4">😢</div>
                  <h3 className="text-xl font-black text-[#4e342e] mb-2">정말 보내시겠어요?</h3>
                  <p className="text-[#8d6e63] text-sm font-bold mb-6">{currentLevel.name}가 망태기 할아버지한테 가면<br/>다시는 돌아오지 않아요.</p>
                  <div className="bg-[#fdf8f3] rounded-2xl p-4 mb-6 text-left space-y-2">
                    {[
                      { label: '함께한 날',    value: `${daysSince}일` },
                      { label: '먹이기 횟수',  value: `${feedCount}회` },
                      { label: '총 소비 인증', value: `₩${totalSpend.toLocaleString()}`, blue: true },
                      { label: '받을 상품',    value: `${selectedReward?.icon} ${selectedReward?.name}` },
                    ].map(row => (
                      <div key={row.label} className="flex justify-between text-sm">
                        <span className="text-[#a89085] font-bold">{row.label}</span>
                        <span className={`font-black ${'blue' in row && row.blue ? 'text-[#3182f6]' : 'text-[#4e342e]'}`}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setExchangeStep('farewell')} className="w-full bg-[#4e342e] text-white font-black py-4 rounded-[20px] mb-3">잘 가, 깨비야 👋</button>
                  <button onClick={() => setExchangeStep('select')} className="w-full text-[#a89085] font-bold py-2 text-xs">다시 고르기</button>
                </motion.div>
              )}

              {exchangeStep === 'farewell' && (
                <motion.div key="farewell" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-sm text-center pb-8">
                  <motion.div animate={{ y: [0, -20, -300], opacity: [1, 1, 0] }} transition={{ duration: 2.5, times: [0, 0.5, 1] }}
                    onAnimationComplete={() => setExchangeStep('ship')} className="text-8xl mb-6 inline-block">👑</motion.div>
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
                    <p className="text-white font-black text-2xl mb-2">잘 가, 깨비야</p>
                    <p className="text-amber-200/70 text-sm mb-8">망태기 할아버지가 잘 데려갈 거야</p>
                  </motion.div>
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0 }}
                    className="bg-white rounded-[28px] p-5 text-left">
                    <p className="text-xs text-[#a89085] font-bold mb-2">🎓 졸업 카드</p>
                    <p className="font-black text-[#4e342e] text-sm mb-1">Lv.5 {currentLevel.name}</p>
                    <p className="text-[11px] text-[#8d6e63] mb-3">{feedCount}번 먹이기 · ₩{totalSpend.toLocaleString()} · {daysSince}일</p>
                    <button className="w-full bg-[#3182f6] text-white font-black text-xs py-2.5 rounded-xl">친구한테 자랑하기 →</button>
                  </motion.div>
                </motion.div>
              )}

              {exchangeStep === 'ship' && (
                <motion.div key="ship" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full max-w-sm bg-white rounded-[40px] p-8">
                  <div className="text-center mb-6">
                    <div className="text-5xl mb-3">{selectedReward?.icon}</div>
                    <h3 className="font-black text-[#4e342e] text-lg">{selectedReward?.name}</h3>
                    <p className="text-[#a89085] text-xs mt-1">{selectedReward?.desc}</p>
                  </div>
                  {selectedReward?.type === 'coupon' ? (
                    <div className="bg-blue-50 rounded-2xl p-5 text-center mb-6">
                      <p className="text-[10px] text-blue-500 font-bold mb-2">모바일 쿠폰 코드</p>
                      <p className="font-black text-blue-800 text-xl tracking-widest">GAEBI-2025</p>
                      <p className="text-[10px] text-blue-400 mt-2">30일 내 사용</p>
                    </div>
                  ) : (
                    <div className="space-y-3 mb-6">
                      <p className="text-xs font-bold text-[#8d6e63]">배송 주소 입력</p>
                      {['이름', '연락처', '주소'].map(ph => (
                        <input key={ph} placeholder={ph}
                          className="w-full border border-[#ede0d4] rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-[#3182f6] bg-white" />
                      ))}
                    </div>
                  )}
                  <button onClick={handleNewCycle} className="w-full bg-[#3182f6] text-white font-black py-4 rounded-[20px] mb-4">
                    {selectedReward?.type === 'coupon' ? '완료!' : '신청 완료 →'}
                  </button>
                  <div className="bg-[#fdf8f3] rounded-2xl p-4 text-center">
                    <p className="text-xs text-[#8d6e63] font-bold mb-1">🥚 새 도깨비가 기다리고 있어요</p>
                    <p className="text-[10px] text-[#a89085]">도감에 졸업 기록이 보관됐어요</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ────── 먹이 주머니 ────── */}
      <AnimatePresence>
        {isBagOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsBagOpen(false)} className="fixed inset-0 bg-black/40 z-50" />
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[48px] z-50 p-8 max-h-[70vh] overflow-y-auto">
              <div className="w-12 h-1.5 bg-[#ede0d4] rounded-full mx-auto mb-6" />
              <div className="flex justify-between items-center mb-2 px-1">
                <h3 className="text-xl font-black">깨비 주머니 ({inventory.length})</h3>
                <button onClick={() => setIsBagOpen(false)}><X size={20} className="text-[#a89085]" /></button>
              </div>
              <p className="text-xs text-[#a89085] mb-4 px-1">
                오늘 급여 {dailyFeedCount}/{isPremium ? '∞' : DAILY_FEED_LIMIT} · 소화제 {isPremium ? '∞' : digestCount}개
                {exp2x && ' · ✨EXP 2배 중'}
              </p>
              <div className="grid grid-cols-3 gap-4">
                {inventory.map(item => (
                  <button key={item.id} onClick={() => handleFeed(item)}
                    className="flex flex-col items-center p-4 bg-[#fdf8f3] rounded-[28px] active:scale-90 transition-all border border-[#ede0d4]">
                    <span className="text-4xl mb-1">{item.icon}</span>
                    <span className="text-[9px] font-black text-[#8d6e63] text-center leading-tight">{item.name}</span>
                    <span className="text-[9px] font-black text-[#81c784]">+{exp2x ? item.gain * 2 : item.gain}</span>
                  </button>
                ))}
                {inventory.length === 0 && (
                  <p className="col-span-3 text-center py-16 text-[#a89085] font-bold">주머니가 비어있어요!</p>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}

// ─────────────────────────────────────────────────────
// 보조 컴포넌트
// ─────────────────────────────────────────────────────
function Pill({ emoji, value }: { emoji: string; value: string }) {
  return (
    <div className="bg-white px-3 py-1.5 rounded-full border border-[#ede0d4] flex items-center gap-1.5 shadow-sm">
      <span>{emoji}</span><span className="font-black text-xs">{value}</span>
    </div>
  );
}

function MenuButton({ icon, label, color, onClick, count }: {
  icon: string; label: string; color: string; onClick?: () => void; count?: number;
}) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-2 relative active:scale-95 transition-all">
      <div className={`w-16 h-16 ${color} rounded-[26px] flex items-center justify-center text-3xl border-b-4 border-black/10`}>{icon}</div>
      <span className="text-[11px] font-black text-[#8d6e63]">{label}</span>
      {!!count && count > 0 && (
        <div className="absolute top-0 right-0 bg-[#3182f6] text-white text-[10px] font-black px-2 py-0.5 rounded-full border-2 border-white translate-x-1 -translate-y-1 shadow-md">{count}</div>
      )}
    </button>
  );
}

function ShopCard({ item, onBuy, disabled, isWatching }: {
  item: ShopItem; onBuy: () => void; disabled?: boolean; isWatching?: boolean;
}) {
  return (
    <div className={`bg-white border rounded-2xl p-4 flex flex-col gap-2 ${disabled ? 'opacity-50' : 'border-[#ede0d4]'}`}>
      <div className="flex items-start justify-between">
        <span className="text-3xl">{item.icon}</span>
        <span className={`text-[9px] font-black px-2 py-1 rounded-full ${item.tagColor}`}>{item.tag}</span>
      </div>
      <div>
        <p className="font-black text-sm text-[#4e342e]">{item.name}</p>
        <p className="text-[10px] text-[#a89085] mt-0.5">{item.desc}</p>
      </div>
      <button onClick={onBuy} disabled={disabled || isWatching}
        className={`w-full py-2 rounded-xl font-black text-xs mt-1 transition-all active:scale-95 disabled:opacity-50 ${
          item.currency === 'ad' ? 'bg-emerald-500 text-white' : 'bg-[#3182f6] text-white'
        }`}>
        {isWatching ? '광고 중...' : item.currency === 'ad' ? '📺 광고 보기' : `🪙 ${item.price}`}
      </button>
    </div>
  );
}

function SponsorBanner() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="w-full mt-6 bg-blue-50 border border-blue-100 rounded-[24px] p-4 flex items-center gap-3">
      <div className="w-10 h-10 bg-blue-500 rounded-2xl flex items-center justify-center text-xl flex-shrink-0">📺</div>
      <div className="flex-1">
        <p className="font-black text-sm text-blue-800">오늘 EXP 2배 받기</p>
        <p className="text-[10px] text-blue-500 font-bold">광고 1회 시청 · 오늘만 적용</p>
      </div>
      <button onClick={() => setVisible(false)}
        className="bg-blue-500 text-white font-black text-xs px-4 py-2 rounded-full flex-shrink-0">보기</button>
    </motion.div>
  );
}

function GoblinImage({ level, goblinId }: { level: number; goblinId: number }) {
  return (
    <img
      src={`/goblin-${goblinId}-lv${level}.png`}
      alt={`Lv.${level} 도깨비`}
      className="w-64 h-64 object-contain drop-shadow-2xl"
      draggable={false}
    />
  );
}