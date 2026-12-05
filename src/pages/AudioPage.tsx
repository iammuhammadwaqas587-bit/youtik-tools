import React from 'react';
import { AudioOnlyView } from '../components/AudioOnlyView';
import { ResponsibleUseNotice } from '../components/ResponsibleUseNotice';
import { RelatedBlogGuides } from '../components/RelatedBlogGuides';
import { VideoInfo } from '../types';
import { Music, Zap, CheckCircle2, Volume2, ShieldCheck, HelpCircle } from 'lucide-react';

interface AudioPageProps {
  onStartDownloadAudio: (video: VideoInfo, bitrate: string, format: string) => void;
  onShowToast: (msg: string) => void;
  onNavigate: (path: string) => void;
}

export const AudioPage: React.FC<AudioPageProps> = ({
  onStartDownloadAudio,
  onShowToast,
  onNavigate,
}) => {
  return (
    <div className="space-y-12">
      {/* Audio Ripper Main Tool */}
      <AudioOnlyView
        onStartDownloadAudio={onStartDownloadAudio}
        onShowToast={onShowToast}
      />

      <div className="max-w-4xl mx-auto px-4">
        <ResponsibleUseNotice variant="compact" />
      </div>

      <section className="max-w-4xl mx-auto space-y-8 px-4 text-slate-700 text-xs sm:text-sm leading-relaxed">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            Understanding Audio Bitrates for Podcasts, Lectures &amp; Creator Archives
          </h2>
          <p>
            Choosing the right audio bitrate balances file size against acoustic clarity. Low bitrates (64–96 kbps) can introduce audible compression artifacts in music, while speech-only lectures compress cleanly at 128 kbps.
          </p>
          <p>
            YouTikTools lets creators and educators export authorized audio streams at <strong>320 kbps constant bitrate (CBR)</strong>, <strong>256 kbps AAC</strong>, or compact <strong>128 kbps MP3</strong> depending on storage and playback needs.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-slate-900 text-xs">320 kbps MP3</span>
              <p className="text-[11px] text-slate-500 mt-1">
                High-fidelity stereo preservation for authorized creator stems, music beds, and editing archives.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-slate-900 text-xs">256 kbps M4A / AAC</span>
              <p className="text-[11px] text-slate-500 mt-1">
                Modern Apple and mobile audio container offering smaller sizes at comparable fidelity.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-slate-900 text-xs">128 kbps Compact</span>
              <p className="text-[11px] text-slate-500 mt-1">
                Lightweight audio files suited for spoken lectures, interviews, and study notes (~0.96 MB per minute).
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            Local Audio Editing &amp; Conversion Companion Tools
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            If you already have local MP3, WAV, M4A, or OGG files on your device and want to convert formats offline or cut exact timestamps without uploading audio anywhere, use our browser-local Web Audio utilities:
          </p>
          <div className="flex flex-wrap gap-2.5 text-xs font-bold">
            <a
              href="/audio-converter"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/audio-converter');
              }}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Offline Audio Converter (MP3/WAV/OGG)
            </a>
            <a
              href="/mp3-cutter"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/mp3-cutter');
              }}
              className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer"
            >
              Visual Waveform MP3 Cutter
            </a>
          </div>
        </div>
      </section>

      <RelatedBlogGuides
        toolPath="/youtube-to-mp3"
        onNavigate={onNavigate}
      />
    </div>
  );
};
