import React, { useState } from 'react';
import {
  Wrench,
  Search,
  ArrowRight,
  Film,
  Sparkles,
  Music,
  FileVideo,
  Minimize2,
  Scissors,
  Layers,
  Image,
  FileText,
  Info,
  Calculator,
  Gauge,
  Maximize2,
  Languages,
  Tag,
  ScrollText,
  ShieldCheck,
  Share2,
  Instagram,
  Tv,
  FileImage,
  Calendar,
  Compass,
  Map,
  Coins,
  QrCode,
  GraduationCap,
  Moon,
  Baby,
  Scale,
  Zap,
  Banknote,
  Receipt,
  ArrowLeftRight,
  CreditCard,
  Camera,
  TrendingUp,
} from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { ResponsibleUseNotice } from '../components/ResponsibleUseNotice';
import { TOOLS_CATALOG, TOTAL_TOOLS_COUNT, type CatalogToolItem } from '../data/toolsCatalog';

interface ToolsDirectoryPageProps {
  onNavigate: (path: string) => void;
}

const TOOL_ICON_MAP: Record<string, React.ReactNode> = {
  'yt-down': <Film className="h-5 w-5 text-red-600" />,
  'tt-down': <Sparkles className="h-5 w-5 text-cyan-600" />,
  'fb-down': <Share2 className="h-5 w-5 text-blue-600" />,
  'ig-down': <Instagram className="h-5 w-5 text-pink-600" />,
  'mp3-rip': <Music className="h-5 w-5 text-amber-600" />,
  'yt-player': <Tv className="h-5 w-5 text-red-600" />,
  'batch-down': <Layers className="h-5 w-5 text-slate-700" />,
  'video-conv': <FileVideo className="h-5 w-5 text-indigo-600" />,
  'audio-conv': <Music className="h-5 w-5 text-indigo-600" />,
  'img-conv': <FileImage className="h-5 w-5 text-red-600" />,
  'img-to-text': <FileText className="h-5 w-5 text-indigo-600" />,
  'vid-gif': <Image className="h-5 w-5 text-pink-600" />,
  'vid-comp': <Minimize2 className="h-5 w-5 text-emerald-600" />,
  'mp3-cutter': <Scissors className="h-5 w-5 text-indigo-600" />,
  'passport-photo': <Camera className="h-5 w-5 text-indigo-600" />,
  'vid-trim': <Scissors className="h-5 w-5 text-orange-600" />,
  'vid-merge': <Layers className="h-5 w-5 text-purple-600" />,
  'vid-meta': <Info className="h-5 w-5 text-blue-600" />,
  'res-check': <Maximize2 className="h-5 w-5 text-teal-600" />,
  'frame-ext': <FileText className="h-5 w-5 text-amber-700" />,
  'thumb-gen': <Image className="h-5 w-5 text-red-500" />,
  'income-tax': <Banknote className="h-5 w-5 text-emerald-600" />,
  'elec-bill': <Receipt className="h-5 w-5 text-amber-600" />,
  'currency-conv': <ArrowLeftRight className="h-5 w-5 text-indigo-600" />,
  'cnic-decoder': <CreditCard className="h-5 w-5 text-emerald-600" />,
  'size-calc': <Calculator className="h-5 w-5 text-emerald-700" />,
  'aspect-calc': <Maximize2 className="h-5 w-5 text-blue-700" />,
  'bitrate-calc': <Gauge className="h-5 w-5 text-violet-600" />,
  'fps-calc': <Gauge className="h-5 w-5 text-indigo-700" />,
  'age-calc': <Calendar className="h-5 w-5 text-red-600" />,
  'prayer-times': <Compass className="h-5 w-5 text-emerald-600" />,
  'land-area': <Map className="h-5 w-5 text-emerald-600" />,
  'gold-calc': <Coins className="h-5 w-5 text-amber-600" />,
  'lesco-bill': <Zap className="h-5 w-5 text-amber-600" />,
  'gpa-calc': <GraduationCap className="h-5 w-5 text-red-600" />,
  'zakat-calc': <Coins className="h-5 w-5 text-emerald-600" />,
  'hijri-conv': <Calendar className="h-5 w-5 text-emerald-600" />,
  'ramadan-table': <Moon className="h-5 w-5 text-emerald-600" />,
  'baby-names': <Baby className="h-5 w-5 text-emerald-600" />,
  'wirasat-calc': <Scale className="h-5 w-5 text-emerald-600" />,
  'qr-gen': <QrCode className="h-5 w-5 text-slate-900" />,
  'yt-thumb': <Image className="h-5 w-5 text-red-600" />,
  'yt-tag-gen': <Tag className="h-5 w-5 text-red-600" />,
  'fancy-text': <Sparkles className="h-5 w-5 text-purple-600" />,
  'yt-earnings': <TrendingUp className="h-5 w-5 text-indigo-600" />,
  'captions-tool': <Languages className="h-5 w-5 text-emerald-600" />,
  'tags-tool': <Tag className="h-5 w-5 text-blue-600" />,
  'transcript-tool': <ScrollText className="h-5 w-5 text-violet-600" />,
};

