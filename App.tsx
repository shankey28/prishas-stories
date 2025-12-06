import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Play, 
  Pause, 
  RotateCcw,
  Volume2,
  ChevronLeft,
  Cast,
  RefreshCw,
  Search
} from 'lucide-react';
import { StoryCategory, AppState, StoryData, StorySuggestion } from './types';
import { generateStorySuggestions, generateStoryText, generateStoryAudio, generateStoryFromPrompt } from './services/geminiService';
import { decodeBase64, decodeAudioData } from './services/audioUtils';
import StorySuggestionCard from './components/StorySuggestionCard';
import BluetoothInstructionModal from './components/BluetoothInstructionModal';
import VoiceInput from './components/VoiceInput';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SELECTION);
  const [suggestions, setSuggestions] = useState<StorySuggestion[]>([]);
  const [seenRoleModels, setSeenRoleModels] = useState<string[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(true);
  
  const [selectedStory, setSelectedStory] = useState<StoryData | null>(null);
  
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [audioSource, setAudioSource] = useState<AudioBufferSourceNode | null>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [startTime, setStartTime] = useState(0);
  const [pausedAt, setPausedAt] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showBluetoothModal, setShowBluetoothModal] = useState(false);
  
  // Track prompt for loading screen
  const [currentPrompt, setCurrentPrompt] = useState<string>("");

  // Initial Load
  useEffect(() => {
    fetchSuggestions();
  }, []);

  const fetchSuggestions = async () => {
    setIsLoadingSuggestions(true);
    try {
      const newSuggestions = await generateStorySuggestions(seenRoleModels);
      setSuggestions(newSuggestions);
      const newNames = newSuggestions.map(s => s.roleModel);
      setSeenRoleModels(prev => [...prev, ...newNames]);
    } catch (error) {
      console.error("Failed to fetch suggestions", error);
      setErrorMsg("Could not find new stories right now. Please try refreshing.");
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  // Initialize AudioContext
  useEffect(() => {
    const initAudio = () => {
      if (!audioContext) {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({
            sampleRate: 24000
        });
        setAudioContext(ctx);
      }
    };
    window.addEventListener('click', initAudio, { once: true });
    window.addEventListener('touchstart', initAudio, { once: true }); // Mobile support
    return () => {
        window.removeEventListener('click', initAudio);
        window.removeEventListener('touchstart', initAudio);
    }
  }, [audioContext]);

  const handleStorySelect = async (suggestion: StorySuggestion) => {
    setAppState(AppState.GENERATING_TEXT);
    setCurrentPrompt(`Telling the story of ${suggestion.roleModel}...`);
    setErrorMsg(null);
    processStoryGeneration(() => generateStoryText(suggestion));
  };

  const handleVoiceCommand = async (text: string) => {
    setAppState(AppState.GENERATING_TEXT);
    setCurrentPrompt(`Looking for a story about "${text}"...`);
    setErrorMsg(null);
    processStoryGeneration(() => generateStoryFromPrompt(text, seenRoleModels));
  };

  const processStoryGeneration = async (storyFetcher: () => Promise<StoryData>) => {
    try {
      // 1. Generate Text
      const story = await storyFetcher();
      setSelectedStory(story);
      setAppState(AppState.GENERATING_AUDIO);

      // 2. Generate Audio
      const base64Audio = await generateStoryAudio(story.content);
      
      // 3. Decode
      if (!audioContext) throw new Error("Please tap the screen once to enable audio!");
      
      const audioBytes = decodeBase64(base64Audio);
      const decodedBuffer = await decodeAudioData(audioBytes, audioContext);
      
      setAudioBuffer(decodedBuffer);
      setAppState(AppState.PLAYING);
      
      playAudio(decodedBuffer, audioContext);

    } catch (err: any) {
      console.error(err);
      setAppState(AppState.ERROR);
      setErrorMsg("I couldn't make that story right now. Let's try another one!");
    }
  };

  const playAudio = (buffer: AudioBuffer, ctx: AudioContext, startOffset = 0) => {
    if (audioSource) {
      try { audioSource.stop(); } catch (e) {}
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    
    setStartTime(ctx.currentTime - startOffset);
    source.start(0, startOffset);
    setAudioSource(source);
    setIsPlaying(true);

    source.onended = () => {
        if (ctx.currentTime >= (startTime + buffer.duration)) {
             setIsPlaying(false);
             setPausedAt(0);
        }
    };
  };

  const handlePlayPause = () => {
    if (!audioContext || !audioBuffer) return;

    if (isPlaying) {
      if (audioSource) {
        audioSource.stop();
        setPausedAt(audioContext.currentTime - startTime);
        setIsPlaying(false);
      }
    } else {
      playAudio(audioBuffer, audioContext, pausedAt);
    }
  };

  const handleRestart = () => {
    if (!audioContext || !audioBuffer) return;
    setPausedAt(0);
    playAudio(audioBuffer, audioContext, 0);
  };

  const handleBack = () => {
    if (audioSource) {
      try { audioSource.stop(); } catch(e) {}
    }
    setAppState(AppState.SELECTION);
    setSelectedStory(null);
    setAudioBuffer(null);
    setPausedAt(0);
    setIsPlaying(false);
  };

  const getCategoryColor = (cat: StoryCategory | string) => {
     switch(cat) {
        case StoryCategory.SCIENCE: return '#A9D6E5';
        case StoryCategory.SPORTS: return '#FF99C8';
        case StoryCategory.ARTS: return '#FDE4CF';
        case StoryCategory.LEADERSHIP: return '#D0A5FF';
        default: return '#FFF5F9';
     }
  };

  // --- RENDERERS ---

  if (appState === AppState.SELECTION) {
    return (
      <div className="min-h-screen p-6 md:p-8 max-w-4xl mx-auto flex flex-col items-center">
        
        {/* Header with Title and Refresh */}
        <header className="w-full flex justify-between items-center mb-8">
             <div className="flex items-center gap-2">
                <div className="p-2 bg-brand-purple rounded-full text-white shadow-sm">
                   <Sparkles size={20} />
                </div>
                <h1 className="font-display text-xl md:text-2xl font-bold text-brand-dark">
                  Prisha's Heroines
                </h1>
             </div>
             <button 
                onClick={fetchSuggestions}
                disabled={isLoadingSuggestions}
                className={`flex items-center gap-2 px-3 py-1.5 bg-white rounded-full shadow-sm text-xs md:text-sm font-bold text-brand-purple hover:bg-gray-50 transition-all ${isLoadingSuggestions ? 'opacity-50' : ''}`}
             >
                <RefreshCw size={14} className={isLoadingSuggestions ? 'animate-spin' : ''} />
                {isLoadingSuggestions ? 'Thinking...' : 'New Ideas'}
             </button>
        </header>

        {/* Voice Input Section - Hero */}
        <div className="w-full flex flex-col items-center mb-10">
           <VoiceInput 
             onSpeechResult={handleVoiceCommand} 
             disabled={isLoadingSuggestions && suggestions.length === 0}
           />
        </div>

        {/* Suggestions Grid */}
        <div className="w-full mb-4">
            <h2 className="font-display text-2xl font-bold text-gray-700 mb-4 pl-2">
              Or pick one of these:
            </h2>
            
            {isLoadingSuggestions && suggestions.length === 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                  {[1,2,3].map(i => (
                      <div key={i} className="h-48 bg-white/50 rounded-3xl animate-pulse border border-white"></div>
                  ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full pb-20">
                {suggestions.map((story, idx) => (
                  <StorySuggestionCard
                    key={idx}
                    suggestion={story}
                    onClick={() => handleStorySelect(story)}
                    disabled={false}
                    color={getCategoryColor(story.category)}
                  />
                ))}
              </div>
            )}
        </div>

        {/* Footer */}
        <div className="fixed bottom-6 right-6">
          <button 
            onClick={() => setShowBluetoothModal(true)}
            className="flex items-center gap-2 p-3 px-5 bg-brand-dark rounded-full shadow-xl text-white hover:bg-gray-800 transition-all font-bold"
          >
            <Cast size={18} />
            <span className="">Connect Speaker</span>
          </button>
        </div>

        <BluetoothInstructionModal 
          isOpen={showBluetoothModal} 
          onClose={() => setShowBluetoothModal(false)} 
        />
      </div>
    );
  }

  const isLoading = appState === AppState.GENERATING_TEXT || appState === AppState.GENERATING_AUDIO;

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-brand-yellow/30">
        <div className="bg-white p-8 rounded-3xl shadow-xl flex flex-col items-center max-w-md text-center">
          <div className="w-20 h-20 mb-6 relative">
             <div className="absolute inset-0 border-4 border-brand-purple/30 rounded-full animate-ping"></div>
             <div className="absolute inset-0 border-4 border-brand-purple rounded-full flex items-center justify-center">
                <Sparkles className="text-brand-purple animate-spin-slow" />
             </div>
          </div>
          
          <h2 className="font-display text-2xl font-bold text-gray-800 mb-2">
            {appState === AppState.GENERATING_TEXT ? "Writing Magic..." : "Getting Voice Ready..."}
          </h2>
          <p className="text-gray-500 font-medium">
            {currentPrompt}
          </p>
        </div>
      </div>
    );
  }

  if (appState === AppState.ERROR) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md text-center border-2 border-red-100">
          <h2 className="font-display text-2xl font-bold text-red-500 mb-2">Oops!</h2>
          <p className="text-gray-600 mb-6">{errorMsg}</p>
          <button 
            onClick={handleBack}
            className="px-6 py-3 bg-brand-pink text-white font-bold rounded-xl hover:bg-pink-400 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Playing View
  return (
    <div className="min-h-screen flex flex-col max-w-4xl mx-auto bg-white md:bg-transparent">
      {/* Player View */}
      <div className="flex-1 flex flex-col md:flex-row gap-6 md:p-8">
        
        {/* Left: Text Content */}
        <div className="flex-1 bg-white md:rounded-3xl md:shadow-xl overflow-hidden flex flex-col h-screen md:h-[85vh]">
          
          {/* Header */}
          <div className="p-6 bg-brand-purple/10 border-b border-gray-100 flex items-center gap-4">
            <button 
              onClick={handleBack}
              className="p-2 hover:bg-white rounded-full transition-colors"
            >
              <ChevronLeft size={24} className="text-gray-600" />
            </button>
            <div>
              <h2 className="font-display text-xl md:text-2xl font-bold text-brand-dark leading-tight">
                {selectedStory?.title}
              </h2>
              <p className="text-sm font-bold text-brand-purple uppercase tracking-wider">
                {selectedStory?.roleModelName}
              </p>
            </div>
          </div>

          {/* Story Text */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 story-scroll bg-white">
            <div className="prose prose-lg max-w-none font-sans text-gray-700 leading-relaxed">
              {selectedStory?.content.split('\n').map((paragraph, idx) => (
                <p key={idx} className="mb-4">
                  {paragraph}
                </p>
              ))}
            </div>
            
            {selectedStory?.moral && (
              <div className="mt-8 p-6 bg-brand-yellow/50 rounded-2xl border-l-4 border-brand-purple">
                <h3 className="font-bold text-brand-dark mb-2 flex items-center gap-2">
                  <Sparkles size={18} className="text-brand-purple"/> 
                  Moral of the Story
                </h3>
                <p className="text-gray-800 italic">"{selectedStory.moral}"</p>
              </div>
            )}
            
            <div className="h-24 md:hidden"></div> {/* Spacer for fixed mobile player */}
          </div>

        </div>

        {/* Right: Controls */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-md border-t border-gray-200 md:static md:bg-transparent md:border-0 md:p-0 md:w-80 flex flex-col justify-end">
          
          <div className="bg-brand-dark text-white p-6 rounded-3xl shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex flex-col">
                <span className="text-xs uppercase tracking-widest opacity-70">Now Playing</span>
                <span className="font-display font-bold text-lg truncate w-40 md:w-full">
                  {selectedStory?.title}
                </span>
              </div>
              <Volume2 className="opacity-50" />
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-8 mb-4">
              <button 
                onClick={handleRestart}
                className="p-3 hover:bg-white/10 rounded-full transition-colors"
                title="Restart"
              >
                <RotateCcw size={24} />
              </button>

              <button 
                onClick={handlePlayPause}
                className="w-16 h-16 bg-brand-pink rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg shadow-pink-500/30"
              >
                {isPlaying ? (
                  <Pause size={32} fill="white" />
                ) : (
                  <Play size={32} fill="white" className="ml-1" />
                )}
              </button>
            </div>
            
            <div className="text-center mt-4">
               <button 
                 onClick={() => setShowBluetoothModal(true)}
                 className="text-xs flex items-center justify-center gap-2 opacity-60 hover:opacity-100 transition-opacity mx-auto"
               >
                 <Cast size={12} />
                 Google Home Instructions
               </button>
            </div>
          </div>
          
          {/* Desktop Moral Card */}
          <div className="hidden md:block mt-6 bg-white p-6 rounded-3xl shadow-lg border-2 border-brand-blue/20">
             <h3 className="font-display font-bold text-xl text-brand-dark mb-2">Prisha's Corner</h3>
             <p className="text-gray-600 text-sm">
               Stories help us dream big! Remember to ask Prisha what she liked most about {selectedStory?.roleModelName}.
             </p>
          </div>

        </div>
      </div>
      
      <BluetoothInstructionModal 
        isOpen={showBluetoothModal} 
        onClose={() => setShowBluetoothModal(false)} 
      />
    </div>
  );
};

export default App;