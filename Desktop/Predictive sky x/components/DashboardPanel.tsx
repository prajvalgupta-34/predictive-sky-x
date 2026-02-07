
import React, { useState, useEffect } from 'react';
import { LocationReport, GeminiInsight, RiskLevel, ThemeMode, Language } from '../types';
import { generateDisasterInsight } from '../services/geminiService';
import { WeatherChart } from './Charts';
import { TRANSLATIONS } from '../constants';
import { 
  Wind, 
  Droplets, 
  Thermometer, 
  CloudRain, 
  Bot, 
  Satellite, 
  Loader2,
  X,
  MapPin,
  Clock,
  Cpu,
  ShieldCheck,
  Zap,
  Sparkles,
  FileText,
  Database
} from 'lucide-react';
import clsx from 'clsx';

interface DashboardPanelProps {
  report: LocationReport | null;
  onClose: () => void;
  loading: boolean;
  theme: ThemeMode;
  language: Language;
}

const DashboardPanel: React.FC<DashboardPanelProps> = ({ report, onClose, loading, theme, language }) => {
  const [insight, setInsight] = useState<GeminiInsight | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const t = TRANSLATIONS[language];

  useEffect(() => { setInsight(null); }, [report]);

  const handleRunAI = async () => {
    if (!report) return;
    setAnalyzing(true);
    const result = await generateDisasterInsight(report);
    setInsight(result);
    setAnalyzing(false);
  };

  if (!report && !loading) return null;

  const panelBg = theme === 'black' ? "bg-black/95 border-slate-800" : theme === 'blue' ? "bg-slate-900/95 border-slate-700" : "bg-white/95 border-slate-200";
  const textColor = theme === 'white' ? "text-slate-900" : "text-white";

  return (
    <>
      <div className={clsx(
        "fixed top-0 right-0 h-full w-full md:w-[450px] backdrop-blur-3xl border-l shadow-2xl transition-transform duration-500 z-50 overflow-y-auto",
        panelBg, (report || loading) ? "translate-x-0" : "translate-x-full"
      )}>
        <div className="p-5 border-b border-white/5 flex justify-between items-center sticky top-0 bg-inherit z-10">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-cyan-500/10 rounded-lg"><Cpu className="text-cyan-400 w-5 h-5" /></div>
             <h2 className={clsx("font-bold text-lg tracking-tight", textColor)}>{t.sectorAnalysis}</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors"><X className="w-5 h-5 text-slate-400" /></button>
        </div>

        {loading ? (
          <div className="h-[80%] flex flex-col items-center justify-center p-8 text-slate-500">
             <Loader2 className="w-12 h-12 animate-spin mb-4 text-cyan-500" />
             <p className="font-mono text-xs tracking-widest uppercase italic">Analyzing Orbital Telemetry...</p>
          </div>
        ) : report ? (
          <div className="p-6 space-y-6 pb-20">
            
            <div className="flex justify-between items-start gap-4">
               <div className="flex-1">
                  <h1 className={clsx("text-2xl font-black tracking-tight uppercase", textColor)}>
                     {report.location.name || "Unknown Sector"}
                  </h1>
                  <div className="flex items-center gap-2 mt-1 font-mono text-[10px] text-slate-500">
                     <MapPin className="w-3 h-3 text-cyan-500" />
                     {report.location.lat.toFixed(4)}N / {report.location.lng.toFixed(4)}E
                  </div>
               </div>
               <div className={clsx(
                 "px-3 py-1 rounded border font-mono text-xs",
                 report.risk.level === RiskLevel.EMERGENCY ? "bg-red-500/10 border-red-500/30 text-red-500" :
                 report.risk.level === RiskLevel.WATCH ? "bg-amber-500/10 border-amber-500/30 text-amber-500" :
                 "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
               )}>
                  {report.risk.level}
               </div>
            </div>

            <div className="bg-white/5 border border-white/5 rounded-2xl p-5">
               <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{t.riskScore}</h3>
                  <span className="text-2xl font-black text-cyan-400 font-mono">{(report.risk.score * 100).toFixed(0)}%</span>
               </div>
               <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={clsx("h-full transition-all duration-1000", report.risk.level === RiskLevel.EMERGENCY ? "bg-red-500" : "bg-cyan-500")}
                    style={{ width: `${report.risk.score * 100}%` }}
                  ></div>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                  <div className="flex items-center gap-2 text-slate-500 mb-2">
                     <Thermometer className="w-4 h-4" />
                     <span className="text-[10px] font-bold uppercase tracking-widest">{t.temp}</span>
                  </div>
                  <div className={clsx("text-xl font-black", textColor)}>{report.currentWeather.temp}°C</div>
               </div>
               <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                  <div className="flex items-center gap-2 text-slate-500 mb-2">
                     <Wind className="w-4 h-4" />
                     <span className="text-[10px] font-bold uppercase tracking-widest">{t.wind}</span>
                  </div>
                  <div className={clsx("text-xl font-black", textColor)}>{report.currentWeather.windSpeed} km/h</div>
               </div>
               <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                  <div className="flex items-center gap-2 text-slate-500 mb-2">
                     <CloudRain className="w-4 h-4" />
                     <span className="text-[10px] font-bold uppercase tracking-widest">{t.rain}</span>
                  </div>
                  <div className={clsx("text-xl font-black", textColor)}>{report.currentWeather.rainfall} mm</div>
               </div>
               <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                  <div className="flex items-center gap-2 text-slate-500 mb-2">
                     <Droplets className="w-4 h-4" />
                     <span className="text-[10px] font-bold uppercase tracking-widest">{t.humidity}</span>
                  </div>
                  <div className={clsx("text-xl font-black", textColor)}>{report.currentWeather.humidity}%</div>
               </div>
            </div>

            <div className="h-48 bg-white/5 border border-white/5 rounded-2xl p-4">
               <WeatherChart data={report.timelineData} />
            </div>

            <div className="space-y-4 pt-4">
               {!insight ? (
                 <button 
                   onClick={handleRunAI} 
                   disabled={analyzing} 
                   className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
                 >
                   {analyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Bot className="w-5 h-5" /> {t.geminiAnalysis}</>}
                 </button>
               ) : (
                 <div className="bg-cyan-900/20 border border-cyan-500/30 p-5 rounded-2xl animate-in fade-in slide-in-from-bottom-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="w-4 h-4 text-cyan-400" />
                      <h3 className="font-bold text-sm uppercase text-cyan-400 tracking-wider">Gemini Insights</h3>
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed mb-4">{insight.analysis}</p>
                    <div className="space-y-2">
                       {insight.recommendations.map((rec, i) => (
                         <div key={i} className="flex gap-3 text-xs text-slate-400">
                            <span className="text-cyan-500 font-bold">•</span>
                            {rec}
                         </div>
                       ))}
                    </div>
                 </div>
               )}

               <button
                  onClick={() => setShowDetails(true)}
                  className="w-full mt-4 py-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 rounded-xl text-slate-400 hover:text-white text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all"
               >
                  <FileText className="w-4 h-4" /> View Raw Telemetry
               </button>
            </div>
          </div>
        ) : null}
      </div>

      {showDetails && report && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in" onClick={() => setShowDetails(false)}>
          <div
            className={clsx(
              "w-full max-w-2xl max-h-[80vh] overflow-y-auto rounded-2xl border shadow-2xl animate-in zoom-in-95",
              theme === 'white' ? "bg-white border-slate-200" : "bg-slate-950 border-slate-800"
            )}
            onClick={e => e.stopPropagation()}
          >
            <div className={clsx("p-5 border-b sticky top-0 backdrop-blur-md z-10 flex justify-between items-center", theme === 'white' ? "bg-white/90 border-slate-200" : "bg-slate-950/90 border-slate-800")}>
              <div className="flex items-center gap-2">
                 <Database className="w-5 h-5 text-cyan-500" />
                 <h3 className={clsx("font-bold text-lg", textColor)}>System Telemetry Report</h3>
              </div>
              <button onClick={() => setShowDetails(false)} className="p-2 hover:bg-slate-500/10 rounded-full transition-colors"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 space-y-6">
               <section>
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-3 border-b border-slate-500/20 pb-1">Target Identification</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                     <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 font-mono">SECTOR ID</span>
                        <span className={clsx("font-mono font-bold", textColor)}>{report.id}</span>
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 font-mono">COORDINATES</span>
                        <span className={clsx("font-mono font-bold", textColor)}>{report.location.lat.toFixed(6)}, {report.location.lng.toFixed(6)}</span>
                     </div>
                     <div className="flex flex-col col-span-2">
                        <span className="text-[10px] text-slate-500 font-mono">LOCATION NAME</span>
                        <span className={clsx("font-bold", textColor)}>{report.location.name}</span>
                     </div>
                  </div>
               </section>

               <section>
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-3 border-b border-slate-500/20 pb-1">Atmospheric Conditions</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                     {Object.entries(report.currentWeather).map(([key, val]) => (
                       <div key={key} className="flex flex-col p-2 rounded-lg bg-slate-500/5 border border-slate-500/10">
                          <span className="text-[10px] text-slate-500 font-mono uppercase mb-1">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                          <span className={clsx("font-mono font-bold", textColor)}>{val}</span>
                       </div>
                     ))}
                  </div>
               </section>

               <section>
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-3 border-b border-slate-500/20 pb-1">Risk Assessment Model</h4>
                   <div className="grid grid-cols-2 gap-4 text-sm">
                     <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 font-mono">CALCULATED SCORE</span>
                        <span className={clsx("font-mono font-bold text-lg", report.risk.score > 0.6 ? "text-red-500" : "text-cyan-500")}>{report.risk.score.toFixed(4)}</span>
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 font-mono">ALERT LEVEL</span>
                        <span className={clsx("font-bold uppercase", report.risk.level === 'Emergency' ? "text-red-500" : "text-emerald-500")}>{report.risk.level}</span>
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 font-mono">PRIMARY THREAT</span>
                        <span className={clsx("font-bold", textColor)}>{report.risk.type}</span>
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 font-mono">PREDICTION WINDOW</span>
                        <span className={clsx("font-bold", textColor)}>{report.risk.predictionTimeframe || 'N/A'}</span>
                     </div>
                  </div>
               </section>

               <section>
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-3 border-b border-slate-500/20 pb-1">Satellite Telemetry</h4>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                     <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 font-mono">SOURCE SATELLITE</span>
                        <span className={clsx("font-mono font-bold", textColor)}>{report.satellite.satelliteId}</span>
                     </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 font-mono">SPECTRAL BAND</span>
                        <span className={clsx("font-mono font-bold", textColor)}>{report.satellite.band}</span>
                     </div>
                     <div className="flex flex-col col-span-2">
                        <span className="text-[10px] text-slate-500 font-mono">ACQUISITION TIMESTAMP</span>
                        <span className={clsx("font-mono font-bold", textColor)}>{report.satellite.acquisitionTime}</span>
                     </div>
                  </div>
               </section>
            </div>
             <div className={clsx("p-4 border-t text-center", theme === 'white' ? "bg-slate-50 border-slate-200" : "bg-black/20 border-slate-800")}>
                 <span className="text-[10px] text-slate-500 font-mono">PREDICTIVE SKY-X // CLASSIFIED METEOROLOGICAL DATA</span>
             </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DashboardPanel;
