
import React, { useState, useCallback, useMemo } from 'react';
import { ViewMode, Participant, Group } from './types';
import DataInputView from './components/DataInputView';
import PrizeDrawView from './components/PrizeDrawView';
import GroupingView from './components/GroupingView';
import Navbar from './components/Navbar';
import { Users, Gift, FileText } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>(ViewMode.DATA_INPUT);
  const [participants, setParticipants] = useState<Participant[]>([]);

  const handleUpdateParticipants = useCallback((newList: Participant[]) => {
    setParticipants(newList);
  }, []);

  const totalParticipants = useMemo(() => participants.length, [participants]);

  const renderView = () => {
    switch (view) {
      case ViewMode.DATA_INPUT:
        return (
          <DataInputView 
            participants={participants} 
            onUpdate={handleUpdateParticipants} 
            onProceed={() => setView(ViewMode.PRIZE_DRAW)}
          />
        );
      case ViewMode.PRIZE_DRAW:
        return (
          <PrizeDrawView 
            participants={participants} 
            onRemoveParticipant={(id) => setParticipants(prev => prev.filter(p => p.id !== id))}
          />
        );
      case ViewMode.GROUPING:
        return (
          <GroupingView 
            participants={participants} 
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar currentView={view} setView={setView} />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          {/* Header Status */}
          <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                {view === ViewMode.DATA_INPUT && "名單匯入與管理"}
                {view === ViewMode.PRIZE_DRAW && "驚喜獎品抽籤"}
                {view === ViewMode.GROUPING && "創意團隊分組"}
              </h1>
              <p className="text-slate-500 mt-1">
                {view === ViewMode.DATA_INPUT && "上傳 CSV 或貼上姓名，開啟活動第一步"}
                {view === ViewMode.PRIZE_DRAW && "設置規則，為團隊帶來驚喜時刻"}
                {view === ViewMode.GROUPING && "自動分組並獲取由 AI 生成的趣味隊名"}
              </p>
            </div>
            <div className="flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-lg">
              <Users className="w-5 h-5 text-indigo-600" />
              <span className="font-semibold text-indigo-700">{totalParticipants}</span>
              <span className="text-indigo-400 text-sm">位參與者</span>
            </div>
          </div>

          {renderView()}
        </div>
      </main>

      <footer className="py-6 text-center text-slate-400 text-sm border-t border-slate-200">
        &copy; {new Date().getFullYear()} HR Talent Hub. 專業 HR 活動效率工具
      </footer>
    </div>
  );
};

export default App;
