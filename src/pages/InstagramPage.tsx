import React, { useState } from 'react';
import { InstagramDownloader } from '../components/InstagramDownloader';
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
  HelpCircle,
  Instagram,
  Zap,
  ArrowRight
} from 'lucide-react';

interface InstagramPageProps {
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

export const InstagramPage: React.FC<InstagramPageProps> = ({
  onShowToast,
  onRecordHistory,
  onNavigate,
  initialUrl = '',
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How do I archive my published Instagram Reels in 1080p quality?',
      a: 'Copy the link from Instagram (Share -> Copy Link), paste it into the inspection box above, and choose your preferred original MP4 stream for local creator backup.'
    },
    {
      q: 'Can I export spoken audio from my own Reels or educational talks?',
      a: 'Yes. Use the audio export option when archiving your own voiceovers, speeches, or authorized creator recordings.'
    },
    {
      q: 'How do I save an archived MP4 Reel into my iPhone Camera Roll?',
      a: 'In iOS Safari, open the Safari Downloads menu, tap your saved MP4 file, tap Share, and select "Save Video" to store it in Photos.'
    },
    {
      q: 'Do I need to enter my Instagram password or account login?',
      a: 'No. YouTikTools never asks for social logins, cookies, or Instagram credentials.'
    },
    {
      q: 'Are private Instagram accounts or close-friends stories supported?',
      a: 'No. To protect user privacy and account security, only publicly accessible creator posts and authorized links can be inspected.'
    }
  ];

  return (
    <div className="space-y-12">
      {/* Downloader Main Component */}
      <InstagramDownloader
        initialUrl={initialUrl}
        onShowToast={onShowToast}
        onRecordHistory={onRecordHistory}
      />

      <div className="max-w-3xl mx-auto px-4">
        <ResponsibleUseNotice variant="compact" />
      </div>

      {/* SEO Content & In-Depth Technical Information */}
      <section className="max-w-4xl mx-auto space-y-10 px-4 text-slate-700 text-xs sm:text-sm leading-relaxed">
        {/* Why Choose YouTikTools for Instagram */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <span className="p-1.5 rounded-lg bg-pink-100 text-pink-700">
              <Instagram className="h-4 w-4" />
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Creator Backup &amp; Multi-Slide Carousel Archive Features
            </h2>
          </div>
          <p className="text-xs text-slate-500 mb-6">
            A fast browser utility to archive your own published Instagram Reels and authorized public video posts as standard MP4 files with no account login required.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-800 font-bold flex items-center justify-center">
                <Film className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Original 9:16 &amp; 4:5 Framing</h3>
              <p className="text-xs text-slate-600">
                Preserves vertical 1080×1920 Reels and 1080×1350 carousel slides without re-compression so archived copies remain sharp.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-800 font-bold flex items-center justify-center">
                <Music className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Voiceover &amp; Audio Export</h3>
              <p className="text-xs text-slate-600">
                Save original creator voiceovers, spoken tutorials, or licensed soundtracks cleanly for editing and subtitle workflows.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-800 font-bold flex items-center justify-center">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">No Social Login Required</h3>
              <p className="text-xs text-slate-600">
                Zero Instagram passwords or OAuth tokens required. All requests run over encrypted HTTPS without storing your session.
              </p>
            </div>
          </div>
        </div>

        {/* Step-by-Step Instructions */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            How to Archive Authorized Instagram Media in 3 Steps
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="w-7 h-7 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                1
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Copy Authorized URL</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Open your published Reel or authorized public post, tap <strong>Share</strong>, and select <strong>Copy Link</strong>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="w-7 h-7 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                2
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Inspect Media Items</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Paste the URL above and click <strong>Inspect Link</strong> to list available Reels MP4 streams and carousel slides.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="w-7 h-7 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                3
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Save Original Files</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Store individual HD MP4 clips or high-resolution JPG slides neatly on your laptop or phone camera roll.
              </p>
            </div>
          </div>
        </div>

        {/* Device Compatibility Guide */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            How to Save to iPhone Camera Roll and Android Gallery
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                <Smartphone className="h-4 w-4 text-pink-600" />
                <span>iPhone & iPad (iOS Safari)</span>
              </div>
              <p>
                Open Safari, paste the Instagram reel link and click download. Once downloaded, tap the Safari downloads icon, tap the video file, tap the Share icon in the bottom-left, and tap <strong>"Save Video"</strong> to store it in your Camera Roll.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                <Laptop className="h-4 w-4 text-emerald-600" />
                <span>Android & Computer</span>
              </div>
              <p>
                In Chrome on Android or desktop browsers, downloads automatically save to your default Downloads folder and immediately appear in Google Photos or your media library.
              </p>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-pink-600" />
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Instagram Downloader Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between text-left font-bold text-slate-800 hover:text-pink-600 transition-colors cursor-pointer gap-4"
                  >
                    <span>{faq.q}</span>
                    <span className="font-mono text-slate-400">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs text-slate-600 leading-relaxed animate-in fade-in">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <RelatedBlogGuides
        toolPath="/instagram-video-downloader"
        onNavigate={onNavigate}
      />
    </div>
  );
};
