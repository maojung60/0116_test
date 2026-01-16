
import React, { useState } from 'react';
import { Participant } from '../types';
// Fix: Added 'Users' to the import list from 'lucide-react'
import { Upload, Trash2, ClipboardList, CheckCircle, Users } from 'lucide-react';

interface DataInputViewProps {
  participants: Participant[];
  onUpdate: (list: Participant[]) => void;
  onProceed: () => void;
}

const DataInputView: React.FC<DataInputViewProps> = ({ participants, onUpdate, onProceed }) => {
  const [rawText, setRawText] = useState('');

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setRawText(e.target.value);
    const names = e.target.value
      .split(/[\n,]/)
      .map(n => n.trim())
      .filter(n => n.length > 0);
    
    const newList: Participant[] = names.map((name, index) => ({
      id: `${Date.now()}-${index}`,
      name
    }));
    onUpdate(newList);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const names = content
        .split(/[\n\r,]/)
        .map(n => n.trim())
        .filter(n => n.length > 0);
      
      const newList: Participant[] = names.map((name, index) => ({
        id: `${Date.now()}-${index}`,
        name
      }));
      onUpdate(newList);
      setRawText(names.join('\n'));
    };
    reader.readAsText(file);
  };

  const clearAll = () => {
    setRawText('');
    onUpdate([]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-slate-800">
            <ClipboardList className="w-5 h-5 text-indigo-500" />
            資料來源
          </h2>
          {participants.length > 0 && (
            <button 
              onClick={clearAll}
              className="text-red-500 text-sm flex items-center gap-1 hover:text-red-600 transition-colors"
            >
              <Trash2 className="w-4 h-4" /> 移除全部
            </button>
          )}
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-600">CSV 檔案上傳</span>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-200 border-dashed rounded-xl hover:border-indigo-400 transition-colors cursor-pointer relative group">
              <div className="space-y-1 text-center">
                <Upload className="mx-auto h-10 w-10 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                <div className="flex text-sm text-slate-600">
                  <span className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500">
                    點擊上傳
                  </span>
                  <p className="pl-1 text-slate-400">或拖拽檔案至此</p>
                </div>
                <p className="text-xs text-slate-400">僅支援 .csv 或 .txt (每行一個姓名)</p>
              </div>
              <input 
                type="file" 
                accept=".csv,.txt" 
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
              />
            </div>
          </label>

          <div className="relative">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-slate-400">或者手動輸入</span>
            </div>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-slate-600">參與者姓名名單</span>
            <textarea
              rows={8}
              value={rawText}
              onChange={handleTextChange}
              placeholder="每行輸入一個姓名，或使用逗號分隔..."
              className="mt-1 block w-full rounded-xl border-slate-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-4 border"
            ></textarea>
          </label>
        </div>

        {participants.length > 0 && (
          <button 
            onClick={onProceed}
            className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-2"
          >
            下一步：開始活動 <CheckCircle className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
        <h2 className="text-lg font-semibold flex items-center gap-2 text-slate-800 mb-6">
          <Users className="w-5 h-5 text-indigo-500" />
          預覽名單 ({participants.length})
        </h2>
        
        <div className="flex-grow overflow-y-auto max-h-[500px] pr-2 scrollbar-thin scrollbar-thumb-slate-200">
          {participants.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 py-20">
              <Users className="w-16 h-16 opacity-10 mb-4" />
              <p>尚未加入任何成員</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {participants.map((p, idx) => (
                <div key={p.id} className="bg-slate-50 px-3 py-2 rounded-lg text-sm text-slate-700 flex items-center gap-2 border border-slate-100">
                  <span className="text-xs text-slate-300 font-mono">{idx + 1}.</span>
                  <span className="truncate">{p.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataInputView;
