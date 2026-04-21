import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Loader2, Download, RotateCcw } from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [description, setDescription] = useState('');
  const [logoSVG, setLogoSVG] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [renderKey, setRenderKey] = useState(0); // Used to re-render SVG for replay

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setIsGenerating(true);
    setError(null);
    setLogoSVG(null);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: `Generate a high-quality, professional animated SVG logo for a company.

Company Description/Name: ${description}

CRITICAL RULES:
1. OUTPUT EXACTLY AND ONLY THE RAW <svg> ELEMENT. 
2. DO NOT wrap it in markdown block quotes (\`\`\`svg ... \`\`\`).
3. DO NOT output any text, HTML wrappers, or explanations before or after the SVG. 
4. The first character must be < and the last character must be >.

SVG REQUIREMENTS:
- Use a viewBox of "0 0 400 400" or similar to ensure it scales correctly.
- Ensure the <svg> tag has width="100%" and height="100%".
- Inside the SVG, include an internal <style> block with CSS keyframes.
- Add stunning, high-quality CSS animations to the elements inside the SVG so it beautifully animates/reveals itself when rendered. Use draw effects (stroke-dasharray/offset), scaling, rotation, opacity staggers, etc.
- Use modern aesthetic design principles, vibrant professional colors, and clean lines.
- It must be beautiful, cohesive, and instantly recognizable as a logo.`,
        config: {
            temperature: 0.7
        }
      });

      let svgText = response.text || '';
      
      // Sanitization: Remove markdown codeblocks if the LLM ignores instructions
      if (svgText.includes('```')) {
        svgText = svgText.replace(/```(svg|html)?/gi, '').replace(/```/g, '').trim();
      }
      
      // Find the first <svg and the last </svg> to extract just the SVG content
      const startIndex = svgText.indexOf('<svg');
      const endIndex = svgText.lastIndexOf('</svg>');
      
      if (startIndex !== -1 && endIndex !== -1) {
        svgText = svgText.substring(startIndex, endIndex + 6);
        setLogoSVG(svgText);
        setRenderKey((prev) => prev + 1);
      } else {
        setError("Failed to generate a valid SVG. Please try a different description.");
      }
      
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during generation.');
    } finally {
      setIsGenerating(false);
    }
  };

  const replayAnimation = () => {
    setRenderKey((prev) => prev + 1);
  };

  const downloadSvg = () => {
    if (!logoSVG) return;
    const blob = new Blob([logoSVG], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logo-${Date.now()}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E5E5E7] font-sans selection:bg-stone-300 selection:text-black flex flex-col">
      
      {/* Header section */}
      <header className="h-16 flex items-center justify-between px-6 lg:px-8 border-b border-stone-800/50 flex-shrink-0">
         <div className="flex items-center gap-3 space-x-6">
             <div className="flex items-center space-x-3">
                 <div className="w-8 h-8 rounded bg-gradient-to-tr from-stone-400 to-stone-700 shadow-sm" />
                 <span className="text-xs uppercase tracking-widest font-bold text-stone-500">Logo Studio</span>
             </div>
         </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">
        
        {/* Left Column - Input Controls */}
        <section className="lg:col-span-4 p-6 lg:p-8 glass z-10 border-r border-white/5 space-y-8 h-full overflow-y-auto">
          <div className="mb-4">
             <h2 className="font-serif text-3xl tracking-tight text-stone-200 mb-2">
                Design Your <span className="text-stone-500">Identity</span>
             </h2>
             <p className="text-stone-500 text-[10px] tracking-[0.2em] uppercase mb-4 font-semibold">
                AI Powered Branding
             </p>
             <p className="text-stone-400 text-xs leading-relaxed">
                Describe your company, the vibe, and the key elements. Our AI will craft a stunning vector logo and inject custom CSS keyframe animations.
             </p>
          </div>

          <form onSubmit={handleGenerate} className="space-y-6">
             <div className="space-y-3">
                 <label className="text-[10px] uppercase tracking-wider font-semibold text-stone-500">
                    Description
                 </label>
                 <textarea
                   value={description}
                   onChange={(e) => setDescription(e.target.value)}
                   disabled={isGenerating}
                   placeholder="e.g. A futuristic coffee shop called 'Neon Beans' that specializes in cybernetic espresso. I want a glowing bean with circuit lines."
                   className="w-full bg-stone-900 border border-stone-800 rounded-lg p-4 text-sm min-h-[160px] resize-none focus:outline-none focus:border-stone-600 transition-colors text-stone-200 disabled:opacity-50"
                 />
             </div>

             <div className="pt-2">
               <button
                  type="submit"
                  disabled={!description.trim() || isGenerating}
                  className="w-full py-4 bg-stone-100 text-stone-950 rounded-xl font-semibold text-sm hover:bg-white transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-3"
               >
                   {isGenerating ? (
                     <>
                       <Loader2 className="w-5 h-5 animate-spin" />
                       Synthesizing SVG...
                     </>
                   ) : (
                     <>
                       <Sparkles className="w-5 h-5" />
                       Generate Identity
                     </>
                   )}
               </button>
             </div>
          </form>
          
          {error && (
             <div className="mt-4 p-4 border border-red-500/20 bg-red-500/10 text-red-400 text-xs rounded-lg">
                 {error}
             </div>
          )}
        </section>


        {/* Right Column - Output / Preview */}
        <section className="lg:col-span-8 bg-[radial-gradient(circle_at_50%_50%,#1A1A1C,0%,#0A0A0B_100%)] p-6 lg:p-12 flex flex-col relative overflow-hidden h-full">
             
             <div className="flex items-center justify-between mb-8 relative z-10 border-b border-stone-800/50 pb-4">
                 <h3 className="flex items-center space-x-6 text-xs uppercase tracking-widest text-stone-400">
                     <span>Draft</span>
                     <span className="text-stone-700">/</span>
                     <span>Interactive Preview</span>
                 </h3>
                 
                 {logoSVG && (
                     <div className="flex items-center space-x-4">
                         <button 
                            onClick={replayAnimation}
                            title="Replay Animation"
                            className="text-xs font-medium text-stone-400 hover:text-white transition-colors flex items-center gap-2"
                         >
                             <RotateCcw className="w-3.5 h-3.5" /> Replay
                         </button>
                         <button 
                            onClick={downloadSvg}
                            className="px-4 py-1.5 bg-stone-900 border border-stone-700 hover:border-stone-500 rounded-full text-xs text-stone-300 transition-colors flex items-center gap-2 shadow-sm"
                         >
                             <Download className="w-3.5 h-3.5" /> Export Asset
                         </button>
                     </div>
                 )}
             </div>

             <div className="flex-1 flex flex-col items-center justify-center relative">
                 
                 {!logoSVG && !isGenerating && (
                     <div className="w-64 h-64 flex flex-col items-center justify-center font-mono text-xs text-stone-600 tracking-tighter rounded-3xl bg-stone-900/40 border border-white/5 space-y-4">
                        <Sparkles className="w-6 h-6 opacity-40 glass p-4 rounded-xl" />
                        <span className="opacity-60">Awaiting Input</span>
                     </div>
                 )}

                 {isGenerating && (
                     <div className="w-64 h-64 flex flex-col items-center justify-center rounded-3xl bg-stone-900/40 active-glow relative group">
                         <motion.div
                             animate={{ rotate: 360 }}
                             transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                             className="absolute inset-0 border border-stone-600 rounded-3xl opacity-20"
                         />
                         <Loader2 className="w-8 h-8 text-stone-500 animate-spin mb-4 relative z-10" />
                         <div className="font-mono text-[10px] text-stone-500 tracking-tighter opacity-80 relative z-10">
                             RENDERING_ASSET...
                         </div>
                     </div>
                 )}

                 <AnimatePresence mode="popLayout">
                     {logoSVG && !isGenerating && (
                         <div className="relative flex flex-col items-center">
                             <motion.div
                                 key={renderKey}
                                 initial={{ opacity: 0, scale: 0.95 }}
                                 animate={{ opacity: 1, scale: 1 }}
                                 exit={{ opacity: 0, scale: 1.05 }}
                                 transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                                 className="w-full max-w-[400px] aspect-square flex flex-col items-center justify-center relative active-glow rounded-3xl bg-stone-900/40 group p-8"
                             >
                                 <div 
                                    className="w-full h-full text-stone-200"
                                    dangerouslySetInnerHTML={{ __html: logoSVG }} 
                                    style={{ width: '100%', height: '100%' }}
                                 />
                                 <div className="absolute -top-12 opacity-50 font-mono text-[10px] tracking-tighter text-stone-400">RENDER_V01.SVG</div>
                             </motion.div>
                         </div>
                     )}
                 </AnimatePresence>
             </div>
        </section>

      </main>
    </div>
  );
}
