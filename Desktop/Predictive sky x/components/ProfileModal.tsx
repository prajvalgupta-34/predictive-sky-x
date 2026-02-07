
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { X, User as UserIcon, Mail, Shield, Activity, Map, Camera, Check, Upload, Loader2, Sparkles, Palette, Shirt, UserRound, Glasses, Eye, Smile, Star } from 'lucide-react';
import { User, ThemeMode, Language } from '../types';
import { TRANSLATIONS } from '../constants';
import { updateUserAvatar } from '../services/authService';
import clsx from 'clsx';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onUserUpdate: (user: User) => void;
  theme: ThemeMode;
  language: Language;
}

const AVATAR_DATA = {
  genders: [
    { id: 'feminine', label: 'Feminine', seed: 'Aneka' },
    { id: 'masculine', label: 'Masculine', seed: 'Felix' },
    { id: 'neutral', label: 'Neutral', seed: 'Sasha' }
  ],
  traits: {
    hair: [
      { id: 'longHair', label: 'Long Flow' },
      { id: 'shortHair', label: 'Classic' },
      { id: 'bob', label: 'Bob' },
      { id: 'curvy', label: 'Curvy' },
      { id: 'shaggy', label: 'Shaggy' },
      { id: 'turban', label: 'Turban' },
      { id: 'hijab', label: 'Hijab' },
      { id: 'noHair', label: 'Bald' },
      { id: 'winterHat02', label: 'Beanie' },
      { id: 'shortCurly', label: 'Curly' },
    ],
    eyes: [
      { id: 'default', label: 'Natural' },
      { id: 'happy', label: 'Happy' },
      { id: 'wink', label: 'Wink' },
      { id: 'hearts', label: 'Hearts' },
      { id: 'squint', label: 'Squint' },
      { id: 'closed', label: 'Sleepy' },
    ],
    mouth: [
      { id: 'default', label: 'Neutral' },
      { id: 'smile', label: 'Smile' },
      { id: 'serious', label: 'Serious' },
      { id: 'twinkle', label: 'Cheeky' },
      { id: 'tongue', label: 'Tongue' },
      { id: 'grimace', label: 'Awkward' },
    ],
    clothing: [
      { id: 'blazerAndShirt', label: 'Professional' },
      { id: 'collarAndSweater', label: 'Smart' },
      { id: 'graphicShirt', label: 'Street' },
      { id: 'hoodie', label: 'Active' },
      { id: 'overall', label: 'Field' },
      { id: 'shirtVNeck', label: 'Modern' },
    ],
    accessories: [
      { id: 'none', label: 'None' },
      { id: 'kurt', label: 'Wayfarer' },
      { id: 'prescription01', label: 'Round' },
      { id: 'prescription02', label: 'Rimless' },
      { id: 'round', label: 'Retro' },
      { id: 'sunglasses', label: 'Sun' },
    ]
  },
  colors: ['2c3e50', 'e74c3c', '3498db', '2ecc71', 'f1c40f', '9b59b6', 'ffffff', '000000', 'ff9ff3', '54a0ff']
};

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, user, onUserUpdate, theme, language }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'studio'>('info');
  const [studioTab, setStudioTab] = useState<'base' | 'face' | 'hair' | 'gear' | 'style'>('base');
  const [updating, setUpdating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Studio Selection State
  const [gender, setGender] = useState<'masculine' | 'feminine' | 'neutral'>('neutral');
  const [top, setTop] = useState('shortHair');
  const [eye, setEye] = useState('default');
  const [mouth, setMouth] = useState('default');
  const [clothes, setClothes] = useState('graphicShirt');
  const [clothingColor, setClothingColor] = useState('3498db');
  const [accessory, setAccessory] = useState('none');

  const previewUrl = useMemo(() => {
    const baseSeed = AVATAR_DATA.genders.find(g => g.id === gender)?.seed || 'Sasha';
    const params = new URLSearchParams({
      seed: baseSeed,
      top: top,
      eyes: eye,
      mouth: mouth,
      clothing: clothes,
      clothingColor: clothingColor,
      accessories: accessory,
      backgroundColor: 'b6e3f4',
      backgroundType: 'gradientLinear'
    });
    return `https://api.dicebear.com/7.x/avataaars/svg?${params.toString()}`;
  }, [gender, top, eye, mouth, clothes, clothingColor, accessory]);

  const getTraitThumb = (traitType: string, value: string) => {
    const baseSeed = AVATAR_DATA.genders.find(g => g.id === gender)?.seed || 'Sasha';
    const params = new URLSearchParams({
      seed: baseSeed,
      [traitType]: value,
      size: '64'
    });
    // Add current context to make thumb relevant
    if (traitType !== 'top') params.set('top', top);
    if (traitType !== 'eyes') params.set('eyes', eye);
    return `https://api.dicebear.com/7.x/avataaars/svg?${params.toString()}`;
  };

  if (!isOpen || !user) return null;
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const handleSaveAvatar = async () => {
    setUpdating(true);
    try {
      const updatedUser = await updateUserAvatar(user.id, previewUrl);
      onUserUpdate(updatedUser);
      setActiveTab('info');
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      setUpdating(true);
      try {
        const updatedUser = await updateUserAvatar(user.id, base64String);
        onUserUpdate(updatedUser);
      } catch (err) {
        console.error(err);
      } finally {
        setUpdating(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-[2500] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose}></div>
      
      <div className={clsx(
        "relative w-full max-w-md h-[720px] rounded-[3rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] border overflow-hidden flex flex-col animate-in zoom-in-95 transition-all",
        theme === 'black' ? "bg-black border-slate-800 text-white" :
        theme === 'blue' ? "bg-slate-900 border-slate-700 text-slate-100" :
        "bg-white border-slate-200 text-slate-900"
      )}>
        
        {/* Header Preview Card */}
        <div className="h-56 bg-gradient-to-b from-indigo-500 to-blue-600 relative flex flex-col items-center justify-center">
           <button onClick={onClose} className="absolute top-8 right-8 p-2 bg-white/20 hover:bg-white/30 rounded-full text-white backdrop-blur-md transition-all">
             <X className="w-5 h-5" />
           </button>
           
           <div className="relative group">
              <div className="w-32 h-32 rounded-full bg-white p-1 shadow-2xl overflow-hidden border-4 border-white/20 relative">
                 <img 
                    src={activeTab === 'studio' ? previewUrl : user.avatarUrl} 
                    alt={user.name} 
                    className="w-full h-full rounded-full object-cover bg-slate-100 transition-all duration-500" 
                 />
                 {activeTab === 'studio' && <div className="absolute inset-0 bg-blue-500/10 animate-pulse pointer-events-none"></div>}
              </div>
              <div className="absolute -bottom-2 -right-2 bg-yellow-400 p-2.5 rounded-full border-4 border-blue-600 shadow-lg transform group-hover:scale-110 transition-transform cursor-pointer" onClick={() => setActiveTab('studio')}>
                 <Sparkles className="w-4 h-4 text-blue-900" />
              </div>
           </div>
           
           <div className="mt-3 text-center">
              <h2 className="text-xl font-black uppercase tracking-tighter text-white drop-shadow-md">{user.name}</h2>
              <p className="text-[10px] font-bold text-blue-100 uppercase tracking-widest flex items-center justify-center gap-1 opacity-80">
                 <Shield className="w-3 h-3" /> Sector Responder ID: {user.id.slice(-6)}
              </p>
           </div>
        </div>

        {/* Global Tabs */}
        <div className={clsx("flex p-2 gap-2 mx-6 mt-4 rounded-3xl", theme === 'white' ? "bg-slate-100" : "bg-white/5")}>
           <button 
             onClick={() => setActiveTab('info')}
             className={clsx("flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all", activeTab === 'info' ? "bg-white text-blue-600 shadow-md" : "text-slate-500")}
           >
              <UserIcon className="w-4 h-4" /> Account
           </button>
           <button 
             onClick={() => setActiveTab('studio')}
             className={clsx("flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all", activeTab === 'studio' ? "bg-yellow-400 text-blue-900 shadow-md" : "text-slate-500")}
           >
              <Star className="w-4 h-4" /> 3D Studio
           </button>
        </div>

        {/* Dynamic Content */}
        <div className="flex-1 overflow-hidden mt-4">
           {activeTab === 'info' ? (
             <div className="p-8 space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <div className="grid grid-cols-1 gap-4">
                   <div className={clsx("p-5 rounded-[2rem] border flex items-center gap-5", theme === 'white' ? "bg-slate-50 border-slate-100" : "bg-white/5 border-white/5")}>
                      <div className="p-4 bg-blue-500/10 rounded-2xl text-blue-500 shadow-inner"><Mail className="w-6 h-6" /></div>
                      <div>
                         <p className="text-[10px] uppercase font-black text-slate-500 tracking-wider mb-1">Authenticated ID</p>
                         <p className="text-sm font-bold truncate max-w-[200px]">{user.email}</p>
                      </div>
                   </div>
                   <div className={clsx("p-5 rounded-[2rem] border flex items-center gap-5", theme === 'white' ? "bg-slate-50 border-slate-100" : "bg-white/5 border-white/5")}>
                      <div className="p-4 bg-emerald-500/10 rounded-2xl text-emerald-500 shadow-inner"><Activity className="w-6 h-6" /></div>
                      <div>
                         <p className="text-[10px] uppercase font-black text-slate-500 tracking-wider mb-1">Field Experience</p>
                         <p className="text-sm font-bold">14 Active Deployments</p>
                      </div>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className={clsx("p-6 rounded-[2rem] border text-center relative overflow-hidden", theme === 'white' ? "bg-slate-50 border-slate-100" : "bg-white/5 border-white/5")}>
                      <Star className="w-6 h-6 mx-auto mb-2 text-yellow-500" />
                      <div className="text-3xl font-black">4.9</div>
                      <div className="text-[9px] uppercase text-slate-500 font-black tracking-widest">Reliability</div>
                   </div>
                   <div className={clsx("p-6 rounded-[2rem] border text-center", theme === 'white' ? "bg-slate-50 border-slate-100" : "bg-white/5 border-white/5")}>
                      <Map className="w-6 h-6 mx-auto mb-2 text-cyan-500" />
                      <div className="text-3xl font-black">12</div>
                      <div className="text-[9px] uppercase text-slate-500 font-black tracking-widest">Sectors</div>
                   </div>
                </div>

                <button onClick={() => fileInputRef.current?.click()} className="w-full py-6 border-2 border-dashed border-slate-700/50 rounded-[2rem] text-slate-500 hover:text-cyan-400 hover:border-cyan-500 transition-all flex flex-col items-center justify-center gap-1 group">
                   <Upload className="w-6 h-6 group-hover:-translate-y-1 transition-transform" />
                   <span className="text-[10px] font-black uppercase tracking-[0.2em]">Upload Photo</span>
                   <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
                </button>
             </div>
           ) : (
             <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4">
                {/* Visual Trait Selector Tabs */}
                <div className="flex justify-around py-4 bg-black/10 backdrop-blur-md border-y border-white/5">
                   {[
                     { id: 'base', icon: <UserRound className="w-5 h-5" /> },
                     { id: 'face', icon: <Smile className="w-5 h-5" /> },
                     { id: 'hair', icon: <Palette className="w-5 h-5" /> },
                     { id: 'gear', icon: <Glasses className="w-5 h-5" /> },
                     { id: 'style', icon: <Shirt className="w-5 h-5" /> },
                   ].map((item) => (
                     <button 
                       key={item.id} 
                       onClick={() => setStudioTab(item.id as any)}
                       className={clsx(
                         "p-3 rounded-2xl transition-all relative", 
                         studioTab === item.id ? "bg-blue-600 text-white shadow-lg scale-110" : "text-slate-500 hover:text-slate-300"
                       )}
                     >
                       {item.icon}
                       {studioTab === item.id && <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"></div>}
                     </button>
                   ))}
                </div>

                {/* Trait Selection Grid */}
                <div className="flex-1 p-6 overflow-y-auto">
                   {studioTab === 'base' && (
                     <div className="space-y-6">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Body Framework</label>
                        <div className="grid grid-cols-3 gap-4">
                           {AVATAR_DATA.genders.map((g) => (
                             <button 
                               key={g.id} 
                               onClick={() => setGender(g.id as any)}
                               className={clsx(
                                 "flex flex-col items-center gap-3 p-5 rounded-[2rem] border-2 transition-all",
                                 gender === g.id ? "border-blue-500 bg-blue-500/10" : "border-slate-800 hover:border-slate-700"
                               )}
                             >
                               <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${g.seed}&size=48`} className="w-12 h-12 rounded-full bg-slate-100 p-1" alt={g.label} />
                               <span className={clsx("text-[9px] font-black uppercase", gender === g.id ? "text-blue-500" : "text-slate-500")}>{g.label}</span>
                             </button>
                           ))}
                        </div>
                     </div>
                   )}

                   {studioTab === 'face' && (
                     <div className="space-y-8">
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2 mb-4"><Eye className="w-3 h-3" /> Visual Sensors</label>
                          <div className="grid grid-cols-3 gap-3">
                            {AVATAR_DATA.traits.eyes.map((e) => (
                              <button 
                                key={e.id} 
                                onClick={() => setEye(e.id)}
                                className={clsx("p-2 rounded-2xl border-2 flex flex-col items-center gap-2", eye === e.id ? "border-blue-500 bg-blue-500/10" : "border-slate-800")}
                              >
                                <img src={getTraitThumb('eyes', e.id)} className="w-10 h-10" alt={e.label} />
                                <span className="text-[8px] font-bold uppercase">{e.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2 mb-4"><Smile className="w-3 h-3" /> Expression</label>
                          <div className="grid grid-cols-3 gap-3">
                            {AVATAR_DATA.traits.mouth.map((m) => (
                              <button 
                                key={m.id} 
                                onClick={() => setMouth(m.id)}
                                className={clsx("p-2 rounded-2xl border-2 flex flex-col items-center gap-2", mouth === m.id ? "border-blue-500 bg-blue-500/10" : "border-slate-800")}
                              >
                                <img src={getTraitThumb('mouth', m.id)} className="w-10 h-10" alt={m.label} />
                                <span className="text-[8px] font-bold uppercase">{m.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                     </div>
                   )}

                   {studioTab === 'hair' && (
                     <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Surface Styling</label>
                        <div className="grid grid-cols-3 gap-3">
                           {AVATAR_DATA.traits.hair.map((h) => (
                             <button 
                               key={h.id} 
                               onClick={() => setTop(h.id)}
                               className={clsx(
                                 "aspect-square rounded-[2rem] border-2 flex flex-col items-center justify-center gap-2 p-2 transition-all",
                                 top === h.id ? "border-blue-500 bg-blue-500/10" : "border-slate-800"
                               )}
                             >
                               <img src={getTraitThumb('top', h.id)} className="w-12 h-12" alt={h.label} />
                               <span className="text-[8px] font-bold uppercase truncate w-full text-center">{h.label}</span>
                             </button>
                           ))}
                        </div>
                     </div>
                   )}

                   {studioTab === 'gear' && (
                     <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Utility Gear</label>
                        <div className="grid grid-cols-3 gap-3">
                           {AVATAR_DATA.traits.accessories.map((a) => (
                             <button 
                               key={a.id} 
                               onClick={() => setAccessory(a.id)}
                               className={clsx(
                                 "aspect-square rounded-[2rem] border-2 flex flex-col items-center justify-center gap-2 p-2 transition-all",
                                 accessory === a.id ? "border-blue-500 bg-blue-500/10" : "border-slate-800"
                               )}
                             >
                               <img src={getTraitThumb('accessories', a.id)} className="w-12 h-12" alt={a.label} />
                               <span className="text-[8px] font-bold uppercase">{a.label}</span>
                             </button>
                           ))}
                        </div>
                     </div>
                   )}

                   {studioTab === 'style' && (
                     <div className="space-y-8">
                        <div>
                           <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4 block">Deployment Uniform</label>
                           <div className="grid grid-cols-3 gap-3">
                              {AVATAR_DATA.traits.clothing.map((c) => (
                                <button 
                                  key={c.id} 
                                  onClick={() => setClothes(c.id)}
                                  className={clsx(
                                    "aspect-square rounded-[2rem] border-2 flex flex-col items-center justify-center gap-2 p-2 transition-all",
                                    clothes === c.id ? "border-blue-500 bg-blue-500/10" : "border-slate-800"
                                  )}
                                >
                                  <img src={getTraitThumb('clothing', c.id)} className="w-12 h-12" alt={c.label} />
                                  <span className="text-[8px] font-bold uppercase text-center">{c.label}</span>
                                </button>
                              ))}
                           </div>
                        </div>
                        <div>
                           <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4 block">Fabric Color</label>
                           <div className="flex flex-wrap gap-3">
                              {AVATAR_DATA.colors.map((c) => (
                                <button 
                                  key={c} 
                                  onClick={() => setClothingColor(c)}
                                  className={clsx(
                                    "w-10 h-10 rounded-full border-4 transition-all hover:scale-110 shadow-xl",
                                    clothingColor === c ? "border-white ring-4 ring-blue-500 scale-110" : "border-slate-900"
                                  )}
                                  style={{ backgroundColor: `#${c}` }}
                                />
                              ))}
                           </div>
                        </div>
                     </div>
                   )}
                </div>

                {/* Final Deploy Button */}
                <div className="p-8 border-t border-white/5 bg-black/40 backdrop-blur-2xl">
                   <button 
                     onClick={handleSaveAvatar}
                     disabled={updating}
                     className="w-full py-5 bg-yellow-400 hover:bg-yellow-300 text-blue-900 font-black uppercase tracking-[0.3em] rounded-[2.5rem] shadow-[0_10px_30px_rgba(234,179,8,0.3)] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                   >
                     {updating ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Check className="w-6 h-6 stroke-[3]" /> Deploy Avatar</>}
                   </button>
                </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};
