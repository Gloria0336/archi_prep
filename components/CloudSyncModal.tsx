import React, { useRef, useState } from 'react';
import { Cloud, Download, Upload, X, Check, AlertCircle } from 'lucide-react';
import { getBackupData, restoreBackupData } from '../services/storageService';

interface CloudSyncModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const CloudSyncModal: React.FC<CloudSyncModalProps> = ({ isOpen, onClose }) => {
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const handleDownload = () => {
        const data = getBackupData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `archiprep_backup_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setStatus('success');
        setMessage('備份檔案已下載，請妥善保存。');
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result as string;
            const count = restoreBackupData(content);
            if (count > 0) {
                setStatus('success');
                setMessage(`成功還原 ${count} 筆資料 (即將重新整理)`);
                setTimeout(() => window.location.reload(), 1500);
            } else {
                setStatus('error');
                setMessage('檔案格式錯誤或無有效資料');
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 relative animate-in fade-in zoom-in-95">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition">
                    <X className="w-5 h-5" />
                </button>
                
                <div className="flex items-center gap-3 mb-6 text-slate-800">
                    <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
                        <Cloud className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold">雲端同步與備份</h3>
                        <p className="text-xs text-slate-500">跨裝置同步您的筆記與作品集</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div 
                        className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition cursor-pointer group" 
                        onClick={handleDownload}
                    >
                        <div className="flex items-center gap-4">
                            <div className="bg-slate-100 p-2 rounded text-slate-700 group-hover:bg-white group-hover:shadow-sm transition">
                                <Download className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800">上傳至雲端 (匯出)</h4>
                                <p className="text-xs text-slate-500">下載備份檔，以便在其他裝置使用</p>
                            </div>
                        </div>
                    </div>

                    <div 
                        className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition cursor-pointer group" 
                        onClick={handleUploadClick}
                    >
                        <div className="flex items-center gap-4">
                            <div className="bg-slate-100 p-2 rounded text-slate-700 group-hover:bg-white group-hover:shadow-sm transition">
                                <Upload className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800">從雲端還原 (匯入)</h4>
                                <p className="text-xs text-slate-500">上傳備份檔以同步資料</p>
                            </div>
                        </div>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept=".json"
                            onChange={handleFileChange}
                        />
                    </div>
                </div>

                {message && (
                    <div className={`mt-6 p-3 rounded-lg text-sm flex items-center gap-2 ${status === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                        {status === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                        {message}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CloudSyncModal;