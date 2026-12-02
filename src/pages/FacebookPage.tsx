import React, { useState } from 'react';
import { FacebookDownloader } from '../components/FacebookDownloader';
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
  Share2,
  Tv,
  Zap,
  Lock,
  ArrowRight
} from 'lucide-react';

interface FacebookPageProps {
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

export const FacebookPage: React.FC<FacebookPageProps> = ({
  onShowToast,
  onRecordHistory,
  onNavigate,
  initialUrl = '',
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How do I archive my published Facebook Reels or Watch clips in 1080p MP4?',
      a: 'Copy the link to your own published post or authorized public clip, paste it above, and inspect the available 1080p H.264/AAC MP4 stream for offline backup.'
    },
    {
      q: 'Does the tool support fb.watch and Reel short links?',
      a: 'Yes. It parses standard desktop Watch URLs, Reel URLs, and short fb.watch links cleanly.'
    },
    {
      q: 'Can I extract spoken audio for accessibility or podcast archives?',
      a: 'Yes. Select the 320 kbps MP3 audio option when archiving your own lectures, interviews, or authorized creator talks.'
    },
    {
      q: 'How do I save an archived MP4 file to iPhone Photos?',
      a: 'In iOS Safari, open the Downloads button in the address bar, tap your saved MP4, choose Share, and select "Save Video" to store it in Photos.'
    },
    {
      q: 'Are private profiles or closed group videos supported?',
      a: 'No. To respect privacy and access permissions, only publicly accessible creator posts and authorized links can be inspected.'
    }
  ];

  return (
    <div className="space-y-12">
      {/* Downloader Main Component */}
      <FacebookDownloader
        initialUrl={initialUrl}
        onShowToast={onShowToast}
        onRecordHistory={onRecordHistory}
      />

      <div className="max-w-3xl mx-auto px-4">
        <ResponsibleUseNotice variant="compact" />
      </div>

      {/* SEO Content & In-Depth Technical Information */}
      <section className="max-w-4xl mx-auto space-y-10 px-4 text-slate-700 text-xs sm:text-sm leading-relaxed">
        {/* Why Choose YouTikTools for Facebook */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <span className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
              <Share2 className="h-4 w-4" />
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Creator Backup &amp; Facebook MP4 Compatibility Features
            </h2>
          </div>
          <p className="text-xs text-slate-500 mb-6">
            A streamlined browser utility for creators and educators to archive authorized public Facebook Watch streams and Reels into standard MP4 files without installing desktop software.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 font-bold flex items-center justify-center">
                <Film className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Full HD 1080p &amp; 720p</h3>
              <p className="text-xs text-slate-600">
                Preserve crisp high-definition video with synchronized AAC audio in standard H.264 MP4 for reliable desktop and mobile editing.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 font-bold flex items-center justify-center">
                <Zap className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">FB Reels &amp; Watch Support</h3>
              <p className="text-xs text-slate-600">
                Universal link handling: supports <code>facebook.com/watch</code>, <code>facebook.com/reel</code>, and mobile <code>fb.watch</code> short links.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 font-bold flex items-center justify-center">
                <Music className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Clean Speech &amp; Audio Export</h3>
              <p className="text-xs text-slate-600">
                Archive spoken commentary, podcast segments, or licensed original audio in portable 320 kbps MP3 for editing and transcription.
              </p>
            </div>
          </div>
        </div>

        {/* Step-by-Step Instructions */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            How to Archive Authorized Facebook Clips in 3 Steps
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="w-7 h-7 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                1
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Copy Authorized URL</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Open your published post or authorized clip on Facebook, tap <strong>Share</strong>, and select <strong>Copy Link</strong>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="w-7 h-7 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                2
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Inspect Stream Options</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Paste the URL above and click <strong>Inspect Link</strong> to view available HD and standard resolution containers.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="w-7 h-7 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                3
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Save Standard MP4</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Choose <strong>1080p HD</strong> or <strong>720p</strong> to archive the universal MP4 directly onto your device.
              </p>
            </div>
          </div>
        </div>

        {/* Device Compatibility Guide */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            Device Compatibility: iPhone, Android, Mac & Windows
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                <Smartphone className="h-4 w-4 text-blue-600" />
                <span>iPhone & iPad (iOS Safari)</span>
              </div>
              <p>
                Apple devices support native MP4 playback. In Safari, tap Download, open the Downloads manager, tap the share icon, and select <strong>"Save Video"</strong> to export it into the Apple Photos app.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                <Laptop className="h-4 w-4 text-emerald-600" />
                <span>Android & Laptops</span>
              </div>
              <p>
                On Android (Chrome, Samsung Internet) or PC/Mac, downloaded MP4s save directly to your default Downloads folder and appear in your gallery or media player.
              </p>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Facebook Downloader Frequently Asked Questions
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
                    className="w-full flex items-center justify-between text-left font-bold text-slate-800 hover:text-blue-600 transition-colors cursor-pointer gap-4"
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
        toolPath="/facebook-video-downloader"
        onNavigate={onNavigate}
      />
    </div>
  );
};
