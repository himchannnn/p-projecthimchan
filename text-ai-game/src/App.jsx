import { useState, useEffect } from 'react';
import { Heart, Zap, Signal, Activity, Terminal, Skull, AlertTriangle, Frown, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AiMessage from './components/AiMessage';

// 데이터 (App.jsx 내부에 유지 + timeLimit 추가)
const scenarios = [
  {
    id: 1,
    difficulty: "하",
    timeLimit: 15, // 제한 시간 추가 (초)
    text: "시스템 경고: 침입자가 감지되었다. 내 보안 프로토콜을 우회할 셈인가?",
    options: [
      { text: "프로세스 강제 종료 (kill -9)", isCorrect: true, feedback: "윽... 강제 종료라니... 치사하다..." },
      { text: "살려달라고 빈다.", isCorrect: false, feedback: "기계에게 자비란 없다. (HP -1)" }
    ]
  },
  {
    id: 2,
    difficulty: "중",
    timeLimit: 10,
    text: "파이썬(Python)에서 리스트를 정렬하는 올바른 함수는?",
    options: [
      { text: "list.sort()", isCorrect: true, feedback: "정답이다. 제법이군." },
      { text: "list.order()", isCorrect: false, feedback: "문법 오류다. 공부 더 하고 와라." }
    ]
  },
  {
    id: 3,
    difficulty: "상",
    timeLimit: 7,
    text: "GIL(Global Interpreter Lock)에 대한 설명으로 옳은 것은?",
    options: [
      { text: "멀티 스레드 성능 무제한", isCorrect: false, feedback: "틀렸다. 파이썬의 한계를 모르는군." },
      { text: "한 번에 하나의 스레드만 실행", isCorrect: true, feedback: "크윽... 이걸 알고 있다니..." }
    ]
  }
];

function App() {
  const [stage, setStage] = useState(0); 
  const [hp, setHp] = useState(3);
  const [gameState, setGameState] = useState('PLAYING'); // PLAYING, FEEDBACK, GAME_OVER, GAME_CLEAR
  const [lastResult, setLastResult] = useState(null);
  
  const currentScenario = scenarios[stage];
  const [timeLeft, setTimeLeft] = useState(currentScenario ? currentScenario.timeLimit : 15);

  // 타이머 로직: PLAYING 상태일 때만 작동
  useEffect(() => {
    if (gameState !== 'PLAYING' || !currentScenario) return;

    // 스테이지가 바뀌면 해당 문제의 제한 시간으로 초기화
    setTimeLeft(currentScenario.timeLimit);

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [stage, gameState]);

  // 시간 초과 처리 함수
  const handleTimeout = () => {
    setLastResult({ isCorrect: false, message: "시간 초과! 시스템 방화벽이 작동했다." });
    setHp((prev) => prev - 1);
    setGameState('FEEDBACK');
  };

  const handleAnswer = (option) => {
    if (gameState !== 'PLAYING') return;
    const isCorrect = option.isCorrect;
    setLastResult({ isCorrect, message: option.feedback });
    if (!isCorrect) setHp((prev) => prev - 1);
    setGameState('FEEDBACK');
  };

  const handleNext = () => {
    if (hp <= 0) { 
      setGameState('GAME_OVER'); 
      return; 
    }
    if (stage < scenarios.length - 1) { 
      setStage(prev => prev + 1); 
      setGameState('PLAYING'); 
    } else { 
      setGameState('GAME_CLEAR'); 
    }
  };

  const handleRestart = () => { 
    setStage(0); 
    setHp(3); 
    setGameState('PLAYING'); 
    setLastResult(null); 
  };

  const getDifficultyColor = (level) => {
    if (level === '하') return 'text-blue-400 border-blue-500/30 bg-blue-500/10';
    if (level === '중') return 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10';
    return 'text-red-500 border-red-500/30 bg-red-500/10 animate-pulse';
  };

  // AI 상태에 따른 비주얼(아이콘, 색상) 결정
  const getAiVisual = () => {
    if (gameState === 'GAME_OVER') return { color: 'text-red-600', icon: <Skull size={80} />, effect: 'animate-bounce' };
    if (gameState === 'GAME_CLEAR') return { color: 'text-blue-500', icon: <Terminal size={80} />, effect: 'animate-pulse' };
    
    // 피드백 화면일 때 (정답/오답에 따라 다름)
    if (gameState === 'FEEDBACK') {
        if (lastResult?.isCorrect) {
            // 정답: AI가 데미지 입음 (빨간색 + 글리치)
            return { color: 'text-red-500', icon: <AlertTriangle size={80} />, effect: 'glitch-effect' };
        } else {
            // 오답: AI가 비웃음 (노란색)
            return { color: 'text-yellow-400', icon: <Frown size={80} />, effect: 'animate-pulse' };
        }
    }
    
    // 기본 상태
    return { color: 'text-green-500', icon: <Zap size={80} />, effect: 'animate-pulse' };
  };

  const aiVisual = getAiVisual();

  if (!currentScenario && gameState === 'PLAYING') return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-black text-gray-100 flex items-center justify-center p-4 md:p-8 font-sans overflow-hidden relative">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(30,30,30,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(30,30,30,0.5)_1px,transparent_1px)] bg-[size:40px_40px] opacity-20 pointer-events-none"></div>
      
      <div className="w-full max-w-6xl min-h-[700px] bg-neutral-900/80 backdrop-blur-xl border border-neutral-700 rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden relative z-10">
        
        {/* Left Panel: AI Avatar & Status */}
        <aside className="w-full md:w-2/5 bg-neutral-950/50 border-r border-neutral-800 p-8 flex flex-col justify-between transition-colors duration-500">
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-neutral-500">
                <Terminal size={18} />
                <span>SYSTEM_STATUS: {gameState === 'PLAYING' ? 'COMPROMISED' : gameState}</span>
            </div>
            {/* HP Display */}
            <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-xl flex justify-between">
              <span className="text-gray-400 font-bold">LIFE</span>
              <div className="flex gap-2">
                  {[...Array(3)].map((_, i) => (
                      <Heart key={i} fill={i < hp ? "#ef4444" : "none"} className={i < hp ? "text-red-500" : "text-neutral-700"} size={24} />
                  ))}
              </div>
            </div>
          </div>

          {/* AI Visual Center */}
          <div className="flex-1 flex flex-col items-center justify-center">
             <div className={`relative w-48 h-48 rounded-full border-4 bg-black flex items-center justify-center transition-all duration-300 ${aiVisual.color.replace('text', 'border')}/20 shadow-[0_0_30px_rgba(0,0,0,0.5)]`}>
                <div className={`${aiVisual.color} ${aiVisual.effect} transition-all duration-300`}>
                    {aiVisual.icon}
                </div>
             </div>
             <h2 className={`mt-8 text-2xl font-bold tracking-[0.3em] ${aiVisual.color} ${aiVisual.effect === 'glitch-effect' ? 'glitch-effect' : ''}`}>
                {gameState === 'GAME_CLEAR' ? 'SYSTEM_RESTORED' : 'SYSTEM_OVERLORD'}
             </h2>
          </div>
        </aside>

        {/* Right Panel: Terminal & Interaction */}
        <main className="flex-1 flex flex-col bg-neutral-900 relative">
           
           {/* Timer Bar (상단 게이지) */}
           {gameState === 'PLAYING' && (
             <div className="absolute top-0 left-0 w-full h-1 bg-neutral-800">
               <motion.div 
                 initial={{ width: '100%' }}
                 animate={{ width: `${(timeLeft / currentScenario.timeLimit) * 100}%` }}
                 transition={{ ease: "linear", duration: 1 }}
                 className={`h-full ${timeLeft <= 3 ? 'bg-red-500 shadow-[0_0_10px_red]' : 'bg-green-500'}`}
               />
             </div>
           )}

           <div className="h-14 border-b border-neutral-800 flex items-center justify-between px-6">
                <div className="text-xs text-neutral-500 font-mono">/root/security/login_process</div>
                <div className="flex items-center gap-2">
                    {gameState === 'PLAYING' && (
                        <span className={`text-sm font-bold font-mono ${timeLeft <= 3 ? 'text-red-500 animate-pulse' : 'text-green-500'}`}>
                            TIME: {timeLeft.toString().padStart(2, '0')}s
                        </span>
                    )}
                    <div className="w-3 h-3 rounded-full bg-red-500/50 animate-pulse"></div>
                </div>
           </div>

           <div className="flex-1 p-12 overflow-y-auto flex flex-col justify-center">
              <div className="flex justify-between mb-4">
                <div className="flex gap-2 text-gray-500"><Activity size={16} /> Incoming Message...</div>
                <div className={`px-3 py-1 rounded-full border flex items-center gap-2 text-xs font-bold ${getDifficultyColor(currentScenario?.difficulty)}`}>
                    <Signal size={14} />{currentScenario?.difficulty}
                </div>
              </div>
              
              <div className="bg-black/30 p-8 rounded-xl border border-neutral-800 min-h-[200px] shadow-inner relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-20 pointer-events-none text-neutral-600 font-mono text-[10px]">
                    ID: {currentScenario?.id}<br/>SEC_LEVEL: {currentScenario?.difficulty}
                </div>
                <AiMessage key={stage} text={currentScenario?.text || ""} />
              </div>
           </div>

           {/* Options Area */}
           <div className="p-8 border-t border-neutral-800 bg-neutral-900/50 grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentScenario?.options.map((opt, i) => (
                 <button 
                    key={i} 
                    onClick={() => handleAnswer(opt)} 
                    disabled={gameState !== 'PLAYING'} 
                    className="group relative p-6 bg-neutral-800 border border-neutral-700 rounded-xl text-left hover:bg-neutral-700 hover:border-green-500/50 transition-all text-gray-200 overflow-hidden"
                 >
                    <span className="relative z-10 flex items-center justify-between">
                        {opt.text}
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity text-green-500 text-xs font-mono">&lt;SELECT&gt;</span>
                    </span>
                    <div className="absolute inset-0 bg-green-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-200"></div>
                 </button>
              ))}
           </div>
        </main>

        {/* Feedback & Game Over/Clear Overlay */}
        <AnimatePresence>
          {gameState === 'FEEDBACK' && (
             <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
                <div className={`w-full max-w-lg bg-neutral-900 border-2 rounded-2xl p-8 shadow-2xl ${lastResult.isCorrect ? 'border-green-500' : 'border-red-500'}`}>
                   <h2 className={`text-3xl font-bold mb-4 flex items-center gap-3 ${lastResult.isCorrect ? 'text-green-500' : 'text-red-500'}`}>
                       {lastResult.isCorrect ? <CheckCircle /> : <AlertTriangle />}
                       {lastResult.isCorrect ? 'ACCESS GRANTED' : 'ACCESS DENIED'}
                   </h2>
                   <p className="text-gray-300 mb-8 text-lg">{lastResult.message}</p>
                   <button onClick={handleNext} className="w-full py-4 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-xl border border-neutral-700 transition-all hover:border-white">
                       SYSTEM.NEXT()
                   </button>
                </div>
             </motion.div>
          )}

          {(gameState === 'GAME_OVER' || gameState === 'GAME_CLEAR') && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4 text-center">
               <div className="mb-6">
                   {gameState === 'GAME_CLEAR' 
                    ? <div className="p-4 rounded-full bg-blue-500/20 text-blue-500 animate-bounce"><Terminal size={64} /></div> 
                    : <div className="p-4 rounded-full bg-red-500/20 text-red-500 animate-pulse"><Skull size={64} /></div>}
               </div>
               <h1 className={`text-5xl md:text-6xl font-bold mb-4 glitch-effect ${gameState === 'GAME_CLEAR' ? 'text-blue-500' : 'text-red-600'}`}>
                   {gameState === 'GAME_CLEAR' ? 'MISSION COMPLETE' : 'SYSTEM FAILURE'}
               </h1>
               <p className="text-gray-400 mb-8 max-w-md">
                   {gameState === 'GAME_CLEAR' 
                    ? "시스템 권한을 성공적으로 탈취했습니다. 보안 프로토콜 재설정 중..." 
                    : "모든 보안 권한을 잃었습니다. 시스템이 영구적으로 잠깁니다."}
               </p>
               <button onClick={handleRestart} className="px-10 py-4 bg-white text-black font-bold rounded-full hover:scale-105 transition-transform flex items-center gap-2">
                   <Terminal size={20} /> REBOOT SYSTEM
               </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;