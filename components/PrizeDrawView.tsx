
import React, { useState, useEffect, useRef } from 'react';
import { Participant } from '../types';
import { Gift, RotateCcw, Award, History, Settings2, Sparkles } from 'lucide-react';
import confetti from 'https://cdn.skypack.dev/canvas-confetti';

interface PrizeDrawViewProps {
  participants: Participant[];
  onRemoveParticipant: (id: string) => void;
}

const PrizeDrawView: React.FC<PrizeDrawViewProps> = ({ participants, onRemoveParticipant }) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentName, setCurrentName] = useState('準備好了嗎？');
  const [winner, setWinner] = useState<Participant | null>(null);
  const [winnersHistory, setWinnersHistory] = useState<Participant[]>([]);
  const [shouldRemoveWinner, setShouldRemoveWinner] = useState(true);
  
  const timerRef = useRef<number | null>(null);

  const startDraw = () => {
    if (participants.length === 0) return;
    if (isDrawing) return;

    setIsDrawing(true);
    setWinner(null);

    let count = 0;
    const duration = 2500;
    const interval = 80;

    timerRef.current = window.setInterval(() => {
      const randomIndex = Math.floor(Math.random() * participants.length);
      setCurrentName(participants[randomIndex].name);
      count += interval;

      if (count >= duration) {
        clearInterval(timerRef.current!);
        const finalWinner = participants[Math.floor(Math.random() * participants.length)];
        finishDraw(finalWinner);
      }
    }, interval);
  };

  const finishDraw = (finalWinner: Participant) => {
    setWinner(finalWinner);
    setCurrentName(finalWinner.name);
    setIsDrawing(false);
    setWinnersHistory(prev => [finalWinner, ...prev]);
    
    // Trigger confetti
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#4f46e5', '#818cf8', '#c084fc']
    });

    if (shouldRemoveWinner) {
      onRemoveParticipant(finalWinner.id);
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Settings & Status */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-md font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-indigo-500" />
            抽籤設定
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
              <span className="text-sm text-slate-600 font-medium">抽中後移除名單</span>
              <button 
                onClick={() => setShouldRemoveWinner(!shouldRemoveWinner)}
                className={`w-12 h-6 rounded-full transition-colors relative ${shouldRemoveWinner ? 'bg-indigo-600' : 'bg-slate-300'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${shouldRemoveWinner ? 'translate-x-7' : 'translate-x-1'}`}></div>
              </button>
            </div>
            <div className="p-3 bg-indigo-50 rounded-xl text-xs text-indigo-600 leading-relaxed">
              目前名單中剩餘 <strong>{participants.length}</strong> 位。
              {shouldRemoveWinner ? " 抽中後該成員將無法參加下一輪。" : " 該成員可重複被抽中。"}
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col min-h-[300px]">
          <h3 className="text-md font-bold text-slate-800 mb-4 flex items-center gap-2">
            <History className="w-4 h-4 text-indigo-500" />
            中獎紀錄 ({winnersHistory.length})
          </h3>
          <div className="flex-grow overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-slate-200 max-h-[400px]">
            {winnersHistory.length === 0 ? (
              <p className="text-center text-slate-400 py-10 text-sm">尚無中獎紀錄</p>
            ) : (
              winnersHistory.map((w, idx) => (
                <div key={`${w.id}-${idx}`} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-center gap-3">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span className="font-semibold text-slate-700">{w.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-400">#{winnersHistory.length - idx}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Main Draw Area */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-12 rounded-3xl shadow-xl border border-slate-100 flex flex-col items-center justify-center text-center relative overflow-hidden">
          {/* Animated Background Decoration */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
          
          <div className={`mb-10 w-24 h-24 rounded-full flex items-center justify-center bg-indigo-100 ${isDrawing ? 'animate-pulse' : ''}`}>
             <Gift className={`w-12 h-12 text-indigo-600 ${isDrawing ? 'draw-animation' : ''}`} />
          </div>

          <div className="relative z-10">
            <h4 className="text-sm font-bold text-slate-400 tracking-widest uppercase mb-2">Current Draw</h4>
            <div className={`text-6xl md:text-8xl font-black transition-all duration-75 min-h-[1.2em] flex items-center justify-center ${
              isDrawing ? 'text-slate-800 blur-[2px]' : winner ? 'text-indigo-600 drop-shadow-lg scale-110' : 'text-slate-800'
            }`}>
              {currentName}
            </div>
            
            {winner && !isDrawing && (
              <div className="mt-4 flex flex-col items-center animate-bounce">
                <div className="flex items-center gap-2 text-indigo-500 font-bold text-xl">
                  <Sparkles className="w-6 h-6" />
                  恭喜中獎！
                  <Sparkles className="w-6 h-6" />
                </div>
              </div>
            )}
          </div>

          <div className="mt-16 w-full max-w-sm">
            <button 
              onClick={startDraw}
              disabled={isDrawing || participants.length === 0}
              className={`w-full py-5 rounded-2xl font-bold text-xl transition-all shadow-lg flex items-center justify-center gap-3 ${
                isDrawing || participants.length === 0
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 shadow-indigo-200'
              }`}
            >
              {isDrawing ? "抽籤中..." : participants.length === 0 ? "名單已空" : "立即抽籤"}
              {!isDrawing && participants.length > 0 && <RotateCcw className="w-6 h-6" />}
            </button>
            {participants.length === 0 && (
              <p className="mt-4 text-red-500 text-sm font-medium">請先回到名單管理加入參與者</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrizeDrawView;
