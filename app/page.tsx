"use client";

import React, { useState, useEffect, useRef } from 'react';
import {
  Utensils, Camera, PieChart,
  Settings, Loader2, TrendingUp, Calendar, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ─────────────────────────────────────────────────────
// 타입
// ─────────────────────────────────────────────────────
type EvoBranch = 'food' | 'cafe' | 'alcohol' | 'shopping' | null;

type Item = {
  id: number;
  name: string;
  icon: string;
  gain: number;
  price: number;
  category: string;
  brand: string | null;
  sponsor: Sponsor | null;
  timestamp: string;
  date: string;
};

type Sponsor = {
  label: string;
  badge: string;
  bonusGain: number;
};

type Reward = {
  id: string;
  name: string;
  icon: string;
  desc: string;
  branch: EvoBranch;
  type: 'coupon' | 'delivery';
};

type GoblinRecord = {
  name: string;
  feedCount: number;
  totalSpend: number;
  days: number;
  rewardName: string;
  graduatedAt: Date;
};

type ExchangeStep = 'select' | 'confirm' | 'farewell' | 'ship';

// ─────────────────────────────────────────────────────
// 데이터
// ─────────────────────────────────────────────────────
const ITEM_DB = [
  { name: '숙성 스테이크',  icon: '🥩', gain: 15, price: 35000, category: '식비', brand: null },
  { name: '고급 사케',      icon: '🍶', gain: 12, price: 55000, category: '음주', brand: null },
  { name: '특제 라멘',      icon: '🍜', gain: 10, price: 12000, category: '식비', brand: null },
  { name: '편의점 도시락',  icon: '🍱', gain:  5, price:  5500, category: '식비', brand: 'cu' },
  { name: '스타벅스 커피',  icon: '☕', gain:  8, price:  4500, category: '카페', brand: 'starbucks' },
  { name: '도미노 피자',    icon: '🍕', gain: 11, price: 22000, category: '식비', brand: 'dominos' },
  { name: 'GS 삼각김밥',   icon: '🍙', gain:  4, price:  1500, category: '식비', brand: 'gs25' },
];

const BRAND_SPONSOR: Record<string, Sponsor> = {
  starbucks: { label: '스타벅스 스폰서', badge: '☕', bonusGain: 5 },
  dominos:   { label: '도미노 스폰서',   badge: '🍕', bonusGain: 4 },
  cu:        { label: 'CU 스폰서',       badge: '🏪', bonusGain: 3 },
  gs25:      { label: 'GS25 스폰서',     badge: '🟡', bonusGain: 3 },
};

const LEVELS = [
  { lv: 1, name: '꼬마 깨비', maxExp: 100 },
  { lv: 2, name: '냠냠 깨비', maxExp: 200 },
  { lv: 3, name: '통쑥 깨비', maxExp: 350 },
  { lv: 4, name: '탐식 깨비', maxExp: 500 },
  { lv: 5, name: '대왕 깨비', maxExp: Infinity },
];

const REWARDS: Reward[] = [
  { id: 'beef',   name: '프리미엄 소고기 세트', icon: '🥩', desc: '1++ 등급 200g',  branch: 'food',    type: 'delivery' },
  { id: 'coffee', name: '스타벅스 음료권 5장',  icon: '☕', desc: '아메리카노 포함', branch: 'cafe',    type: 'coupon'   },
  { id: 'beer',   name: '수제맥주 6캔 세트',    icon: '🍺', desc: '다양한 종류',    branch: 'alcohol', type: 'delivery' },
  { id: 'goods',  name: '깨비 굿즈 박스',       icon: '🎁', desc: '한정판 피규어',  branch: null,      type: 'delivery' },
];

// ─────────────────────────────────────────────────────
// 메인 컴포넌트
// ─────────────────────────────────────────────────────
export default function StrangeLedger() {
  const startDate = useRef(new Date());

  // 탭
  const [activeTab, setActiveTab] = useState<'home' | 'ledger'>('home');

  // 도깨비 성장
  const [level, setLevel]       = useState(1);
  const [exp, setExp]           = useState(70);
  const [feedCount, setFeedCount] = useState(0);

  // 인벤토리 / 가계부
  const [inventory, setInventory]   = useState<Item[]>([]);
  const [ledgerData, setLedgerData] = useState<Item[]>([]);

  // UI 상태
  const [isAnalyzing, setIsAnalyzing]   = useState(false);
  const [acquiredItem, setAcquiredItem] = useState<Omit<Item, 'id' | 'timestamp' | 'date'> | null>(null);
  const [isBagOpen, setIsBagOpen]       = useState(false);
  const [feedingItem, setFeedingItem]   = useState<string | null>(null);

  // 대안 C: 진화 광고
  const [showEvoAd, setShowEvoAd]           = useState(false);
  const [pendingLevelUp, setPendingLevelUp] = useState(false);
  const [isWatchingAd, setIsWatchingAd]     = useState(false);

  // Lv.5 교환 플로우
  const [showExchange, setShowExchange]     = useState(false);
  const [exchangeStep, setExchangeStep]     = useState<ExchangeStep>('select');
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [goblinRecord, setGoblinRecord]     = useState<GoblinRecord | null>(null);

  const currentLevel = LEVELS[level - 1];
  const expPercent   = currentLevel.maxExp === Infinity
    ? 100
    : Math.round((exp / currentLevel.maxExp) * 100);
  const totalSpend   = ledgerData.reduce((s, i) => s + i.price, 0);
  const daysSince    = Math.max(1, Math.ceil(
    (Date.now() - startDate.current.getTime()) / 86400000
  ));

  // ── EXP 감지 → 진화 광고 트리거 (대안 C)
  useEffect(() => {
    if (
      level < 5 &&
      currentLevel.maxExp !== Infinity &&
      exp >= currentLevel.maxExp &&
      !showEvoAd
    ) {
      setPendingLevelUp(true);
      setShowEvoAd(true);
    }
  }, [exp]);

  // ── 영수증 스캔 (대안 B: 브랜드 매칭)
  const handleScan = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const base    = ITEM_DB[Math.floor(Math.random() * ITEM_DB.length)];
      const sponsor = base.brand ? (BRAND_SPONSOR[base.brand] ?? null) : null;
      setAcquiredItem({ ...base, sponsor });
      setIsAnalyzing(false);
    }, 1500);
  };

  // ── 아이템 수집
  const collectItem = () => {
    if (!acquiredItem) return;
    const gain = acquiredItem.sponsor
      ? acquiredItem.gain + acquiredItem.sponsor.bonusGain
      : acquiredItem.gain;
    const newItem: Item = {
      ...acquiredItem,
      gain,
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date:      new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }),
    };
    setInventory(prev  => [newItem, ...prev]);
    setLedgerData(prev => [newItem, ...prev]);
    setAcquiredItem(null);
  };

  // ── 먹이기 (페널티 없음)
  const handleFeed = (item: Item) => {
    setFeedingItem(item.icon);
    setIsBagOpen(false);
    setFeedCount(prev => prev + 1);
    setTimeout(() => {
      setInventory(prev => prev.filter(i => i.id !== item.id));
      setExp(prev => prev + item.gain);
      setFeedingItem(null);
    }, 800);
  };

  // ── 진화 광고 시청 완료
  const handleEvoAdComplete = () => {
    setIsWatchingAd(true);
    // TODO: 실제 광고 SDK 콜백으로 교체 (AdMob 등)
    setTimeout(() => {
      setIsWatchingAd(false);
      setShowEvoAd(false);
      setPendingLevelUp(false);
      if (level < 5) {
        setLevel(prev => prev + 1);
        setExp(0);
      } else {
        // Lv.5 → 교환 플로우
        setShowExchange(true);
        setExchangeStep('select');
      }
    }, 2000);
  };

  const handleEvoAdSkip = () => {
    setShowEvoAd(false);
    // exp는 초과 상태 유지 → 다음 실행 시 재트리거
  };

  // ── 상품 선택
  const handleSelectReward = (reward: Reward) => {
    setSelectedReward(reward);
    setExchangeStep('confirm');
  };

  // ── 제출 확인 → 작별
  const handleConfirmExchange = () => {
    setGoblinRecord({
      name:        currentLevel.name,
      feedCount,
      totalSpend,
      days:        daysSince,
      rewardName:  selectedReward?.name ?? '',
      graduatedAt: new Date(),
    });
    setExchangeStep('farewell');
  };

  // ── 배송 단계로 이동 (작별 애니메이션 후 자동 호출)
  const handleFarewell = () => setExchangeStep('ship');

  // ── 새 사이클 시작
  const handleNewCycle = () => {
    setShowExchange(false);
    setLevel(1);
    setExp(0);
    setFeedCount(0);
    setExchangeStep('select');
    setSelectedReward(null);
    // 인벤토리는 유지 — 새 깨비에게 바로 먹일 수 있게
  };

  // ─────────────────────────────────────────────────────
  // 렌더
  // ─────────────────────────────────────────────────────
  return (
    <main className="flex min-h-screen flex-col bg-[#fdf8f3] text-[#4e342e]">

      {/* 상단 바 */}
      <div className="sticky top-0 z-40 px-6 py-4 flex justify-between items-center bg-[#fdf8f3]/90 backdrop-blur-md">
        <div className="flex gap-2">
          <Pill emoji="🪙" value="12,345" />
          <Pill emoji="💎" value="230" />
        </div>
        <Settings className="text-[#a89085]" size={22} />
      </div>

      <AnimatePresence mode="wait">

        {/* ────── HOME 탭 ────── */}
        {activeTab === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col items-center px-6 pt-2 pb-32 overflow-y-auto"
          >
            <h2 className="text-[#8d6e63] font-black text-sm mb-4 uppercase tracking-[0.2em]">
              성장 화면
            </h2>

            {/* 도깨비 카드 */}
            <div className="relative w-full aspect-[4/5] bg-[#e7dcd3] rounded-[56px] shadow-inner flex flex-col items-center p-8 border-[10px] border-white/40 overflow-hidden">
              <div className="z-10 text-center mb-4">
                <h3 className="text-2xl font-black mb-1">
                  Lv.{level} {currentLevel.name}
                </h3>

                {/* EXP 바 */}
                <div className="relative w-44 h-8 bg-[#3e2723]/15 rounded-full overflow-hidden border-2 border-[#4e342e]/10 p-0.5">
                  <motion.div
                    className="h-full bg-[#ffca28] rounded-full"
                    animate={{ width: `${Math.min(expPercent, 100)}%` }}
                    transition={{ type: 'spring', stiffness: 50 }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white drop-shadow-md">
                    {level === 5 ? 'MAX' : `${exp} / ${currentLevel.maxExp} EXP`}
                  </span>
                </div>

                {/* 진화 임박 */}
                {expPercent >= 80 && expPercent < 100 && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-[10px] font-black text-[#e65100] mt-2"
                  >
                    ✨ 진화가 가까워졌어요!
                  </motion.p>
                )}

                {/* Lv.5 교환 버튼 */}
                {level === 5 && (
                  <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    onClick={() => { setShowExchange(true); setExchangeStep('select'); }}
                    className="mt-3 bg-amber-400 text-white font-black text-xs px-5 py-2 rounded-full"
                  >
                    👴 망태기 할아버지한테 보내기
                  </motion.button>
                )}
              </div>

              {/* 도깨비 */}
              <div className="flex-1 flex items-center justify-center relative">
                <AnimatePresence>
                  {feedingItem && (
                    <motion.div
                      initial={{ y: 250, scale: 0.2, opacity: 0 }}
                      animate={{ y: 0, scale: 2.5, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className="absolute z-30 text-7xl"
                    >
                      {feedingItem}
                    </motion.div>
                  )}
                </AnimatePresence>
                <motion.div
                  animate={
                    feedingItem
                      ? { scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] }
                      : { y: [0, -10, 0] }
                  }
                  transition={{
                    duration: feedingItem ? 0.5 : 3,
                    repeat: feedingItem ? 0 : Infinity,
                  }}
                >
                  {/* goblin.png 없으면 SVG 폴백 */}
                  <GoblinImage level={level} />
                </motion.div>
              </div>
            </div>

            {/* 메뉴 버튼 */}
            <div className="grid grid-cols-4 gap-4 w-full mt-8 px-2">
              <MenuButton icon="🍱" label="먹이주기" color="bg-[#ff8a65]"
                onClick={() => setIsBagOpen(true)} count={inventory.length} />
              <MenuButton icon="⚽" label="놀아주기" color="bg-[#64b5f6]" />
              <MenuButton icon="🏪" label="상점"     color="bg-[#81c784]" />
              <MenuButton icon="📖" label="도감"     color="bg-[#ffb74d]" />
            </div>

            {/* 대안 B: 자발적 스폰서 배너 */}
            <SponsorBanner />
          </motion.div>
        )}

        {/* ────── LEDGER 탭 ────── */}
        {activeTab === 'ledger' && (
          <motion.div
            key="ledger"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex-1 flex flex-col px-6 pt-2 pb-32 overflow-y-auto"
          >
            <h2 className="text-[#8d6e63] font-black text-sm mb-4 uppercase tracking-[0.2em] text-center">
              가계부
            </h2>

            <div className="bg-white rounded-[32px] p-6 border border-[#ede0d4] mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[#a89085] font-bold text-sm">이번 달 총 소비</span>
                <Calendar size={18} className="text-[#a89085]" />
              </div>
              <h4 className="text-3xl font-black">
                ₩{totalSpend.toLocaleString()}
              </h4>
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
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-4 rounded-[24px] border border-[#ede0d4] flex justify-between items-center"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 bg-[#fdf8f3] rounded-2xl flex items-center justify-center text-2xl">
                        {item.icon}
                      </div>
                      <div>
                        <p className="font-black text-sm flex items-center gap-1 flex-wrap">
                          {item.name}
                          {item.sponsor && (
                            <span className="text-[9px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-black">
                              {item.sponsor.label}
                            </span>
                          )}
                        </p>
                        <p className="text-[10px] text-[#a89085]">
                          {item.date} · {item.timestamp}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-sm text-[#3182f6]">
                        ₩{item.price.toLocaleString()}
                      </p>
                      <p className="text-[9px] font-black text-[#81c784]">+{item.gain} EXP</p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ────── 하단 탭 바 ────── */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-[#ede0d4] flex justify-around items-center h-24 pb-8 px-8 z-40">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1.5 ${
            activeTab === 'home' ? 'text-[#3182f6]' : 'text-[#a89085]'
          }`}
        >
          <Utensils size={22} strokeWidth={activeTab === 'home' ? 3 : 2} />
          <span className="text-[10px] font-black">성장</span>
        </button>

        <button
          onClick={handleScan}
          disabled={isAnalyzing}
          className="bg-[#3182f6] text-white p-5 rounded-[28px] shadow-2xl shadow-blue-200 -translate-y-8 active:scale-95 transition-all disabled:opacity-50"
        >
          {isAnalyzing
            ? <Loader2 className="animate-spin" size={28} />
            : <Camera size={28} strokeWidth={3} />
          }
        </button>

        <button
          onClick={() => setActiveTab('ledger')}
          className={`flex flex-col items-center gap-1.5 ${
            activeTab === 'ledger' ? 'text-[#3182f6]' : 'text-[#a89085]'
          }`}
        >
          <PieChart size={22} strokeWidth={activeTab === 'ledger' ? 3 : 2} />
          <span className="text-[10px] font-black">가계부</span>
        </button>
      </nav>

      {/* ────── 아이템 획득 카드 ────── */}
      <AnimatePresence>
        {acquiredItem && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#4e342e]/90 backdrop-blur-xl flex items-center justify-center p-8"
          >
            <motion.div
              initial={{ scale: 0.5, y: 100 }}
              animate={{ scale: 1, y: 0 }}
              onClick={collectItem}
              className="w-full max-w-sm bg-white rounded-[48px] p-10 flex flex-col items-center text-center cursor-pointer border-[12px] border-white"
            >
              {acquiredItem.sponsor && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="bg-blue-500 text-white text-xs font-black px-4 py-1.5 rounded-full mb-4 flex items-center gap-1"
                >
                  {acquiredItem.sponsor.badge} {acquiredItem.sponsor.label}
                </motion.div>
              )}
              <div className="w-36 h-36 bg-[#fdf8f3] rounded-full flex items-center justify-center text-7xl mb-6 border-4 border-[#ede0d4]">
                {acquiredItem.icon}
              </div>
              <h4 className="text-2xl font-black mb-1">{acquiredItem.name}</h4>
              <p className="text-[#8d6e63] font-bold text-sm mb-4">
                ₩{acquiredItem.price.toLocaleString()}
              </p>
              {acquiredItem.sponsor ? (
                <div className="bg-blue-50 rounded-2xl px-5 py-3 mb-6 w-full">
                  <p className="text-blue-700 font-black text-sm">
                    +{acquiredItem.gain + acquiredItem.sponsor.bonusGain} EXP
                    <span className="text-blue-400 text-xs ml-1 font-bold">
                      (스폰서 +{acquiredItem.sponsor.bonusGain} 보너스!)
                    </span>
                  </p>
                </div>
              ) : (
                <p className="text-[#81c784] font-black text-sm mb-6">
                  +{acquiredItem.gain} EXP
                </p>
              )}
              <div className="bg-[#fdf8f3] px-6 py-2 rounded-full font-black text-[#3182f6] text-xs">
                탭하여 수집하기
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ────── 대안 C: 진화 광고 모달 ────── */}
      <AnimatePresence>
        {showEvoAd && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/80 flex items-end justify-center p-6"
          >
            <motion.div
              initial={{ y: 120 }}
              animate={{ y: 0 }}
              exit={{ y: 120 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="bg-white rounded-[40px] w-full max-w-sm p-8 text-center"
            >
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="text-6xl mb-4"
              >
                ✨
              </motion.div>
              <h3 className="text-2xl font-black mb-1">진화할 준비가 됐어요!</h3>
              <p className="text-[#8d6e63] font-bold text-sm mb-1">
                Lv.{level} → Lv.{level + 1} {LEVELS[level]?.name}
              </p>
              <p className="text-[#a89085] text-xs mb-6">
                짧은 광고를 보면 바로 진화할 수 있어요
              </p>

              {/* 진화 전/후 미리보기 */}
              <div className="flex items-center justify-center gap-4 bg-[#fdf8f3] rounded-2xl p-4 mb-6">
                <div className="text-center">
                  <div className="text-3xl mb-1">🌑</div>
                  <p className="text-[10px] text-[#a89085] font-bold">
                    Lv.{level}<br />{currentLevel.name}
                  </p>
                </div>
                <motion.div
                  animate={{ x: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                  className="text-2xl text-[#3182f6]"
                >
                  →
                </motion.div>
                <div className="text-center">
                  <div className="text-3xl mb-1">⭐</div>
                  <p className="text-[10px] text-[#3182f6] font-black">
                    Lv.{level + 1}<br />{LEVELS[level]?.name}
                  </p>
                </div>
              </div>

              <button
                onClick={handleEvoAdComplete}
                disabled={isWatchingAd}
                className="w-full bg-[#3182f6] text-white font-black py-4 rounded-[20px] mb-3 text-sm disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isWatchingAd
                  ? <><Loader2 className="animate-spin" size={16} /> 광고 로딩 중...</>
                  : '📺 광고 보고 진화하기'
                }
              </button>
              <button
                onClick={handleEvoAdSkip}
                className="w-full text-[#a89085] font-bold py-2 text-xs"
              >
                나중에 진화하기
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ────── Lv.5 망태기 할아버지 교환 모달 ────── */}
      <AnimatePresence>
        {showExchange && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-[#2d1a0e]/95 flex flex-col items-center justify-end p-6"
          >
            <AnimatePresence mode="wait">

              {/* STEP 1: 상품 선택 */}
              {exchangeStep === 'select' && (
                <motion.div
                  key="select"
                  initial={{ y: 80, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -40, opacity: 0 }}
                  className="w-full max-w-sm"
                >
                  <div className="text-center mb-6">
                    <motion.div
                      animate={{ y: [0, -8, 0] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="text-7xl mb-3"
                    >
                      👴
                    </motion.div>
                    <div className="bg-white/10 rounded-2xl px-5 py-3 inline-block">
                      <p className="text-amber-200 font-black text-sm">
                        "오호, 이 녀석 꽤 잘 컸구나."
                      </p>
                      <p className="text-amber-300/70 text-xs mt-1">
                        내 망태기에 넣어줄 테니 원하는 걸 골라봐.
                      </p>
                    </div>
                  </div>

                  <div className="bg-white rounded-[32px] p-6">
                    <h3 className="font-black text-[#4e342e] text-center mb-4">교환 상품 선택</h3>
                    <div className="space-y-3">
                      {REWARDS.map(reward => (
                        <button
                          key={reward.id}
                          onClick={() => handleSelectReward(reward)}
                          className="w-full bg-[#fdf8f3] border border-[#ede0d4] rounded-2xl p-4 flex items-center gap-3 active:scale-95 transition-all"
                        >
                          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-2xl border border-[#ede0d4]">
                            {reward.icon}
                          </div>
                          <div className="flex-1 text-left">
                            <p className="font-black text-sm text-[#4e342e]">{reward.name}</p>
                            <p className="text-[10px] text-[#a89085]">{reward.desc}</p>
                          </div>
                          <span className={`text-[9px] font-black px-2 py-1 rounded-full ${
                            reward.type === 'coupon'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-green-100 text-green-700'
                          }`}>
                            {reward.type === 'coupon' ? '즉시 발급' : '택배'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 2: 제출 확인 */}
              {exchangeStep === 'confirm' && (
                <motion.div
                  key="confirm"
                  initial={{ y: 80, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -40, opacity: 0 }}
                  className="w-full max-w-sm bg-white rounded-[40px] p-8 text-center"
                >
                  <div className="text-5xl mb-4">😢</div>
                  <h3 className="text-xl font-black text-[#4e342e] mb-2">
                    정말 보내시겠어요?
                  </h3>
                  <p className="text-[#8d6e63] text-sm font-bold mb-6">
                    {currentLevel.name}가 망태기 할아버지한테 가면<br />
                    다시는 돌아오지 않아요.
                  </p>

                  {/* 키운 기록 요약 */}
                  <div className="bg-[#fdf8f3] rounded-2xl p-4 mb-6 text-left space-y-2">
                    {[
                      { label: '함께한 날',    value: `${daysSince}일` },
                      { label: '먹이기 횟수',  value: `${feedCount}회` },
                      { label: '총 소비 인증', value: `₩${totalSpend.toLocaleString()}`, blue: true },
                      { label: '받을 상품',    value: `${selectedReward?.icon} ${selectedReward?.name}` },
                    ].map(row => (
                      <div key={row.label} className="flex justify-between text-sm">
                        <span className="text-[#a89085] font-bold">{row.label}</span>
                        <span className={`font-black ${row.blue ? 'text-[#3182f6]' : 'text-[#4e342e]'}`}>
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleConfirmExchange}
                    className="w-full bg-[#4e342e] text-white font-black py-4 rounded-[20px] mb-3"
                  >
                    잘 가, 깨비야 👋
                  </button>
                  <button
                    onClick={() => setExchangeStep('select')}
                    className="w-full text-[#a89085] font-bold py-2 text-xs"
                  >
                    다시 고르기
                  </button>
                </motion.div>
              )}

              {/* STEP 3: 작별 연출 */}
              {exchangeStep === 'farewell' && (
                <motion.div
                  key="farewell"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full max-w-sm text-center pb-8"
                >
                  <motion.div
                    animate={{ y: [0, -20, -300], opacity: [1, 1, 0] }}
                    transition={{ duration: 2.5, times: [0, 0.5, 1] }}
                    onAnimationComplete={handleFarewell}
                    className="text-8xl mb-6 inline-block"
                  >
                    👑
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                  >
                    <p className="text-white font-black text-2xl mb-2">잘 가, 깨비야</p>
                    <p className="text-amber-200/70 text-sm mb-8">
                      망태기 할아버지가 잘 데려갈 거야
                    </p>
                  </motion.div>

                  {/* 졸업 카드 (공유용) */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.0 }}
                    className="bg-white rounded-[28px] p-5 text-left"
                  >
                    <p className="text-xs text-[#a89085] font-bold mb-2">🎓 졸업 카드</p>
                    <p className="font-black text-[#4e342e] text-sm mb-1">
                      Lv.5 {currentLevel.name}
                    </p>
                    <p className="text-[11px] text-[#8d6e63] mb-3">
                      {feedCount}번 먹이기 · ₩{totalSpend.toLocaleString()} 소비 인증 · {daysSince}일
                    </p>
                    <button className="w-full bg-[#3182f6] text-white font-black text-xs py-2.5 rounded-xl">
                      친구한테 자랑하기 →
                    </button>
                  </motion.div>
                </motion.div>
              )}

              {/* STEP 4: 배송 / 쿠폰 */}
              {exchangeStep === 'ship' && (
                <motion.div
                  key="ship"
                  initial={{ y: 80, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="w-full max-w-sm bg-white rounded-[40px] p-8"
                >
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
                        <input
                          key={ph}
                          placeholder={ph}
                          className="w-full border border-[#ede0d4] rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-[#3182f6] bg-white"
                        />
                      ))}
                    </div>
                  )}

                  <button
                    onClick={handleNewCycle}
                    className="w-full bg-[#3182f6] text-white font-black py-4 rounded-[20px] mb-4"
                  >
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

      {/* ────── 먹이 주머니 드로어 ────── */}
      <AnimatePresence>
        {isBagOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsBagOpen(false)}
              className="fixed inset-0 bg-black/40 z-50"
            />
            <motion.div
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[48px] z-50 p-8 max-h-[70vh] overflow-y-auto"
            >
              <div className="w-12 h-1.5 bg-[#ede0d4] rounded-full mx-auto mb-6" />
              <div className="flex justify-between items-center mb-6 px-1">
                <h3 className="text-xl font-black">깨비 주머니 ({inventory.length})</h3>
                <button onClick={() => setIsBagOpen(false)}>
                  <X size={20} className="text-[#a89085]" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {inventory.map(item => (
                  <button
                    key={item.id}
                    onClick={() => handleFeed(item)}
                    className="flex flex-col items-center p-4 bg-[#fdf8f3] rounded-[28px] active:scale-90 transition-all border border-[#ede0d4] relative"
                  >
                    {item.sponsor && (
                      <div className="absolute top-1 right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-[8px] font-black">S</span>
                      </div>
                    )}
                    <span className="text-4xl mb-1">{item.icon}</span>
                    <span className="text-[9px] font-black text-[#8d6e63] text-center leading-tight">
                      {item.name}
                    </span>
                    <span className="text-[9px] font-black text-[#81c784]">+{item.gain}</span>
                  </button>
                ))}
                {inventory.length === 0 && (
                  <p className="col-span-3 text-center py-16 text-[#a89085] font-bold">
                    주머니가 비어있어요! <br /> 영수증을 찍어주세요.
                  </p>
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
    <div className="bg-white px-4 py-1.5 rounded-full border border-[#ede0d4] flex items-center gap-2 shadow-sm">
      <span>{emoji}</span>
      <span className="font-black text-xs">{value}</span>
    </div>
  );
}

function MenuButton({ icon, label, color, onClick, count }: {
  icon: string; label: string; color: string; onClick?: () => void; count?: number;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2 relative active:scale-95 transition-all"
    >
      <div className={`w-16 h-16 ${color} rounded-[26px] flex items-center justify-center text-3xl border-b-4 border-black/10`}>
        {icon}
      </div>
      <span className="text-[11px] font-black text-[#8d6e63]">{label}</span>
      {!!count && count > 0 && (
        <div className="absolute top-0 right-0 bg-[#3182f6] text-white text-[10px] font-black px-2 py-0.5 rounded-full border-2 border-white translate-x-1 -translate-y-1 shadow-md">
          {count}
        </div>
      )}
    </button>
  );
}

// 대안 B: 자발적 스폰서 배너
function SponsorBanner() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full mt-6 bg-blue-50 border border-blue-100 rounded-[24px] p-4 flex items-center gap-3"
    >
      <div className="w-10 h-10 bg-blue-500 rounded-2xl flex items-center justify-center text-xl flex-shrink-0">
        📺
      </div>
      <div className="flex-1">
        <p className="font-black text-sm text-blue-800">오늘 EXP 2배 받기</p>
        <p className="text-[10px] text-blue-500 font-bold">광고 1회 시청 · 오늘만 적용</p>
      </div>
      <button
        onClick={() => setVisible(false)}
        className="bg-blue-500 text-white font-black text-xs px-4 py-2 rounded-full flex-shrink-0"
      >
        보기
      </button>
    </motion.div>
  );
}

// goblin.png 없을 때 레벨별 SVG 폴백
function GoblinImage({ level }: { level: number }) {
  return (
    <img
    src={`/goblin-lv${level}.png`}
      alt={`Lv.${level} 도깨비`}
      className="w-64 h-64 object-contain drop-shadow-2xl"
      draggable={false}
    />
    
  );
}
