import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Gamepad2, 
  Wallet, 
  Trophy, 
  User, 
  Gift, 
  ArrowLeft,
  Coins,
  Play,
  Clock,
  Target,
  History,
  Share2,
  Settings,
  Info,
  ChevronRight,
  TrendingUp,
  Star,
  Zap
} from 'lucide-react';
import { api } from './services/api';
import { User as UserType, Transaction, Withdrawal, LevelConfig, Bubble, GameMode } from './types';
import { LEVELS, COLORS, REWARDS, CONVERSION_RATES, THEMES } from './constants';

// --- Components ---

const Button = ({ children, onClick, className = "", variant = "primary", disabled = false }: any) => {
  const variants: any = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700",
    secondary: "bg-emerald-500 text-white hover:bg-emerald-600",
    outline: "border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50",
    ghost: "text-slate-600 hover:bg-slate-100",
    danger: "bg-rose-500 text-white hover:bg-rose-600",
  };

  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`px-6 py-3 rounded-2xl font-bold transition-all active:scale-95 disabled:opacity-50 disabled:scale-100 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className = "" }: any) => (
  <div className={`bg-white rounded-3xl shadow-sm border border-slate-100 p-6 ${className}`}>
    {children}
  </div>
);

// --- Screens ---

const HomeScreen = ({ onNavigate, user }: { onNavigate: (s: string) => void, user: UserType | null }) => {
  return (
    <div className="flex flex-col gap-6 p-6 pb-24">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Bubble Earn</h1>
          <p className="text-slate-500 text-sm">Play & Earn Real Rewards</p>
        </div>
        <div className="flex items-center gap-2 bg-amber-100 px-4 py-2 rounded-full border border-amber-200">
          <Coins className="w-5 h-5 text-amber-600" />
          <span className="font-bold text-amber-800">{user?.coins || 0}</span>
        </div>
      </div>

      <Card className="bg-gradient-to-br from-indigo-600 to-violet-700 text-white border-none">
        <div className="flex justify-between items-center">
          <div>
            <p className="opacity-80 text-sm font-medium">Current Level</p>
            <h2 className="text-3xl font-black">Level {user?.level || 1}</h2>
          </div>
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
            <Trophy className="w-8 h-8" />
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <Button onClick={() => onNavigate('game')} className="flex-1 bg-white text-indigo-600 hover:bg-slate-100">
            Play Now
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <button onClick={() => onNavigate('daily')} className="p-4 bg-emerald-50 rounded-3xl border border-emerald-100 flex flex-col items-center gap-2 transition-transform active:scale-95">
          <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white">
            <Gift className="w-6 h-6" />
          </div>
          <span className="font-bold text-emerald-800 text-sm">Daily Bonus</span>
        </button>
        <button onClick={() => onNavigate('leaderboard')} className="p-4 bg-amber-50 rounded-3xl border border-amber-100 flex flex-col items-center gap-2 transition-transform active:scale-95">
          <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white">
            <Trophy className="w-6 h-6" />
          </div>
          <span className="font-bold text-amber-800 text-sm">Leaderboard</span>
        </button>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="font-bold text-slate-800 px-1">Quick Missions</h3>
        <Card className="flex items-center gap-4 py-4">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
            <Zap className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-sm">Pop 100 Bubbles</p>
            <div className="w-full bg-slate-100 h-2 rounded-full mt-1 overflow-hidden">
              <div className="bg-indigo-500 h-full w-1/3" />
            </div>
          </div>
          <span className="text-xs font-bold text-slate-400">10/100</span>
        </Card>
      </div>
    </div>
  );
};

const GameScreen = ({ onBack, user, onLevelComplete }: { onBack: () => void, user: UserType | null, onLevelComplete: (coins: number) => void }) => {
  const [level, setLevel] = useState<LevelConfig>(LEVELS[(user?.level || 1) - 1]);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(level.timeLimit || 60);
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [poppedCount, setPoppedCount] = useState(0);

  const initGame = useCallback(() => {
    const newBubbles: Bubble[] = [];
    const rows = 8;
    const cols = 6;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        newBubbles.push({
          id: r * cols + c,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          x: c,
          y: r,
        });
      }
    }
    setBubbles(newBubbles);
    setScore(0);
    setPoppedCount(0);
    setTimeLeft(level.timeLimit || 60);
    setGameState('playing');
  }, [level]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    if (gameState !== 'playing') return;
    if (level.timeLimit) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setGameState('lost');
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameState, level.timeLimit]);

  const handlePop = (id: number) => {
    if (gameState !== 'playing') return;

    const bubble = bubbles.find(b => b.id === id);
    if (!bubble) return;

    // Find connected bubbles of same color
    const connected: number[] = [];
    const queue = [bubble];
    const visited = new Set([id]);

    while (queue.length > 0) {
      const current = queue.shift()!;
      connected.push(current.id);

      const neighbors = bubbles.filter(b => {
        if (visited.has(b.id)) return false;
        if (b.color !== bubble.color) return false;
        const dx = Math.abs(b.x - current.x);
        const dy = Math.abs(b.y - current.y);
        return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
      });

      neighbors.forEach(n => {
        visited.add(n.id);
        queue.push(n);
      });
    }

    if (connected.length >= 2) {
      const newBubbles = bubbles.map(b => 
        connected.includes(b.id) ? { ...b, isPopping: true } : b
      );
      setBubbles(newBubbles);

      setTimeout(() => {
        const remaining = bubbles.filter(b => !connected.includes(b.id));
        // Simple gravity: bubbles fall down
        // In a real game we'd implement more complex physics
        setBubbles(remaining);
        setScore(prev => prev + connected.length * 10);
        setPoppedCount(prev => {
          const next = prev + connected.length;
          if (next >= level.target) {
            setGameState('won');
            onLevelComplete(REWARDS.LEVEL_WIN);
          }
          return next;
        });
      }, 200);
    }
  };

  const theme = THEMES[level.theme];

  return (
    <div className={`fixed inset-0 flex flex-col ${theme.bg} transition-colors duration-500`}>
      <div className="p-6 flex justify-between items-center bg-white/50 backdrop-blur-md border-b border-slate-200">
        <button onClick={onBack} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-slate-800" />
        </button>
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Level {level.id}</span>
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-indigo-600" />
            <span className="font-black text-slate-800">{poppedCount} / {level.target}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full shadow-sm border border-slate-200">
          <Clock className="w-4 h-4 text-rose-500" />
          <span className="font-bold text-slate-800">{timeLeft}s</span>
        </div>
      </div>

      <div className="flex-1 relative p-4 flex items-center justify-center overflow-hidden">
        <div className="grid grid-cols-6 gap-2 w-full max-w-md aspect-[3/4] bg-white/30 p-4 rounded-3xl border-4 border-white/50 shadow-inner">
          {bubbles.map((b) => (
            <motion.button
              key={b.id}
              layout
              initial={{ scale: 0 }}
              animate={{ 
                scale: b.isPopping ? 1.5 : 1,
                opacity: b.isPopping ? 0 : 1,
                y: 0
              }}
              onClick={() => handlePop(b.id)}
              className="aspect-square rounded-full shadow-lg relative overflow-hidden group"
              style={{ backgroundColor: b.color }}
            >
              <div className="absolute top-1 left-1 w-1/3 h-1/3 bg-white/30 rounded-full blur-[2px]" />
              <div className="absolute inset-0 border-2 border-white/20 rounded-full" />
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {gameState !== 'playing' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-6 z-50"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[40px] p-8 w-full max-w-sm text-center shadow-2xl"
            >
              <div className={`w-24 h-24 mx-auto rounded-3xl flex items-center justify-center mb-6 ${gameState === 'won' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                {gameState === 'won' ? <Trophy className="w-12 h-12" /> : <Gamepad2 className="w-12 h-12" />}
              </div>
              <h2 className="text-3xl font-black text-slate-800 mb-2">
                {gameState === 'won' ? 'Level Clear!' : 'Game Over'}
              </h2>
              <p className="text-slate-500 mb-8">
                {gameState === 'won' ? `You earned ${REWARDS.LEVEL_WIN} coins!` : 'Don\'t give up, try again!'}
              </p>
              <div className="flex flex-col gap-3">
                <Button onClick={initGame} variant={gameState === 'won' ? 'secondary' : 'primary'}>
                  {gameState === 'won' ? 'Next Level' : 'Try Again'}
                </Button>
                <Button onClick={onBack} variant="ghost">
                  Back to Home
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const WalletScreen = ({ user, onNavigate }: { user: UserType | null, onNavigate: (s: string) => void }) => {
  const [history, setHistory] = useState<{ history: Transaction[], withdrawals: Withdrawal[] }>({ history: [], withdrawals: [] });

  useEffect(() => {
    api.getHistory().then(setHistory);
  }, []);

  return (
    <div className="flex flex-col gap-6 p-6 pb-24">
      <div className="flex items-center gap-4">
        <button onClick={() => onNavigate('home')} className="p-2 hover:bg-slate-100 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-black text-slate-800">My Wallet</h1>
      </div>

      <Card className="bg-slate-900 text-white border-none relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full -mr-16 -mt-16 blur-3xl" />
        <p className="opacity-60 text-sm font-medium uppercase tracking-wider">Total Balance</p>
        <div className="flex items-end gap-3 mt-2">
          <h2 className="text-4xl font-black">{user?.coins || 0}</h2>
          <span className="text-indigo-400 font-bold mb-1">Coins</span>
        </div>
        <div className="mt-8 flex gap-4">
          <Button onClick={() => onNavigate('redeem')} className="flex-1 bg-indigo-500 hover:bg-indigo-600">
            Redeem Now
          </Button>
        </div>
      </Card>

      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="font-bold text-slate-800">Recent History</h3>
          <button className="text-xs font-bold text-indigo-600 uppercase tracking-wider">View All</button>
        </div>
        
        <div className="flex flex-col gap-3">
          {history.history.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <History className="w-12 h-12 mx-auto mb-2 opacity-20" />
              <p>No transactions yet</p>
            </div>
          ) : (
            history.history.map((t) => (
              <Card key={t.id} className="flex items-center gap-4 py-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${t.type === 'earn' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                  {t.type === 'earn' ? <TrendingUp className="w-5 h-5" /> : <ChevronRight className="w-5 h-5 rotate-90" />}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-sm text-slate-800">{t.description}</p>
                  <p className="text-xs text-slate-400">{new Date(t.timestamp).toLocaleDateString()}</p>
                </div>
                <span className={`font-black ${t.type === 'earn' ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {t.type === 'earn' ? '+' : ''}{t.amount}
                </span>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const RedeemScreen = ({ user, onBack, onRedeem }: { user: UserType | null, onBack: () => void, onRedeem: () => void }) => {
  const [selectedRate, setSelectedRate] = useState(CONVERSION_RATES[0]);
  const [method, setMethod] = useState<'EasyPaisa' | 'JazzCash'>('EasyPaisa');
  const [account, setAccount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRedeem = async () => {
    if (!account) return alert('Please enter account number');
    if ((user?.coins || 0) < selectedRate.coins) return alert('Insufficient coins');

    setLoading(true);
    try {
      await api.redeemCoins(selectedRate.coins, selectedRate.money, method, account);
      alert('Withdrawal request submitted successfully!');
      onRedeem();
    } catch (e: any) {
      alert(e.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6 pb-24">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-black text-slate-800">Redeem Coins</h1>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="font-bold text-slate-800 px-1">Select Amount</h3>
        <div className="grid grid-cols-1 gap-3">
          {CONVERSION_RATES.map((rate) => (
            <button
              key={rate.coins}
              onClick={() => setSelectedRate(rate)}
              className={`p-5 rounded-3xl border-2 transition-all flex justify-between items-center ${selectedRate.coins === rate.coins ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 bg-white'}`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${selectedRate.coins === rate.coins ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  <Coins className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="font-black text-slate-800">{rate.coins} Coins</p>
                  <p className="text-xs text-slate-500">Conversion Reward</p>
                </div>
              </div>
              <span className="text-xl font-black text-indigo-600">Rs {rate.money}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="font-bold text-slate-800 px-1">Payment Method</h3>
        <div className="flex gap-3">
          <button
            onClick={() => setMethod('EasyPaisa')}
            className={`flex-1 p-4 rounded-2xl border-2 font-bold transition-all ${method === 'EasyPaisa' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-100 bg-white text-slate-400'}`}
          >
            EasyPaisa
          </button>
          <button
            onClick={() => setMethod('JazzCash')}
            className={`flex-1 p-4 rounded-2xl border-2 font-bold transition-all ${method === 'JazzCash' ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-100 bg-white text-slate-400'}`}
          >
            JazzCash
          </button>
        </div>
        <input
          type="text"
          placeholder="Account Number (03xx xxxxxxx)"
          value={account}
          onChange={(e) => setAccount(e.target.value)}
          className="w-full p-4 rounded-2xl border-2 border-slate-100 focus:border-indigo-600 outline-none font-medium"
        />
      </div>

      <div className="mt-4">
        <Button onClick={handleRedeem} disabled={loading} className="w-full py-4 text-lg">
          {loading ? 'Processing...' : `Redeem Rs ${selectedRate.money}`}
        </Button>
        <p className="text-center text-xs text-slate-400 mt-4 px-6">
          Withdrawals are processed within 24-48 hours. Minimum withdrawal is 2000 coins.
        </p>
      </div>
    </div>
  );
};

const LeaderboardScreen = ({ onBack }: { onBack: () => void }) => {
  const [leaders, setLeaders] = useState<any[]>([]);

  useEffect(() => {
    api.getLeaderboard().then(setLeaders);
  }, []);

  return (
    <div className="flex flex-col gap-6 p-6 pb-24">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-black text-slate-800">Leaderboard</h1>
      </div>

      <div className="flex flex-col gap-3">
        {leaders.map((l, i) => (
          <Card key={l.id} className="flex items-center gap-4 py-4">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm ${i === 0 ? 'bg-amber-100 text-amber-600' : i === 1 ? 'bg-slate-100 text-slate-600' : i === 2 ? 'bg-orange-100 text-orange-600' : 'bg-slate-50 text-slate-400'}`}>
              {i + 1}
            </div>
            <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-500">
              <User className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm text-slate-800">{l.id.substring(0, 8)}...</p>
              <p className="text-xs text-slate-400">Level {l.level}</p>
            </div>
            <div className="flex items-center gap-1 text-amber-600">
              <Coins className="w-4 h-4" />
              <span className="font-black">{l.coins}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const ProfileScreen = ({ user, onNavigate }: { user: UserType | null, onNavigate: (s: string) => void }) => {
  return (
    <div className="flex flex-col gap-6 p-6 pb-24">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-black text-slate-800">Profile</h1>
        <button className="p-2 bg-slate-100 rounded-full">
          <Settings className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      <div className="flex flex-col items-center gap-4 py-4">
        <div className="w-24 h-24 bg-indigo-100 rounded-[40px] flex items-center justify-center text-indigo-600 border-4 border-white shadow-xl">
          <User className="w-12 h-12" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-black text-slate-800">{user?.id.substring(0, 10)}...</h2>
          <p className="text-slate-500 font-medium">Player since Feb 2026</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card className="flex flex-col items-center gap-1 py-4">
          <span className="text-2xl font-black text-indigo-600">{user?.level || 1}</span>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Level</span>
        </Card>
        <Card className="flex flex-col items-center gap-1 py-4">
          <span className="text-2xl font-black text-amber-600">{user?.coins || 0}</span>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Coins</span>
        </Card>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="font-bold text-slate-800 px-1">Refer & Earn</h3>
        <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-none">
          <p className="text-sm opacity-80 mb-2">Invite friends and get 50 coins each!</p>
          <div className="flex items-center justify-between bg-white/20 p-3 rounded-2xl backdrop-blur-md">
            <span className="font-black tracking-widest">{user?.referral_code || 'LOADING...'}</span>
            <button className="p-2 hover:bg-white/20 rounded-xl transition-colors">
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </Card>
      </div>

      <div className="flex flex-col gap-2">
        <button className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 font-bold text-slate-700">
          <div className="flex items-center gap-3">
            <Info className="w-5 h-5 text-slate-400" />
            <span>How to Play</span>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300" />
        </button>
        <button className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 font-bold text-slate-700">
          <div className="flex items-center gap-3">
            <Star className="w-5 h-5 text-slate-400" />
            <span>Rate Us</span>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300" />
        </button>
      </div>

      <p className="text-center text-[10px] text-slate-400 mt-4 px-8 leading-relaxed">
        Disclaimer: Coins are game rewards for gameplay and not gambling. 
        Bubble Earn is a skill-based play-to-earn platform.
      </p>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [screen, setScreen] = useState('home');
  const [user, setUser] = useState<UserType | null>(null);

  const refreshUser = useCallback(async () => {
    const data = await api.getUser();
    setUser(data);
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const handleLevelComplete = async (coins: number) => {
    await api.earnCoins(coins, `Level ${user?.level} Completion`);
    refreshUser();
  };

  const renderScreen = () => {
    switch (screen) {
      case 'game':
        return <GameScreen onBack={() => setScreen('home')} user={user} onLevelComplete={handleLevelComplete} />;
      case 'wallet':
        return <WalletScreen user={user} onNavigate={setScreen} />;
      case 'redeem':
        return <RedeemScreen user={user} onBack={() => setScreen('wallet')} onRedeem={() => { setScreen('wallet'); refreshUser(); }} />;
      case 'leaderboard':
        return <LeaderboardScreen onBack={() => setScreen('home')} />;
      case 'profile':
        return <ProfileScreen user={user} onNavigate={setScreen} />;
      case 'daily':
        return (
          <div className="p-6 flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <button onClick={() => setScreen('home')} className="p-2 hover:bg-slate-100 rounded-full">
                <ArrowLeft className="w-6 h-6" />
              </button>
              <h1 className="text-2xl font-black text-slate-800">Daily Rewards</h1>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                <Card key={day} className={`flex flex-col items-center gap-2 p-4 ${day === 1 ? 'border-indigo-500 bg-indigo-50' : 'opacity-50'}`}>
                  <span className="text-xs font-bold text-slate-400">Day {day}</span>
                  <Coins className={`w-6 h-6 ${day === 1 ? 'text-amber-500' : 'text-slate-300'}`} />
                  <span className="font-black text-slate-800">{day * 5}</span>
                </Card>
              ))}
            </div>
            <Button onClick={() => { api.earnCoins(5, 'Daily Login'); refreshUser(); alert('Claimed 5 coins!'); setScreen('home'); }} className="mt-4">
              Claim Today's Reward
            </Button>
          </div>
        );
      default:
        return <HomeScreen onNavigate={setScreen} user={user} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 max-w-md mx-auto relative overflow-x-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>

      {screen !== 'game' && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-slate-100 px-6 py-3 flex justify-between items-center z-40 max-w-md mx-auto">
          <button onClick={() => setScreen('home')} className={`p-2 rounded-2xl transition-all ${screen === 'home' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-400 hover:bg-slate-50'}`}>
            <Home className="w-6 h-6" />
          </button>
          <button onClick={() => setScreen('game')} className={`p-2 rounded-2xl transition-all ${screen === 'game' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-400 hover:bg-slate-50'}`}>
            <Gamepad2 className="w-6 h-6" />
          </button>
          <button onClick={() => setScreen('wallet')} className={`p-2 rounded-2xl transition-all ${screen === 'wallet' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-400 hover:bg-slate-50'}`}>
            <Wallet className="w-6 h-6" />
          </button>
          <button onClick={() => setScreen('profile')} className={`p-2 rounded-2xl transition-all ${screen === 'profile' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-400 hover:bg-slate-50'}`}>
            <User className="w-6 h-6" />
          </button>
        </nav>
      )}
    </div>
  );
}
