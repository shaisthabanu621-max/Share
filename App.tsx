
import React, { useState, useRef } from 'react';
import { Category, Language, ImageStyle, AppState } from './types';
import { GeminiService } from './services/geminiService';
import CategorySelector from './components/CategorySelector';
import VoiceInput from './components/VoiceInput';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    isGenerating: false,
    status: null,
    uploadedImage: null,
    error: null,
  });

  const [prompt, setPrompt] = useState('');
  const [category, setCategory] = useState<Category>(Category.FESTIVAL);
  const [language, setLanguage] = useState<Language>(Language.ENGLISH);
  const [style, setStyle] = useState<ImageStyle>(ImageStyle.REALISTIC);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setState(prev => ({ ...prev, uploadedImage: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() && !state.uploadedImage) {
      setState(prev => ({ ...prev, error: "Please enter a description or upload a photo first." }));
      return;
    }

    setState(prev => ({ ...prev, isGenerating: true, error: null }));
    try {
      const base64 = state.uploadedImage?.split(',')[1];
      const result = await GeminiService.generateStatus({
        prompt: prompt || `School ${category} celebration`,
        category,
        language,
        style,
        uploadedImageBase64: base64
      });

      setState(prev => ({
        ...prev,
        isGenerating: false,
        status: { ...result, category, language, style }
      }));
    } catch (err: any) {
      console.error("Generation Error:", err);
      setState(prev => ({
        ...prev,
        isGenerating: false,
        error: "Generation failed. Please check your connection and try again."
      }));
    }
  };

  const playAudio = async () => {
    if (state.status?.caption) {
      try {
        const base64Audio = await GeminiService.speakCaption(state.status.caption);
        if (base64Audio) {
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
          const binaryString = atob(base64Audio);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          
          const dataInt16 = new Int16Array(bytes.buffer);
          const buffer = audioContext.createBuffer(1, dataInt16.length, 24000);
          const channelData = buffer.getChannelData(0);
          for (let i = 0; i < dataInt16.length; i++) {
            channelData[i] = dataInt16[i] / 32768.0;
          }

          const source = audioContext.createBufferSource();
          source.buffer = buffer;
          source.connect(audioContext.destination);
          source.start();
        }
      } catch (e) {
        console.error("Audio playback error", e);
      }
    }
  };

  const downloadImage = () => {
    if (state.status) {
      const link = document.createElement('a');
      link.href = state.status.imageUrl;
      link.download = `school_${state.status.category.toLowerCase().replace(/\s/g, '_')}_${Date.now()}.png`;
      link.click();
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center max-w-6xl mx-auto">
      <header className="w-full text-center mb-12 flex flex-col items-center">
        <div className="flex items-center gap-3 mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm">
            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.6)]"></span>
            AI Studio Active
          </div>
        </div>
        <h1 className="text-5xl font-black text-indigo-950 mb-3 tracking-tighter italic uppercase">Status Maker</h1>
        <p className="text-slate-500 font-bold text-sm tracking-wide">English • Hindi • Kannada Story Generator</p>
      </header>

      <div className="w-full grid lg:grid-cols-2 gap-10 items-start">
        {/* Left: Controls */}
        <section className="glass p-8 rounded-[3rem] shadow-2xl space-y-8 border-white/90">
          <div>
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 block">1. Select Event Type</label>
            <CategorySelector selected={category} onSelect={setCategory} />
          </div>

          <div className="space-y-6">
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest block">2. Language</label>
                  <div className="flex bg-slate-100/50 rounded-2xl p-1 border border-slate-200 shadow-inner">
                    {Object.values(Language).map(lang => (
                      <button
                        key={lang}
                        onClick={() => setLanguage(lang)}
                        className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
                          language === lang ? 'bg-white shadow-md text-indigo-600' : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest block">3. Visual Style</label>
                  <div className="flex bg-slate-100/50 rounded-2xl p-1 border border-slate-200 shadow-inner">
                    {Object.values(ImageStyle).map(s => (
                      <button
                        key={s}
                        onClick={() => setStyle(s)}
                        className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all uppercase ${
                          style === s ? 'bg-indigo-600 shadow-lg text-white' : 'text-slate-400 hover:text-indigo-400'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
             </div>

             <div className="space-y-4 pt-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest block">4. Describe & Upload</label>
                <div className="flex gap-3">
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex-1 py-4 px-6 rounded-2xl border-2 border-dashed transition-all flex items-center justify-center gap-3 text-sm font-black ${
                      state.uploadedImage ? 'bg-indigo-50 border-indigo-400 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-indigo-300'
                    }`}
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    {state.uploadedImage ? 'Reference Attached' : 'Add Photo'}
                  </button>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                  
                  {state.uploadedImage && (
                    <button 
                      onClick={() => setState(prev => ({ ...prev, uploadedImage: null }))}
                      className="p-4 bg-red-50 text-red-500 rounded-2xl border border-red-100"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  )}
                </div>

                <div className="flex gap-3">
                  <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="E.g. Students celebrating Diwali..."
                    className="flex-1 px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-100 outline-none transition-all text-sm font-bold shadow-sm"
                  />
                  <VoiceInput onTranscript={setPrompt} language={language} />
                </div>
             </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={state.isGenerating}
            className={`w-full py-5 rounded-[1.5rem] font-black text-xl shadow-2xl transition-all flex items-center justify-center gap-4 active:scale-[0.98] ${
              state.isGenerating 
                ? 'bg-indigo-300 cursor-not-allowed text-white' 
                : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-indigo-300'
            }`}
          >
            {state.isGenerating ? (
              <>
                <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                Creating Your Story...
              </>
            ) : (
              'Generate Status'
            )}
          </button>

          {state.error && (
            <div className="p-5 bg-red-50 text-red-700 rounded-2xl text-xs font-black border border-red-100 flex items-start gap-4">
              <div className="w-6 h-6 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                 <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
              </div>
              <div className="flex-1">
                <p className="leading-relaxed">{state.error}</p>
              </div>
            </div>
          )}
        </section>

        {/* Right: Preview */}
        <section className="flex flex-col items-center lg:sticky lg:top-8">
          <div className="w-full max-w-[360px] relative">
            <div className={`status-preview w-full bg-slate-900 rounded-[4rem] overflow-hidden shadow-[0_48px_96px_-24px_rgba(0,0,0,0.4)] transition-all duration-1000 ${state.isGenerating ? 'opacity-30 blur-2xl scale-95' : 'opacity-100 scale-100'}`}>
              {state.status ? (
                <div className="relative h-full w-full">
                  <img src={state.status.imageUrl} className="w-full h-full object-cover" alt="Status" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent p-10 flex flex-col justify-end">
                    <p className="text-white text-2xl font-black leading-tight drop-shadow-2xl mb-6">
                      {state.status.caption}
                    </p>
                    <div className="flex gap-2">
                      <span className="px-4 py-1.5 bg-indigo-600 text-[10px] text-white font-black rounded-xl uppercase tracking-widest shadow-lg">
                         {state.status.category}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-200 p-14 text-center bg-indigo-950/95">
                  <div className="w-28 h-28 rounded-[2.5rem] bg-white/5 flex items-center justify-center mb-10 rotate-6 shadow-2xl border border-white/5 animate-pulse">
                    <svg className="w-14 h-14 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </div>
                  <h3 className="text-white font-black text-2xl mb-4 tracking-tight uppercase">Story Preview</h3>
                  <p className="text-indigo-200/40 text-[10px] font-black uppercase tracking-[0.3em] leading-relaxed">Generated HD vertical status will appear here</p>
                </div>
              )}
            </div>

            {state.status && (
              <div className="flex justify-center gap-4 mt-10 w-full animate-in zoom-in-95 duration-700">
                <button 
                  onClick={downloadImage}
                  className="flex-1 bg-indigo-950 text-white py-5 rounded-[1.8rem] shadow-2xl font-black flex items-center justify-center gap-3 hover:bg-black transition-all active:scale-95"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                  Download
                </button>
                <button 
                  onClick={playAudio}
                  className="p-5 bg-white text-indigo-700 rounded-[1.8rem] font-black flex items-center justify-center gap-2 hover:bg-slate-50 transition-all border border-slate-200 shadow-xl active:scale-95"
                >
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      <footer className="mt-24 py-12 border-t border-slate-200/60 w-full text-center">
        <p className="text-slate-400 text-[9px] font-black uppercase tracking-[0.5em] opacity-50">
          Educational Utility • Powered by Gemini Flash • {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
};

export default App;