interface ToolDefinition extends CatalogToolItem {
  icon: React.ReactNode;
}

const ALL_TOOLS: ToolDefinition[] = TOOLS_CATALOG.map((item) => ({
  ...item,
  icon: TOOL_ICON_MAP[item.id] || <span className="text-lg">{item.emoji}</span>,
}));

export const ToolsDirectoryPage: React.FC<ToolsDirectoryPageProps> = ({ onNavigate }) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Tools', count: ALL_TOOLS.length },
    { id: 'download', label: 'Media Archive', count: ALL_TOOLS.filter(t => t.category === 'download').length },
    { id: 'conversion', label: 'Conversion', count: ALL_TOOLS.filter(t => t.category === 'conversion').length },
    { id: 'compression', label: 'Compression', count: ALL_TOOLS.filter(t => t.category === 'compression').length },
    { id: 'editing', label: 'Editing', count: ALL_TOOLS.filter(t => t.category === 'editing').length },
    { id: 'analysis', label: 'Video Analysis', count: ALL_TOOLS.filter(t => t.category === 'analysis').length },
    { id: 'calculators', label: 'Calculators', count: ALL_TOOLS.filter(t => t.category === 'calculators').length },
    { id: 'creator', label: 'Creator Metadata', count: ALL_TOOLS.filter(t => t.category === 'creator').length },
  ].filter((cat) => cat.id === 'all' || cat.count > 0);

  const filteredTools = ALL_TOOLS.filter(tool => {
    const matchesCategory = activeCategory === 'all' || tool.category === activeCategory;
    const matchesSearch = search.trim() === '' || 
      tool.name.toLowerCase().includes(search.toLowerCase()) || 
      tool.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-10 max-w-5xl mx-auto px-4 py-4 sm:py-6">
      {/* Header */}
      <header className="text-center max-w-2xl mx-auto space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-red-600">
          {TOTAL_TOOLS_COUNT} Free Browser Utilities
        </p>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          Complete Online Calculators, QR &amp; Media Tools Directory
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
          Explore our complete suite of Islamic &amp; Pakistan calculators, university GPA planners, Marla land converters, QR &amp; image tools, and authorized media editing utilities.
        </p>
      </header>

      {/* Responsible Use Banner */}
      <ResponsibleUseNotice variant="compact" />

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeCategory === cat.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>{cat.label}</span>
              <span className={`ml-1 text-[10px] ${activeCategory === cat.id ? 'text-slate-300' : 'text-slate-400'}`}>
                ({cat.count})
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tools..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 outline-none focus:border-slate-400 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {filteredTools.map((tool) => (
          <div
            key={tool.id}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 group-hover:scale-105 transition-transform">
                  {tool.icon}
                </div>
                {tool.badge && (
                  <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                    {tool.badge}
                  </span>
                )}
              </div>

              <h2 className="text-sm font-bold text-slate-900 group-hover:text-red-600 transition-colors">
                {tool.name}
              </h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed font-normal">
                {tool.description}
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 capitalize">
                {tool.category}
              </span>
              <a
                href={tool.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(tool.path);
                }}
                className="flex items-center gap-1 text-xs font-bold text-slate-900 group-hover:text-red-600 transition-colors cursor-pointer"
              >
                <span>Use Tool</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {filteredTools.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6">
          <p className="text-sm text-slate-500">No tools found matching "{search}".</p>
          <button
            onClick={() => { setSearch(''); setActiveCategory('all'); }}
            className="mt-3 text-xs font-bold text-red-600 hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Mid Ad Slot */}
      <AdSlot position="middle" />

      {/* Informative Platform Section */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <h2>Why Use YouTikTools?</h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          YouTikTools brings together transparent calculation tools and client-side media utilities in one fast workspace. From Sunni Hanafi Wirasat and 52.5-tola Zakat Nisab math to HTML5 Canvas image conversion and video bitrate estimation, every tool prioritizes accuracy, browser privacy, and ease of use.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-slate-700">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="font-bold text-slate-900 block mb-1">Open Browser Access</span>
            <p className="text-slate-500">No account registration, no paywalls, and no desktop installers needed.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="font-bold text-slate-900 block mb-1">Privacy Focused</span>
            <p className="text-slate-500">Calculators, QR tools, image conversion, and frame extraction run directly inside your browser.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="font-bold text-slate-900 block mb-1">Documented Standards</span>
            <p className="text-slate-500">Uses Karachi Hanafi Salah schedules, HEC 4.0 grading defaults, 272.25 sq ft Marla, and standard H.264/AAC.</p>
          </div>
        </div>
      </section>

      {/* Bottom Ad Slot */}
      <AdSlot position="bottom" />
    </div>
  );
};
