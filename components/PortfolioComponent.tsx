import React, { useState, useEffect } from 'react';
import { PortfolioItem } from '../types';
import { Plus, Image as ImageIcon, Trash2 } from 'lucide-react';
import { db, COLLECTIONS } from '../services/storageService';

const PortfolioComponent: React.FC = () => {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newItem, setNewItem] = useState<Partial<PortfolioItem>>({});
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const refreshItems = () => {
      setItems(db.getAll<PortfolioItem>(COLLECTIONS.PORTFOLIO));
  };

  useEffect(() => {
    refreshItems();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewItem({ ...newItem, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.title || !newItem.description) return;

    db.add(COLLECTIONS.PORTFOLIO, {
        title: newItem.title,
        description: newItem.description,
        imageUrl: newItem.imageUrl || `https://picsum.photos/400/300?random=${Math.random()}`,
        timestamp: Date.now()
    } as PortfolioItem);

    refreshItems();
    setIsAdding(false);
    setNewItem({});
  };

  const handleDelete = (id: string) => {
      if(confirm('確定刪除此作品紀錄?')) {
          db.delete(COLLECTIONS.PORTFOLIO, id);
          refreshItems();
      }
  }

  if (isAdding) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow border border-slate-200">
        <h3 className="text-lg font-bold mb-4">新增作品紀錄</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">作品名稱</label>
            <input
              required
              className="w-full border p-2 rounded"
              value={newItem.title || ''}
              onChange={e => setNewItem({ ...newItem, title: e.target.value })}
            />
          </div>
          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">作品圖片</label>
             <div className="flex items-center gap-4">
                <input 
                    type="file" 
                    accept="image/*" 
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    className="hidden"
                />
                <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 border border-slate-300 rounded hover:bg-slate-50 text-sm"
                >
                    上傳圖片
                </button>
                {newItem.imageUrl && <span className="text-xs text-green-600">已選擇圖片</span>}
             </div>
             {newItem.imageUrl && (
                 <img src={newItem.imageUrl} alt="Preview" className="mt-2 h-32 object-cover rounded border" />
             )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">設計理念/筆記</label>
            <textarea
              required
              className="w-full border p-2 rounded h-32"
              value={newItem.description || ''}
              onChange={e => setNewItem({ ...newItem, description: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 text-slate-600">取消</button>
            <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded">儲存</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800">我的作品集</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-slate-900 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-slate-800"
        >
          <Plus className="w-4 h-4" /> 新增作品
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(item => (
          <div key={item.id} className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition group">
            <div className="h-48 overflow-hidden bg-slate-100 relative">
               <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
               <button 
                onClick={() => handleDelete(item.id)}
                className="absolute top-2 right-2 bg-white/80 p-1.5 rounded-full text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
               >
                   <Trash2 className="w-4 h-4" />
               </button>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-lg mb-2 text-slate-900">{item.title}</h3>
              <p className="text-slate-600 text-sm line-clamp-3">{item.description}</p>
              <p className="text-xs text-slate-400 mt-3">{new Date(item.timestamp).toLocaleDateString()}</p>
            </div>
          </div>
        ))}
        {items.length === 0 && (
            <div className="col-span-full text-center py-20 text-slate-400 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
                <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-20" />
                尚無作品紀錄
            </div>
        )}
      </div>
    </div>
  );
};

export default PortfolioComponent;