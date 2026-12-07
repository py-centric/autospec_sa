import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, MessageCircle, Share2, X } from 'lucide-react';
import { VehicleListing, ViewPersona } from '../types/vehicle';
import {
  buildWebSharePayload,
  buildWhatsAppShareUrl,
  formatEfficiency,
  formatPowertrainLabel,
  formatZar,
  getEffectivePrice,
} from '../utils/calculations';

interface ShareSpecPanelProps {
  vehicle: VehicleListing;
  persona: ViewPersona;
  onClose: () => void;
}

export function ShareSpecPanel({ vehicle, persona, onClose }: ShareSpecPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [customNote, setCustomNote] = useState('');
  const [imageReady, setImageReady] = useState(false);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://autospec.co.za';

  const sharePayload = useMemo(
    () => buildWebSharePayload(vehicle, persona, origin, customNote),
    [vehicle, persona, origin, customNote]
  );

  const whatsappUrl = useMemo(
    () => buildWhatsAppShareUrl(sharePayload),
    [sharePayload]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1200;
    const H = 630;
    canvas.width = W;
    canvas.height = H;

    const drawCard = (img: HTMLImageElement | null) => {
      ctx.fillStyle = '#0B0E14';
      ctx.fillRect(0, 0, W, H);

      if (img) {
        const imgX = 580;
        const imgW = 620;
        const imgRatio = img.width / Math.max(1, img.height);
        const targetRatio = imgW / H;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;
        if (imgRatio > targetRatio) {
          sw = img.height * targetRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / targetRatio;
          sy = (img.height - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, imgX, 0, imgW, H);

        const grad = ctx.createLinearGradient(imgX - 20, 0, imgX + 260, 0);
        grad.addColorStop(0, '#0B0E14');
        grad.addColorStop(1, 'rgba(11,14,20,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(imgX - 20, 0, 280, H);
      }

      ctx.fillStyle = '#EF5340';
      ctx.font = '600 18px sans-serif';
      ctx.fillText('AUTOSPEC SA  ·  SPECIFICATION CARD', 48, 56);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 38px sans-serif';
      ctx.fillText(`${vehicle.year} ${vehicle.brand}`, 48, 114);
      ctx.font = '700 34px sans-serif';
      ctx.fillText(vehicle.model.slice(0, 26), 48, 158);

      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 28px monospace';
      ctx.fillText(formatZar(getEffectivePrice(vehicle)), 48, 212);

      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(48, 240);
      ctx.lineTo(540, 240);
      ctx.stroke();

      const specs: Array<[string, string]> = [
        ['POWER / TORQUE', `${vehicle.powerKw} kW / ${vehicle.torqueNm} Nm`],
        [
          '0-100 / 1/4 MILE',
          vehicle.performance.zeroTo100Sec !== null
            ? `${vehicle.performance.zeroTo100Sec}s / ${vehicle.performance.quarterMileSec ?? 'N/A'}s`
            : 'Not stated by OEM',
        ],
        [
          'BRAKES',
          vehicle.brakes
            ? `${vehicle.brakes.supplier.split('(')[0].trim()} (${vehicle.brakes.frontPistons}F/${vehicle.brakes.rearPistons}R)`
            : 'Not stated by OEM',
        ],
        [
          'EFFICIENCY / RANGE',
          vehicle.claimedRangeKm !== null
            ? `${formatEfficiency(vehicle)} · ${vehicle.claimedRangeKm} km`
            : formatEfficiency(vehicle),
        ],
        [
          vehicle.nurburgring ? 'NÜRBURGRING' : 'STOCK TYRES',
          vehicle.nurburgring
            ? vehicle.nurburgring.lapTime
            : vehicle.stockTyres.brandAndModel.slice(0, 22),
        ],
        [
          'SA SAFETY',
          vehicle.safetySA.stars > 0
            ? `${vehicle.safetySA.stars}-Star (${vehicle.safetySA.airbags} Airbags)`
            : '6-Axis IMU ABS',
        ],
      ];

      specs.forEach(([label, val], i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = 48 + col * 255;
        const y = 285 + row * 95;
        ctx.fillStyle = '#94A3B8';
        ctx.font = '600 13px sans-serif';
        ctx.fillText(label, x, y);
        ctx.fillStyle = '#F8FAFC';
        ctx.font = '700 19px monospace';
        ctx.fillText(val.slice(0, 24), x, y + 28);
      });

      ctx.fillStyle = '#64748B';
      ctx.font = '500 14px sans-serif';
      ctx.fillText(
        `${formatPowertrainLabel(vehicle)}  ·  ${vehicle.warranty}  ·  ${vehicle.trims.length} SA Trim Levels`,
        48,
        582
      );

      setImageReady(true);
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => drawCard(img);
    img.onerror = () => drawCard(null);
    img.src = vehicle.imageUrl;
  }, [vehicle]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(sharePayload.url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleCopyFullMessage = async () => {
    try {
      await navigator.clipboard.writeText(`${sharePayload.text} ${sharePayload.url}`);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2000);
    } catch {
      setCopiedMsg(false);
    }
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `autospec-${vehicle.id}-spec-card.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleWebShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: sharePayload.title,
          text: sharePayload.text,
          url: sharePayload.url,
        });
        setShareFeedback('Shared via device messaging sheet.');
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          setShareFeedback(null);
        } else {
          await handleCopyFullMessage();
          setShareFeedback('Share sheet unavailable - message & link copied to clipboard.');
        }
      }
    } else {
      await handleCopyFullMessage();
      setShareFeedback(
        'Browser Web Share sheet unavailable here - pre-filled message copied, or click Send via WhatsApp.'
      );
    }
  };

  return (
    <section
      data-testid="share-spec-panel"
      aria-label="Share vehicle specifications"
      className="no-print border border-slate-300 dark:border-slate-700 rounded-lg p-4 sm:p-5 bg-slate-50 dark:bg-[#0E121A] space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Share Specs via Web Share, WhatsApp & Social Card
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Customise a pre-filled message with direct spec link for WhatsApp, Telegram, or native device share, or download the 1200×630 card.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close share panel"
          className="p-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Custom Note + Pre-filled Message Preview */}
      <div className="space-y-2.5 bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3.5">
        <div>
          <label
            htmlFor="share-custom-note"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
          >
            Optional Custom Note for Your Recipient / Friend
          </label>
          <input
            id="share-custom-note"
            type="text"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="e.g. Check out this demo special in Sandton - fits your monthly budget!"
            className="w-full px-3 py-1.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
          />
        </div>

        <div className="text-xs">
          <div className="font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Pre-filled Message Preview
          </div>
          <div
            data-testid="share-prefilled-preview"
            className="p-2.5 rounded bg-slate-50 dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-700 dark:text-slate-300 whitespace-pre-wrap"
          >
            {sharePayload.text} {sharePayload.url}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            data-testid="share-panel-webshare-btn"
            onClick={handleWebShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:opacity-95 cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Web Share Sheet</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="share-panel-whatsapp-link"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-emerald-700 text-white hover:bg-emerald-800 whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Send via WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCopyFullMessage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            {copiedMsg ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedMsg ? 'Copied Message' : 'Copy Full Message'}</span>
          </button>
        </div>

        {shareFeedback && (
          <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
            {shareFeedback}
          </p>
        )}
      </div>

      {/* Direct Shareable URL Input & Copy Action */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          readOnly
          value={sharePayload.url}
          aria-label="Shareable specification URL"
          className="flex-1 min-w-[220px] px-3 py-1.5 text-xs font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-800 dark:text-slate-200"
        />
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 cursor-pointer whitespace-nowrap"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedLink ? 'Copied Link' : 'Copy Link'}</span>
        </button>
      </div>

      {/* Rendered Spec Card Canvas Preview */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-8 rounded-md overflow-hidden border border-slate-300 dark:border-slate-700 bg-[#0B0E14]">
          <canvas
            ref={canvasRef}
            data-testid="share-spec-canvas"
            className="w-full h-auto block"
          />
        </div>
        <div className="md:col-span-4 space-y-2">
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Social Card Image (1200 × 630 PNG)
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Includes ZAR pricing, kW/Nm output, 0-100 & quarter-mile figures, brake hardware, and SA safety rating.
          </p>
          <button
            type="button"
            disabled={!imageReady}
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Spec Card (PNG)</span>
          </button>
        </div>
      </div>
    </section>
  );
}
