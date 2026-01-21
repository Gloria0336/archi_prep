import React, { useEffect, useState } from 'react';
import { getDesignCases } from '../services/geminiService';
import { DesignCase } from '../types';
import { Loader2, Landmark, Plus, Trash2, Database, Sparkles } from 'lucide-react';
import { db, COLLECTIONS } from '../services/storageService';

const DesignCasesComponent: React.FC = () => {
    const [mode, setMode] = useState<'ai' | 'local'>('ai');
    const [cases, setCases] = useState<DesignCase[]>([]);
    const [localCases, setLocalCases] = useState<DesignCase[]>([]);
    const [loading, setLoading] = useState(false);
    
    // Form state
    const [isAdding, setIsAdding] = useState(false);
    const [newCase, setNewCase] = useState<Partial<DesignCase>>({});
    const [featureInput, setFeatureInput] = useState('');

    const fetchAICases = async () => {
        setLoading(true);
        const data = await getDesignCases();
        setCases(data);
        setLoading(false);
    };

    const refreshLocalCases = () => {
        setLocalCases(db.getAll(COLLECTIONS.DESIGN_CASES));
    };

    useEffect(() => {
        if (mode === 'ai' && cases.length === 0) fetchAICases();
        if (mode === 'local') refreshLocalCases();
    }, [mode]);

    const handleAddFeature = () => {
        if (!featureInput.trim()) return;
        setNewCase(prev => ({
            ...prev,
            features: [...(prev.features || []), featureInput.trim()]
        }));
        setFeatureInput('');
    };

    const handleSaveLocal = () => {
        if(!newCase.name || !newCase.architect) return;
        db.add(COLLECTIONS.DESIGN_CASES, {
            ...newCase,
            features: newCase.features || [],
            year: newCase.year || '',
            description: newCase.description || ''
        } as DesignCase);
        setIsAdding(false);
        setNewCase({});
        refreshLocalCases();
    };

    const handleDeleteLocal = (id: string) => {
        if(confirm('確定刪除此案例?')) {
            db.delete(COLLECTIONS.DESIGN_CASES, id);
            refreshLocalCases();
        }
    };

    if (isAdding) {
        return (
            <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                <h3 className="text-xl font-bold mb-4 text-slate-800">新增經典案例</h3>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">案例名稱</label>
                            <input className="w-full border p-2 rounded" value={newCase.name || ''} onChange={e => setNewCase({...newCase, name: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">建築師</label>
                            <input className="w-full border p-2 rounded" value={newCase.architect || ''} onChange={e => setNewCase({...newCase, architect: e.target.value})} />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">年份</label>
                        <input className="w-full border p-2 rounded" value={newCase.year || ''} onChange={e => setNewCase({...newCase, year: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">描述</label>
                        <textarea className="w-full border p-2 rounded h-24" value={newCase.description || ''} onChange={e => setNewCase({...newCase, description: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">特色 (輸入後按 Enter)</label>
                        <div className="flex gap-2">
                            <input 
                                className="flex-1 border p-2 rounded" 
                                value={featureInput} 
                                onChange={e => setFeatureInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleAddFeature()}
                            />
                            <button type="button" onClick={handleAddFeature} className="px-3 bg-slate-100 rounded">新增</button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {newCase.features?.map((f, i) => (
                                <span key={i} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">{f}</span>
                            ))}
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                        <button onClick={() => setIsAdding(false)} className="px-4 py-2 text-slate-600">取消</button>
                        <button onClick={handleSaveLocal} className="px-4 py-2 bg-slate-900 text-white rounded">儲存案例</button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                 <div className="flex gap-2 bg-white p-1 rounded-lg border border-slate-200">
                    <button 
                        onClick={() => setMode('ai')}
                        className={`px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition ${mode === 'ai' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        <Sparkles className="w-4 h-4" /> AI 推薦
                    </button>
                    <button 
                        onClick={() => setMode('local')}
                        className={`px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition ${mode === 'local' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        <Database className="w-4 h-4" /> 我的案例庫
                    </button>
                 </div>
                 
                 {mode === 'local' && (
                     <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm">
                         <Plus className="w-4 h-4" /> 新增案例
                     </button>
                 )}
            </div>
            
            {loading && mode === 'ai' && (
                <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                    <Loader2 className="w-8 h-8 animate-spin mb-4" />
                    <p>正在搜集經典建築案例...</p>
                </div>
            )}

            <div className="grid grid-cols-1 gap-6">
                {(mode === 'ai' ? cases : localCases).map((c, i) => (
                    <div key={c.id || i} className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row gap-6 group relative">
                         {mode === 'local' && (
                            <button 
                                onClick={() => c.id && handleDeleteLocal(c.id)}
                                className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-600 opacity-0 group-hover:opacity-100 transition"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        )}
                        <div className="md:w-1/3 h-48 bg-slate-100 rounded-md overflow-hidden shrink-0 flex items-center justify-center">
                            {mode === 'ai' ? (
                                <img src={`https://picsum.photos/400/300?random=${i+10}`} alt={c.name} className="w-full h-full object-cover" />
                            ) : (
                                <Landmark className="w-16 h-16 text-slate-300" />
                            )}
                        </div>
                        <div className="flex-1">
                            <div className="flex justify-between items-start mb-2 pr-8">
                                <h3 className="text-xl font-bold text-slate-900">{c.name}</h3>
                                <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded h-fit">{c.year}</span>
                            </div>
                            <p className="text-slate-700 font-medium mb-2">{c.architect}</p>
                            <p className="text-slate-600 text-sm mb-4 leading-relaxed whitespace-pre-wrap">{c.description}</p>
                            
                            <div>
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">建築特色</h4>
                                <div className="flex flex-wrap gap-2">
                                    {c.features.map((f, idx) => (
                                        <span key={idx} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded border border-blue-100">
                                            {f}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {mode === 'local' && localCases.length === 0 && (
                <div className="text-center py-20 text-slate-400 bg-slate-50 border-2 border-dashed border-slate-200 rounded-lg">
                    <Database className="w-12 h-12 mx-auto mb-2 opacity-20" />
                    尚無自訂案例，請點擊「新增案例」建立您的資料庫。
                </div>
            )}
        </div>
    );
};

export default DesignCasesComponent;