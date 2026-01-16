
import React, { useState, useCallback } from 'react';
import { Participant, Group } from '../types';
import { Users, Shuffle, Wand2, Download, Check } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

interface GroupingViewProps {
  participants: Participant[];
}

const GroupingView: React.FC<GroupingViewProps> = ({ participants }) => {
  const [groupSize, setGroupSize] = useState<number>(4);
  const [groups, setGroups] = useState<Group[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [namingTheme, setNamingTheme] = useState('科技創新');

  const generateGroups = useCallback(async () => {
    if (participants.length === 0) return;
    setIsGenerating(true);

    const shuffled = [...participants].sort(() => Math.random() - 0.5);
    const result: Group[] = [];
    
    for (let i = 0; i < shuffled.length; i += groupSize) {
      result.push({
        id: Math.floor(i / groupSize) + 1,
        name: `第 ${Math.floor(i / groupSize) + 1} 組`,
        members: shuffled.slice(i, i + groupSize)
      });
    }

    setGroups(result);

    // Call Gemini to get creative group names
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `我們正在進行公司團隊活動，總共有 ${result.length} 個小組。請根據「${namingTheme}」這個主題，為這 ${result.length} 個小組分別取一個充滿創意且專業、好記的中文隊名。`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              names: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'List of creative group names'
              }
            },
            required: ["names"]
          }
        }
      });

      const data = JSON.parse(response.text);
      if (data.names && data.names.length >= result.length) {
        setGroups(prev => prev.map((g, idx) => ({
          ...g,
          name: data.names[idx]
        })));
      }
    } catch (error) {
      console.error("AI naming failed, using defaults", error);
    } finally {
      setIsGenerating(false);
    }
  }, [participants, groupSize, namingTheme]);

  const themes = ['科技創新', '美食家', '漫威英雄', '自然元素', '古代武俠', '星際探索'];

  return (
    <div className="space-y-8">
      {/* Control Panel */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">每組人數</label>
            <input 
              type="number" 
              min="2" 
              max={participants.length}
              value={groupSize}
              onChange={(e) => setGroupSize(parseInt(e.target.value) || 2)}
              className="w-full px-4 py-3 rounded-xl border-slate-200 focus:ring-indigo-500 focus:border-indigo-500 border text-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">命名主題 (AI 生成)</label>
            <select 
              value={namingTheme}
              onChange={(e) => setNamingTheme(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-slate-200 focus:ring-indigo-500 focus:border-indigo-500 border"
            >
              {themes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <button 
            onClick={generateGroups}
            disabled={isGenerating || participants.length === 0}
            className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              isGenerating ? 'bg-slate-100 text-slate-400' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100'
            }`}
          >
            {isGenerating ? "生成中..." : "開始自動分組"}
            <Shuffle className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Results */}
      {groups.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group) => (
            <div key={group.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden group hover:border-indigo-200 transition-colors">
              <div className="bg-indigo-50 p-4 flex items-center justify-between border-b border-indigo-100">
                <h4 className="font-bold text-indigo-700 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs">#{group.id}</span>
                  {group.name}
                </h4>
                <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-1 rounded-full font-medium">
                  {group.members.length} 人
                </span>
              </div>
              <div className="p-4 space-y-2">
                {group.members.map((member, mIdx) => (
                  <div key={member.id} className="flex items-center gap-3 text-slate-600 py-1.5 border-b border-slate-50 last:border-0">
                    <div className="w-2 h-2 rounded-full bg-slate-200"></div>
                    <span className="text-sm font-medium">{member.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {groups.length === 0 && !isGenerating && (
        <div className="bg-white rounded-2xl p-20 flex flex-col items-center justify-center border border-dashed border-slate-200 opacity-60">
          <Wand2 className="w-16 h-16 text-slate-300 mb-4" />
          <h3 className="text-xl font-medium text-slate-500">準備好進行分組了嗎？</h3>
          <p className="text-slate-400 mt-2">點擊上方按鈕，AI 將為您規劃最佳團隊</p>
        </div>
      )}
    </div>
  );
};

export default GroupingView;
