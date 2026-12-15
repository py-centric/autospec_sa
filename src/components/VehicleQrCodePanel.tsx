import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode, Smartphone, X } from 'lucide-react';
import { VehicleListing, VehicleTrim, ViewPersona } from '../types/vehicle';
import { formatZar, getEffectivePrice } from '../utils/calculations';
import { buildVehicleShareQrUrl } from '../utils/dealerBiddingEngine';
import { triggerFileDownload } from '../utils/exports';

interface VehicleQrCodePanelProps {
  vehicle: VehicleListing;
  activeTrim?: VehicleTrim;
  persona: ViewPersona;
  activeTab: string;
  onClose: () => void;
}

export function VehicleQrCodePanel({
  vehicle,
  activeTrim,
  persona,
  activeTab,
  onClose,
}: VehicleQrCodePanelProps) {
  const [includeContext, setIncludeContext] = useState<boolean>(true);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrSvgMarkup, setQrSvgMarkup] = useState<string>('');
  const [qrError, setQrError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://autospec.co.za';

  const shareUrl = useMemo(
    () =>
      buildVehicleShareQrUrl({
        origin,
        vehicleId: vehicle.id,
        persona,
        trimId: activeTrim?.id,
        tab: activeTab,
        includeContext,
      }),
    [origin, vehicle.id, persona, activeTrim?.id, activeTab, includeContext]
  );

  useEffect(() => {
    let cancelled = false;
    setQrError(null);

    Promise.all([
      QRCode.toDataURL(shareUrl, {
        width: 280,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#0F172A',
          light: '#FFFFFF',
        },
      }),
      QRCode.toString(shareUrl, {
        type: 'svg',
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#0F172A',
          light: '#FFFFFF',
        },
      }),
    ])
      .then(([dataUrl, svg]) => {
        if (cancelled) return;
        setQrDataUrl(dataUrl);
        setQrSvgMarkup(svg);
      })
      .catch(() => {
        if (cancelled) return;
        setQrError('Unable to encode QR code for this specification link.');
      });

    return () => {
      cancelled = true;
    };
  }, [shareUrl]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `autospec-${vehicle.id}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadSvg = () => {
    if (!qrSvgMarkup) return;
    triggerFileDownload(
      qrSvgMarkup,
      `autospec-${vehicle.id}-qr.svg`,
      'image/svg+xml;charset=utf-8'
    );
  };

  const displayPrice = activeTrim?.priceZar ?? getEffectivePrice(vehicle);

  return (
    <section
      data-testid="vehicle-qr-code-panel"
      aria-label="Dynamic QR code for mobile vehicle specification sharing"
      className="no-print border border-slate-300 dark:border-slate-700 rounded-lg p-4 sm:p-5 bg-slate-50 dark:bg-[#0E121A] space-y-4"
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Mobile Instant Handoff</span>
            <span aria-hidden="true">·</span>
            <span>ISO/IEC 18004 Scannable QR</span>
          </div>
          <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <QrCode className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>Dynamic Spec Sheet QR Code</span>
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Scan with any smartphone camera to open the {vehicle.year} {vehicle.brand} {vehicle.model} specification sheet directly on mobile.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close QR code panel"
          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-md border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Scannable QR Preview with compact high-contrast white quiet zone */}
        <div className="md:col-span-4 flex flex-col items-center justify-center">
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col items-center gap-2">
            {qrError ? (
              <div className="w-[180px] h-[180px] flex items-center justify-center text-center text-xs text-[#C93B2B] dark:text-[#EF5340] px-3">
                {qrError}
              </div>
            ) : qrDataUrl ? (
              <div className="p-2 rounded bg-white">
                <img
                  loading="lazy"
                  decoding="async"
                  src={qrDataUrl}
                  alt={`QR code linking to ${vehicle.year} ${vehicle.brand} ${vehicle.model} specifications`}
                  data-testid="vehicle-qr-code-image"
                  width={184}
                  height={184}
                  className="w-[184px] h-[184px] block"
                />
              </div>
            ) : (
              <div className="w-[184px] h-[184px] flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                Generating QR…
              </div>
            )}
            <div className="text-[11px] font-mono text-slate-700 dark:text-slate-300 text-center leading-tight">
              <div className="font-bold text-slate-900 dark:text-white">
                {vehicle.brand} {vehicle.model}
              </div>
              <div className="tabular-nums text-slate-500">
                {activeTrim?.name ?? `${vehicle.year} SA Spec`} · {formatZar(displayPrice)}
              </div>
            </div>
          </div>
        </div>

        {/* Link Options & Actions */}
        <div className="md:col-span-8 space-y-3.5 text-xs">
          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] p-3.5 space-y-3">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                data-testid="qr-include-context-checkbox"
                checked={includeContext}
                onChange={(e) => setIncludeContext(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#C93B2B] focus:ring-[#C93B2B]"
              />
              <span className="space-y-0.5">
                <span className="block font-semibold text-slate-900 dark:text-white">
                  Include active trim ({activeTrim?.name ?? 'Base'}) &amp; view mode ({persona})
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  Dynamically regenerates the QR code so the mobile recipient lands on your exact selected configuration.
                </span>
              </span>
            </label>

            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Encoded Specification URL
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  readOnly
                  data-testid="vehicle-qr-url-input"
                  aria-label="Encoded vehicle specification URL"
                  value={shareUrl}
                  className="flex-1 min-w-[200px] min-h-[38px] px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-800 dark:text-slate-200 font-mono text-[11px]"
                />
                <button
                  type="button"
                  data-testid="vehicle-qr-copy-btn"
                  onClick={handleCopyUrl}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy URL'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="vehicle-qr-download-png"
              disabled={!qrDataUrl}
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white font-semibold hover:opacity-95 disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download QR (PNG)</span>
            </button>

            <button
              type="button"
              data-testid="vehicle-qr-download-svg"
              disabled={!qrSvgMarkup}
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Vector SVG (Print)</span>
            </button>

            <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 ml-auto">
              <Smartphone className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span>Ideal for showroom window cards &amp; WhatsApp desktop-to-phone handoff</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
