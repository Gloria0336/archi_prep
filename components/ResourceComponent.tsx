import React, { useState, useEffect } from 'react';
import { SubjectType, TabType, CustomResource } from '../types';
import { explainConcept } from '../services/geminiService';
import { db, COLLECTIONS } from '../services/storageService';
import { Search, BookOpen, Calculator, Loader2, Sparkles, Database, Plus, Trash2, Save } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ResourceComponentProps {
  subject: SubjectType;
  type: TabType;
}

const ResourceComponent: React.FC<ResourceComponentProps> = ({ subject, type }) => {
  const [mode, setMode] = useState<'ai' | 'local'>('ai');
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Local DB
  const [localResources, setLocalResources] = useState<CustomResource[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newResource, setNewResource] = useState<Partial<CustomResource>>({});

  const refreshLocal = () => {
      const data = db.getAll<CustomResource>(COLLECTIONS.RESOURCES, subject);
      // Filter by type (textbook vs formula vs reg)
      setLocalResources(data.filter(r => r.type === type));
  };

  useEffect(() => {
      refreshLocal();
      setQuery('');
      setResult(null);
      setMode('ai');
  }, [subject, type]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    if (mode === 'ai') {
        setLoading(true);
        setResult(null);
        try {
            const isFormula = type === TabType.FORMULAS;
            const explanation = await explainConcept(subject, query, isFormula);
            setResult(explanation);
        } catch (error) {
            setResult("發生錯誤，請稍後再試。");
        } finally {
            setLoading(false);
        }
    } else {
        // Local Search
        const filtered = db.getAll<CustomResource>(COLLECTIONS.RESOURCES, subject)
            .filter(r => r.type === type)
            .filter(r => r.title.includes(query) || r.content.includes(query) || r.tags.includes(query));
        setLocalResources(filtered);
    }
  };

  const handleSaveToLocal = () => {
      if (!result) return;
      db.add(COLLECTIONS.RESOURCES, {
          subject,
          type,
          title: query,
          content: result,
          tags: ['AI Generated'],
          timestamp: Date.now()
      } as CustomResource, subject);
      refreshLocal();
      alert('已儲存至知識庫');
  };

  const handleAddManual = () => {
      if(!newResource.title || !newResource.content) return;
      db.add(COLLECTIONS.RESOURCES, {
          subject,
          type,
          title: newResource.title,
          content: newResource.content,
          tags: [], // Could add tag input
          timestamp: Date.now()
      } as CustomResource, subject);
      setIsAdding(false);
      setNewResource({});
      refreshLocal();
  };

  const handleDelete = (id: string) => {
      if(confirm('確定刪除?')) {
          db.delete(COLLECTIONS.RESOURCES, id, subject);
          refreshLocal();
      }
  };

  const getPlaceholder = () => {
    if (type === TabType.FORMULAS) return "輸入公式名稱 (例如: 彎矩分配法)...";
    if (type === TabType.REG_SEARCH) return "輸入法規關鍵字...";
    return "輸入講義主題...";
  };

  const getIcon = () => {
    if (type === TabType.FORMULAS) return <Calculator className="w-5 h-5" />;
    if (type === TabType.REG_SEARCH) return <Search className="w-5 h-5" />;
    return <BookOpen className="w-5 h-5" />;
  };

  if (isAdding) {
      return (
          <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-sm border border-slate-200">
              <h3 className="text-xl font-bold mb-4">新增{type}資料</h3>
              <div className="space-y-4">
                  <div>
                      <label className="block text-sm font-medium mb-1">標題/關鍵字</label>
                      <input className="w-full border p-2 rounded" value={newResource.title || ''} onChange={e => setNewResource({...newResource, title: e.target.value})} />
                  </div>
                  <div>
                      <label className="block text-sm font-medium mb-1">內容 (支援 Markdown)</label>
                      <textarea className="w-full border p-2 rounded h-64" value={newResource.content || ''} onChange={e => setNewResource({...newResource, content: e.target.value})} />
                  </div>
                  <div className="flex justify-end gap-2">
                      <button onClick={() => setIsAdding(false)} className="px-4 py-2 text-slate-600">取消</button>
                      <button onClick={handleAddManual} className="px-4 py-2 bg-slate-900 text-white rounded">儲存</button>
                  </div>
              </div>
          </div>
      )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
        <div className="flex justify-between items-start mb-6">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                {getIcon()}
                {type}
            </h2>
            
            <div className="flex bg-slate-100 p-1 rounded-lg">
                <button 
                    onClick={() => { setMode('ai'); setQuery(''); setResult(null); }}
                    className={`px-3 py-1 text-sm rounded transition flex items-center gap-1 ${mode === 'ai' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
                >
                    <Sparkles className="w-3 h-3" /> AI 查詢
                </button>
                <button 
                    onClick={() => { setMode('local'); refreshLocal(); setQuery(''); }}
                    className={`px-3 py-1 text-sm rounded transition flex items-center gap-1 ${mode === 'local' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
                >
                    <Database className="w-3 h-3" /> 知識庫
                </button>
            </div>
        </div>
        
        <form onSubmit={handleSearch} className="relative mb-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={mode === 'local' ? `搜尋我的${type}庫...` : getPlaceholder()}
            className="w-full pl-4 pr-12 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 outline-none"
          />
          {mode === 'ai' && (
            <button 
                type="submit" 
                disabled={loading}
                className="absolute right-2 top-2 p-1.5 bg-slate-900 text-white rounded-md hover:bg-slate-800 disabled:bg-slate-400"
            >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            </button>
          )}
        </form>

        {mode === 'local' && (
            <div className="flex justify-end">
                <button onClick={() => setIsAdding(true)} className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                    <Plus className="w-4 h-4" /> 新增資料
                </button>
            </div>
        )}
      </div>

      {/* AI Result Area */}
      {mode === 'ai' && result && (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 animate-in fade-in zoom-in-95 relative">
           <button 
                onClick={handleSaveToLocal}
                className="absolute top-4 right-4 text-slate-400 hover:text-blue-600 transition"
                title="儲存至知識庫"
           >
               <Save className="w-5 h-5" />
           </button>
           <div className="prose prose-slate max-w-none">
             <ReactMarkdown>{result}</ReactMarkdown>
           </div>
        </div>
      )}

      {/* Local DB List */}
      {mode === 'local' && (
          <div className="space-y-4">
              {localResources.map(res => (
                  <div key={res.id} className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm group">
                      <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-lg text-slate-800">{res.title}</h3>
                          <button onClick={() => handleDelete(res.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition">
                              <Trash2 className="w-4 h-4" />
                          </button>
                      </div>
                      <div className="prose prose-sm prose-slate max-w-none line-clamp-6">
                           <ReactMarkdown>{res.content}</ReactMarkdown>
                      </div>
                  </div>
              ))}
              {localResources.length === 0 && (
                  <div className="text-center text-slate-400 py-10">知識庫中沒有相關資料</div>
              )}
          </div>
      )}
    </div>
  );
};

export default ResourceComponent;