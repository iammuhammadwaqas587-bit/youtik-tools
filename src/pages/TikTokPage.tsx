import React from 'react';
import { TikTokDownloader } from '../components/TikTokDownloader';
import { ResponsibleUseNotice } from '../components/ResponsibleUseNotice';
import { RelatedBlogGuides } from '../components/RelatedBlogGuides';
import { 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  Film, 
  Music, 
  Smartphone, 
  Laptop,
  HelpCircle
} from 'lucide-react';

interface TikTokPageProps {
  onShowToast: (msg: string) => void;
  onRecordHistory: (item: {
    title: string;
    thumbnail: string;
    format: string;
    url: string;
    downloadUrl: string;
    extension: string;
  }) => void;
  onNavigate: (path: string) => void;
  initialUrl?: string;
}

export const TikTokPage: React.FC<TikTokPageProps> = ({
  onShowToast,
  onRecordHistory,
  onNavigate,
  initialUrl = '',
}) => {
  return (
    <div className="space-y-12">
      {/* Downloader Main Component */}
      <TikTokDownloader
        initialUrl={initialUrl}
        onShowToast={onShowToast}
        onRecordHistory={onRecordHistory}
      />

      <div className="max-w-3xl mx-auto px-4">
        <ResponsibleUseNotice variant="compact" />
      </div>

      {/* Creator Archival & Compatibility Overview */}
      <section className="max-w-4xl mx-auto space-y-10 px-4 text-slate-700 text-xs sm:text-sm leading-relaxed">
        {/* Feature comparison */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-4">
            Creator Backup &amp; Media Compatibility Features
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-100 text-cyan-800 font-bold flex items-center justify-center">
                <Sparkles className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Clean Creator Archives</h3>
              <p className="text-xs text-slate-600">
                Retrieve standard H.264 MP4 backups of your own published clips or authorized public posts for cross-platform editing.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-100 text-cyan-800 font-bold flex items-center justify-center">
                <Music className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Standard MP3 Audio</h3>
              <p className="text-xs text-slate-600">
                Export original creator voiceovers or licensed soundtrack tracks as clean MP3 files for podcasting or accessibility transcripts.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-100 text-cyan-800 font-bold flex items-center justify-center">
                <Film className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Original Source Resolution</h3>
              <p className="text-xs text-slate-600">
                Preserves native 1080×1920 vertical framing and frame rate so backed-up clips look crisp in timeline editors.
              </p>
            </div>
          </div>
        </div>

        {/* How to save to camera roll on iPhone and Android */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            How to Save Archived Clips to Camera Roll (iPhone &amp; Android)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                <Smartphone className="h-4 w-4 text-cyan-700" />
                <span>iPhone / iPad (iOS Safari)</span>
              </div>
              <p>
                Open Safari, paste an authorized clip URL into YouTikTools, and export the H.264 MP4 archive. Once finished, tap the Safari download arrow in the address bar, open the video, tap <em>&quot;Share&quot;</em>, and choose <strong>&quot;Save Video&quot;</strong> to store it inside Photos.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                <Laptop className="h-4 w-4 text-emerald-700" />
                <span>Android &amp; Desktop Browsers</span>
              </div>
              <p>
                Paste the authorized link and select HD MP4. The file saves directly into your device&apos;s <em>Downloads</em> folder and opens cleanly in Google Photos, Samsung Gallery, Premiere Pro, CapCut, or QuickTime.
              </p>
            </div>
          </div>
        </div>

        {/* Technical Vertical Specs */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            Vertical 9:16 Mastering Notes for Creators
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Keeping your own original 1080×1920 vertical master files backed up avoids generational compression loss when publishing tutorials across YouTube Shorts, Instagram Reels, and LinkedIn video. Standard H.264 MP4 with 48 kHz AAC audio ensures universal editor timeline compatibility without codec conversion delays.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-slate-900 block">Frame Dimensions</span>
              <span className="text-slate-600">1080 × 1920 px (9:16 portrait)</span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-slate-900 block">Audio Standard</span>
              <span className="text-slate-600">AAC-LC stereo / clean MP3 export</span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-slate-900 block">Privacy Policy</span>
              <span className="text-slate-600">Public creator links only; zero account logins</span>
            </div>
          </div>
        </div>
      </section>

      <RelatedBlogGuides
        toolPath="/tiktok-video-downloader"
        onNavigate={onNavigate}
      />
    </div>
  );
};
