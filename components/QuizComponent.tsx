import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SubjectType, QuizQuestion } from '../types';
import { generateQuizQuestions } from '../services/geminiService';
import { db, COLLECTIONS } from '../services/storageService';
import { Loader2, CheckCircle, XCircle, RefreshCw, AlertTriangle, Plus, Database, Sparkles, Trash2, Image as ImageIcon } from 'lucide-react';

interface QuizComponentProps {
  subject: SubjectType;
}

const QuizComponent: React.FC<QuizComponentProps> = ({ subject }) => {
  const [mode, setMode] = useState<'ai' | 'local'>('ai');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>([]);
  const [showResults, setShowResults] = useState(false);

  // Form
  const [isAdding, setIsAdding] = useState(false);
  const [newQuestion, setNewQuestion] = useState<Partial<QuizQuestion>>({ options: ['', '', '', ''], correctAnswerIndex: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchQuiz = useCallback(async () => {
    setLoading(true);
    setError(null);
    setShowResults(false);
    setSelectedAnswers([]);
    setQuestions([]);
    
    try {
      if (mode === 'ai') {
        const data = await generateQuizQuestions(subject);
        setQuestions(data);
        setSelectedAnswers(new Array(data.length).fill(null));
      } else {
        const data = db.getAll<QuizQuestion>(COLLECTIONS.QUIZ_QUESTIONS, subject);
        // Shuffle or select random for local quiz could be an enhancement, for now just show all or last 10
        const shuffled = data.sort(() => 0.5 - Math.random()).slice(0, 10);
        setQuestions(shuffled);
        setSelectedAnswers(new Array(shuffled.length).fill(null));
      }
    } catch (err) {
      setError("無法載入試題");
    } finally {
      setLoading(false);
    }
  }, [subject, mode]);

  useEffect(() => {
    fetchQuiz();
  }, [fetchQuiz]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewQuestion({ ...newQuestion, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveQuestion = () => {
      if (!newQuestion.question || newQuestion.options?.some(o => !o) || !newQuestion.explanation) return;
      db.add(COLLECTIONS.QUIZ_QUESTIONS, {
          ...newQuestion,
          subject
      } as QuizQuestion, subject);
      setIsAdding(false);
      setNewQuestion({ options: ['', '', '', ''], correctAnswerIndex: 0 });
      if (mode === 'local') fetchQuiz();
  };

  const handleDeleteQuestion = (id: string) => {
      if (confirm('確定刪除此題目?')) {
          db.delete(COLLECTIONS.QUIZ_QUESTIONS, id, subject);
          fetchQuiz();
      }
  }

  const handleAnswerSelect = (questionIndex: number, optionIndex: number) => {
    if (showResults) return;
    const newAnswers = [...selectedAnswers];
    newAnswers[questionIndex] = optionIndex;
    setSelectedAnswers(newAnswers);
  };

  const calculateScore = () => {
    if (questions.length === 0) return 0;
    let correct = 0;
    questions.forEach((q, i) => {
      if (selectedAnswers[i] === q.correctAnswerIndex) correct++;
    });
    return Math.round((correct / questions.length) * 100);
  };

  if (isAdding) {
      return (
          <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-sm border border-slate-200">
              <h3 className="text-xl font-bold mb-4">新增自訂試題</h3>
              <div className="space-y-4">
                  <div>
                      <label className="block text-sm font-medium mb-1">題目</label>
                      <textarea className="w-full border p-2 rounded" value={newQuestion.question || ''} onChange={e => setNewQuestion({...newQuestion, question: e.target.value})} />
                  </div>
                  
                  <div>
                     <label className="block text-sm font-medium mb-1">圖片 (選填)</label>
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
                            className="px-4 py-2 border border-slate-300 rounded hover:bg-slate-50 text-sm flex items-center gap-2"
                        >
                            <ImageIcon className="w-4 h-4" /> 上傳圖片
                        </button>
                        {newQuestion.imageUrl && <span className="text-xs text-green-600">已選擇圖片</span>}
                        {newQuestion.imageUrl && (
                            <button 
                                type="button" 
                                onClick={() => setNewQuestion({...newQuestion, imageUrl: undefined})}
                                className="text-xs text-red-500 hover:underline"
                            >
                                移除
                            </button>
                        )}
                     </div>
                     {newQuestion.imageUrl && (
                         <img src={newQuestion.imageUrl} alt="Preview" className="mt-2 h-32 object-contain rounded border bg-slate-50" />
                     )}
                  </div>

                  <div>
                      <label className="block text-sm font-medium mb-1">選項 (請勾選正確答案)</label>
                      {newQuestion.options?.map((opt, i) => (
                          <div key={i} className="flex items-center gap-2 mb-2">
                              <input 
                                type="radio" 
                                name="correct" 
                                checked={newQuestion.correctAnswerIndex === i} 
                                onChange={() => setNewQuestion({...newQuestion, correctAnswerIndex: i})}
                              />
                              <input 
                                className="flex-1 border p-2 rounded" 
                                placeholder={`選項 ${i+1}`}
                                value={opt}
                                onChange={e => {
                                    const newOpts = [...(newQuestion.options || [])];
                                    newOpts[i] = e.target.value;
                                    setNewQuestion({...newQuestion, options: newOpts});
                                }}
                              />
                          </div>
                      ))}
                  </div>
                  <div>
                      <label className="block text-sm font-medium mb-1">解析</label>
                      <textarea className="w-full border p-2 rounded h-24" value={newQuestion.explanation || ''} onChange={e => setNewQuestion({...newQuestion, explanation: e.target.value})} />
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                        <button onClick={() => setIsAdding(false)} className="px-4 py-2 text-slate-600">取消</button>
                        <button onClick={handleSaveQuestion} className="px-4 py-2 bg-slate-900 text-white rounded">儲存題目</button>
                  </div>
              </div>
          </div>
      );
  }

  return (
    <div className="max-w-3xl mx-auto pb-10">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
           <span className="bg-slate-200 text-slate-700 px-2 py-1 rounded text-sm">{subject}</span>
           刷題區
        </h2>
        
        <div className="flex items-center gap-2">
             <div className="flex bg-white rounded-lg border border-slate-200 p-1">
                <button 
                    onClick={() => setMode('ai')} 
                    className={`px-3 py-1 text-sm rounded transition flex items-center gap-1 ${mode === 'ai' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                    <Sparkles className="w-3 h-3" /> AI 隨機
                </button>
                <button 
                    onClick={() => setMode('local')} 
                    className={`px-3 py-1 text-sm rounded transition flex items-center gap-1 ${mode === 'local' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                    <Database className="w-3 h-3" /> 我的題庫
                </button>
             </div>
             
             <button 
                onClick={() => setIsAdding(true)}
                className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                title="新增試題"
             >
                 <Plus className="w-4 h-4" />
             </button>
        </div>
      </div>

      {loading && (
         <div className="flex flex-col items-center justify-center h-64 text-slate-500">
            <Loader2 className="w-10 h-10 animate-spin mb-4 text-slate-600" />
            <p>{mode === 'ai' ? 'AI 正在出題中...' : '正在載入題庫...'}</p>
        </div>
      )}

      {error && !loading && (
          <div className="flex flex-col items-center justify-center h-48 text-red-500">
             <AlertTriangle className="w-8 h-8 mb-2" />
             <p>{error}</p>
             <button onClick={fetchQuiz} className="mt-2 text-blue-600 underline">重試</button>
          </div>
      )}

      {!loading && !error && questions.length === 0 && mode === 'local' && (
          <div className="text-center py-20 text-slate-400 bg-slate-50 border-2 border-dashed border-slate-200 rounded-lg">
             <Database className="w-12 h-12 mx-auto mb-2 opacity-20" />
             您的題庫是空的，請點擊「+」新增題目。
          </div>
      )}

      {!loading && !error && questions.length > 0 && (
          <>
            <div className="space-y-6">
                {questions.map((q, qIndex) => (
                <div key={qIndex} className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 relative group">
                    {mode === 'local' && !showResults && q.id && (
                        <button 
                            onClick={() => handleDeleteQuestion(q.id!)}
                            className="absolute top-4 right-4 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    )}
                    <div className="mb-4">
                        <h3 className="text-lg font-medium text-slate-900 mb-3">
                            <span className="text-slate-400 mr-2">{qIndex + 1}.</span>
                            {q.question}
                        </h3>
                        {q.imageUrl && (
                            <div className="mb-4 rounded-lg overflow-hidden border border-slate-100 bg-slate-50 inline-block max-w-full">
                                <img 
                                    src={q.imageUrl} 
                                    alt={`Question ${qIndex + 1} image`}
                                    className="max-h-64 object-contain"
                                />
                            </div>
                        )}
                    </div>

                    <div className="space-y-3">
                    {q.options.map((option, oIndex) => {
                        const isSelected = selectedAnswers[qIndex] === oIndex;
                        const isCorrect = q.correctAnswerIndex === oIndex;
                        
                        let buttonClass = "w-full text-left p-3 rounded-md border transition-all flex justify-between items-center ";
                        
                        if (showResults) {
                        if (isCorrect) buttonClass += "bg-green-50 border-green-500 text-green-800 ";
                        else if (isSelected && !isCorrect) buttonClass += "bg-red-50 border-red-500 text-red-800 ";
                        else buttonClass += "border-slate-200 text-slate-500 opacity-60 ";
                        } else {
                        if (isSelected) buttonClass += "bg-slate-100 border-slate-500 text-slate-900 ring-1 ring-slate-500 ";
                        else buttonClass += "border-slate-200 hover:bg-slate-50 text-slate-700 ";
                        }

                        return (
                        <button
                            key={oIndex}
                            onClick={() => handleAnswerSelect(qIndex, oIndex)}
                            className={buttonClass}
                            disabled={showResults}
                        >
                            <span>{option}</span>
                            {showResults && isCorrect && <CheckCircle className="w-5 h-5 text-green-600" />}
                            {showResults && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-600" />}
                        </button>
                        );
                    })}
                    </div>
                    
                    {showResults && (
                        <div className="mt-4 p-4 bg-blue-50 text-blue-800 rounded-md text-sm border border-blue-100">
                            <p className="font-bold mb-1">解析：</p>
                            {q.explanation}
                        </div>
                    )}
                </div>
                ))}
            </div>

            {!showResults && (
                <div className="mt-8 text-center flex justify-center gap-4">
                     <button 
                        onClick={fetchQuiz} 
                        className="px-6 py-3 border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
                    >
                        <RefreshCw className="w-4 h-4 inline mr-2" /> 換一組
                    </button>
                    <button
                        onClick={() => setShowResults(true)}
                        disabled={selectedAnswers.includes(null)}
                        className={`px-8 py-3 rounded-lg font-bold text-white transition-colors ${
                            selectedAnswers.includes(null) 
                            ? 'bg-slate-300 cursor-not-allowed' 
                            : 'bg-slate-900 hover:bg-slate-800 shadow-lg'
                        }`}
                    >
                        {selectedAnswers.includes(null) ? `還有 ${selectedAnswers.filter(a => a === null).length} 題未作答` : '交卷'}
                    </button>
                </div>
            )}
          </>
      )}

      {showResults && (
          <div className="fixed bottom-6 right-6 bg-white p-6 rounded-xl shadow-xl border border-slate-200 animate-in slide-in-from-bottom-5">
              <h3 className="text-lg font-bold text-slate-800 mb-1">測驗結果</h3>
              <div className="text-3xl font-black text-slate-900 mb-2">{calculateScore()} 分</div>
              <button onClick={fetchQuiz} className="w-full bg-slate-900 text-white py-2 rounded hover:bg-slate-800 text-sm">再測一次</button>
          </div>
      )}
    </div>
  );
};

export default QuizComponent;