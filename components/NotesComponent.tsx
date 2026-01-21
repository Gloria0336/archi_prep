import React, { useState, useEffect } from 'react';
import { Note, SubjectType } from '../types';
import { Plus, Trash2, Edit2, Save, FileText } from 'lucide-react';
import { db, COLLECTIONS } from '../services/storageService';

interface NotesComponentProps {
  subject: SubjectType;
}

const NotesComponent: React.FC<NotesComponentProps> = ({ subject }) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentNote, setCurrentNote] = useState<Partial<Note>>({});

  const refreshNotes = () => {
      setNotes(db.getAll<Note>(COLLECTIONS.NOTES, subject));
  };

  useEffect(() => {
    refreshNotes();
  }, [subject]);

  const handleAddNote = () => {
    setCurrentNote({ title: '', content: '' });
    setIsEditing(true);
  };

  const handleSaveNote = () => {
    if (!currentNote.title || !currentNote.content) return;

    const timestamp = Date.now();
    
    if (currentNote.id) {
        db.update(COLLECTIONS.NOTES, { ...currentNote, timestamp } as Note, subject);
    } else {
        db.add(COLLECTIONS.NOTES, {
            subject,
            title: currentNote.title!,
            content: currentNote.content!,
            timestamp
        } as Note, subject);
    }

    refreshNotes();
    setIsEditing(false);
    setCurrentNote({});
  };

  const handleDelete = (id: string) => {
    if (confirm('確定要刪除這則筆記嗎？')) {
      db.delete(COLLECTIONS.NOTES, id, subject);
      refreshNotes();
    }
  };

  const handleEdit = (note: Note) => {
    setCurrentNote(note);
    setIsEditing(true);
  };

  if (isEditing) {
    return (
      <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <h3 className="text-xl font-bold mb-6 text-slate-800">{currentNote.id ? '編輯筆記' : '新增筆記'}</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">標題</label>
            <input
              type="text"
              value={currentNote.title || ''}
              onChange={(e) => setCurrentNote({ ...currentNote, title: e.target.value })}
              className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-slate-500 outline-none"
              placeholder="例如：防火區劃重點..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">內容</label>
            <textarea
              value={currentNote.content || ''}
              onChange={(e) => setCurrentNote({ ...currentNote, content: e.target.value })}
              className="w-full h-64 p-2 border border-slate-300 rounded focus:ring-2 focus:ring-slate-500 outline-none resize-y"
              placeholder="輸入筆記內容..."
            />
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <button
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded"
            >
              取消
            </button>
            <button
              onClick={handleSaveNote}
              className="px-4 py-2 bg-slate-900 text-white rounded hover:bg-slate-800 flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> 儲存
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-5 h-5" />
            {subject}筆記本
        </h2>
        <button
          onClick={handleAddNote}
          className="bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 flex items-center gap-2 transition shadow-sm"
        >
          <Plus className="w-4 h-4" /> 新增筆記
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border border-slate-200 border-dashed">
          <p className="text-slate-400 mb-2">目前還沒有筆記</p>
          <p className="text-sm text-slate-400">點擊「新增筆記」開始記錄重點</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {notes.map(note => (
            <div key={note.id} className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg text-slate-800 line-clamp-1">{note.title}</h3>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEdit(note)} className="text-slate-400 hover:text-blue-600"><Edit2 className="w-4 h-4"/></button>
                    <button onClick={() => handleDelete(note.id)} className="text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4"/></button>
                </div>
              </div>
              <p className="text-slate-600 text-sm whitespace-pre-wrap line-clamp-4 h-20 overflow-hidden mb-3">
                {note.content}
              </p>
              <div className="text-xs text-slate-400 pt-3 border-t border-slate-100">
                更新於 {new Date(note.timestamp).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotesComponent;