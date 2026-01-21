import React, { useState } from 'react';
import { SubjectType, TabType } from './types';
import { 
  PenTool, 
  Scale, 
  Box, 
  Hammer, 
  ThermometerSun, 
  Menu,
  ChevronRight,
  Cloud
} from 'lucide-react';
import QuizComponent from './components/QuizComponent';
import NotesComponent from './components/NotesComponent';
import ResourceComponent from './components/ResourceComponent';
import PortfolioComponent from './components/PortfolioComponent';
import DesignCasesComponent from './components/DesignCasesComponent';
import CloudSyncModal from './components/CloudSyncModal';

// Configuration for what tabs each subject has
const SUBJECT_CONFIG: Record<SubjectType, TabType[]> = {
  [SubjectType.DESIGN]: [TabType.CLASSIC_CASES, TabType.PAST_EXAMS, TabType.PORTFOLIO],
  [SubjectType.REGULATIONS]: [TabType.TEXTBOOKS, TabType.REG_SEARCH, TabType.NOTES, TabType.QUIZ],
  [SubjectType.STRUCTURE]: [TabType.TEXTBOOKS, TabType.FORMULAS, TabType.NOTES, TabType.QUIZ],
  [SubjectType.CONSTRUCTION]: [TabType.TEXTBOOKS, TabType.NOTES, TabType.QUIZ],
  [SubjectType.ENVIRONMENT]: [TabType.TEXTBOOKS, TabType.NOTES, TabType.QUIZ],
};

const SubjectIcons: Record<SubjectType, React.ElementType> = {
  [SubjectType.DESIGN]: PenTool,
  [SubjectType.REGULATIONS]: Scale,
  [SubjectType.STRUCTURE]: Box,
  [SubjectType.CONSTRUCTION]: Hammer,
  [SubjectType.ENVIRONMENT]: ThermometerSun,
};

const App: React.FC = () => {
  const [activeSubject, setActiveSubject] = useState<SubjectType>(SubjectType.DESIGN);
  const [activeTab, setActiveTab] = useState<TabType>(SUBJECT_CONFIG[SubjectType.DESIGN][0]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);

  // When subject changes, reset tab to the first available tab for that subject
  const handleSubjectChange = (subject: SubjectType) => {
    setActiveSubject(subject);
    setActiveTab(SUBJECT_CONFIG[subject][0]);
    setIsSidebarOpen(false); // Close mobile sidebar on selection
  };

  const renderContent = () => {
    switch (activeTab) {
      case TabType.QUIZ:
        return <QuizComponent subject={activeSubject} />;
      case TabType.NOTES:
        return <NotesComponent subject={activeSubject} />;
      case TabType.TEXTBOOKS:
      case TabType.REG_SEARCH:
      case TabType.FORMULAS:
        return <ResourceComponent subject={activeSubject} type={activeTab} />;
      case TabType.PORTFOLIO:
        return <PortfolioComponent />;
      case TabType.CLASSIC_CASES:
        return <DesignCasesComponent />;
      case TabType.PAST_EXAMS:
        // For Design, use QuizComponent but configured for design history/cases logic (handled in geminiService)
        // This fulfills "Design: Past Exams" interactive practice
        return <QuizComponent subject={activeSubject} />;
      default:
        return <div className="p-10 text-center">功能開發中</div>;
    }
  };

  const SubjectIcon = SubjectIcons[activeSubject];

  return (
    <div className="flex h-screen bg-slate-50">
      <CloudSyncModal isOpen={isSyncModalOpen} onClose={() => setIsSyncModalOpen(false)} />
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
            className="fixed inset-0 bg-black/50 z-20 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
            fixed lg:static inset-y-0 left-0 z-30 w-64 bg-slate-900 text-slate-300 transform transition-transform duration-200 ease-in-out
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            flex flex-col
        `}
      >
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Box className="w-8 h-8 text-blue-400" />
            ArchiPrep
          </h1>
          <p className="text-xs text-slate-500 mt-2">建築師考試全方位助手</p>
        </div>
        
        <nav className="p-4 space-y-1 flex-1">
          {(Object.values(SubjectType) as SubjectType[]).map((subject) => {
            const Icon = SubjectIcons[subject];
            const isActive = activeSubject === subject;
            return (
              <button
                key={subject}
                onClick={() => handleSubjectChange(subject)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                    : 'hover:bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{subject}</span>
                {isActive && <ChevronRight className="w-4 h-4 ml-auto opacity-70" />}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
             <button 
                onClick={() => setIsSyncModalOpen(true)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors"
             >
                 <Cloud className="w-5 h-5 text-blue-400" />
                 <span className="font-medium">雲端同步</span>
             </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4">
            <button 
                className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-md"
                onClick={() => setIsSidebarOpen(true)}
            >
                <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2 text-slate-800">
                <SubjectIcon className="w-6 h-6 text-slate-600" />
                <h2 className="text-xl font-bold">{activeSubject}</h2>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsSyncModalOpen(true)}
                className="lg:hidden text-slate-600 hover:bg-slate-100 p-2 rounded-full"
              >
                  <Cloud className="w-5 h-5" />
              </button>
              <div className="text-sm text-slate-500 hidden sm:block">
                {new Date().toLocaleDateString('zh-TW')}
              </div>
          </div>
        </header>

        {/* Tabs */}
        <div className="bg-white border-b border-slate-200 px-6 pt-2 overflow-x-auto shrink-0">
          <div className="flex space-x-6 min-w-max">
            {SUBJECT_CONFIG[activeSubject].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;