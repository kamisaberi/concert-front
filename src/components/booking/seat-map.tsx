'use client';

import {Minus, Plus, RotateCcw, ZoomIn} from 'lucide-react';
import {useCallback, useEffect, useRef, useState} from 'react';
import {useLocale} from 'next-intl';
import {cn} from '@/lib/cn';
import {formatToman} from '@/lib/format';
import {TIER_HEX, tierHex, type LayoutSeat, type SeatLayout} from '@/lib/seat-layout';
import type {AppLocale} from '@/i18n/routing';

const DESIGN_WIDTH = 1000;
const DESIGN_HEIGHT = 560;

export function SeatMap({
  layout,
  selected,
  onToggle,
  maxSeats = 8,
}: {
  layout: SeatLayout;
  selected: string[];
  onToggle: (seat: LayoutSeat) => void;
  maxSeats?: number;
}) {
  const locale = useLocale() as AppLocale;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const hitboxesRef = useRef<
    {seat: LayoutSeat; x: number; y: number; w: number; h: number}[]
  >([]);
  const [hovered, setHovered] = useState<LayoutSeat | null>(null);
  const [zoom, setZoom] = useState(1);
  const [sizeTick, setSizeTick] = useState(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const scaleX = (rect.width / DESIGN_WIDTH) * dpr;
    const scaleY = (rect.height / DESIGN_HEIGHT) * dpr;
    context.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    context.clearRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

    // Ambient floor glow.
    const glow = context.createRadialGradient(500, 70, 10, 500, 300, 540);
    glow.addColorStop(0, 'rgba(225, 29, 72, 0.10)');
    glow.addColorStop(0.6, 'rgba(225, 29, 72, 0.025)');
    glow.addColorStop(1, 'rgba(225, 29, 72, 0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

    // Stage.
    const stageGradient = context.createLinearGradient(300, 36, 700, 64);
    stageGradient.addColorStop(0, 'rgba(255,255,255,.04)');
    stageGradient.addColorStop(0.5, 'rgba(255,255,255,.13)');
    stageGradient.addColorStop(1, 'rgba(255,255,255,.04)');
    context.beginPath();
    context.roundRect(310, 34, 380, 28, 14);
    context.fillStyle = stageGradient;
    context.fill();
    context.strokeStyle = 'rgba(255,255,255,.18)';
    context.lineWidth = 1;
    context.stroke();
    context.fillStyle = 'rgba(255,255,255,.52)';
    context.font = '600 11px "Plus Jakarta Sans", sans-serif';
    context.textAlign = 'center';
    context.letterSpacing = '3px';
    context.fillText(layout.stageLabel === 'screen' ? 'SCREEN' : 'STAGE', 500, 53);

    context.strokeStyle = 'rgba(255,255,255,.05)';
    context.setLineDash([4, 7]);
    context.beginPath();
    context.arc(500, 70, 240, Math.PI * 0.22, Math.PI * 0.78);
    context.stroke();
    context.beginPath();
    context.arc(500, 70, 340, Math.PI * 0.18, Math.PI * 0.82);
    context.stroke();
    context.setLineDash([]);

    const rowStart = 112;
    const rowGap = 37;
    const availableWidth = 760;
    hitboxesRef.current = [];

    layout.rows.forEach((row, rowIndex) => {
      const y = rowStart + rowIndex * rowGap;
      const count = row.seats.length;
      const spacing = Math.min(38, availableWidth / Math.max(count - 1, 1));
      const aisleExtra =
        rowIndex > 0 && rowIndex < layout.rows.length - 1 ? Math.max(0, 46 - count * 2) : 0;
      const totalWidth = spacing * (count - 1) + aisleExtra * 2;
      const startX = (DESIGN_WIDTH - totalWidth) / 2;

      context.fillStyle = 'rgba(255,255,255,.30)';
      context.font = '600 10px "JetBrains Mono", monospace';
      context.textAlign = 'center';
      context.fillText(row.label, 58, y + 4);
      context.fillText(row.label, DESIGN_WIDTH - 58, y + 4);

      row.seats.forEach((seat, index) => {
        const aisleShift = index >= Math.ceil(count / 3) ? aisleExtra : 0;
        const aisleShift2 = index >= Math.ceil((count * 2) / 3) ? aisleExtra : 0;
        const x = startX + index * spacing + aisleShift + aisleShift2;
        const isSelected = selected.includes(seat.id);
        const isHovered = hovered?.id === seat.id;
        const color = seat.status === 'blocked'
          ? '#7f1d1d'
          : seat.status === 'occupied'
            ? '#303036'
            : TIER_HEX[seat.tierColor];
        const size = 17;

        hitboxesRef.current.push({
          seat,
          x: x - spacing / 2,
          y: y - rowGap / 2,
          w: spacing,
          h: rowGap,
        });

        context.beginPath();
        context.roundRect(x - size / 2, y - size / 2, size, size, 5);

        if (seat.status === 'available') {
          if (isSelected) {
            context.fillStyle = color;
            context.fill();
            context.strokeStyle = 'rgba(255,255,255,.7)';
            context.lineWidth = 1.2;
            context.stroke();
            context.fillStyle = 'rgba(9,9,11,.8)';
            context.font = '700 8px "JetBrains Mono", monospace';
            context.textAlign = 'center';
            context.fillText('✓', x, y + 3);
          } else {
            context.fillStyle = isHovered ? `${color}55` : `${color}20`;
            context.fill();
            context.strokeStyle = isHovered ? color : `${color}99`;
            context.lineWidth = isHovered ? 1.5 : 0.9;
            context.stroke();
            if (isHovered) {
              context.beginPath();
              context.arc(x, y, 2.4, 0, Math.PI * 2);
              context.fillStyle = color;
              context.fill();
            }
          }
        } else if (seat.status === 'occupied') {
          context.fillStyle = '#2d2d33';
          context.fill();
          context.strokeStyle = 'rgba(255,255,255,.04)';
          context.lineWidth = 0.7;
          context.stroke();
        } else {
          context.fillStyle = 'rgba(127,29,29,.25)';
          context.fill();
          context.strokeStyle = 'rgba(248,113,113,.2)';
          context.lineWidth = 0.7;
          context.stroke();
          context.beginPath();
          context.moveTo(x - 2.5, y - 2.5);
          context.lineTo(x + 2.5, y + 2.5);
          context.strokeStyle = 'rgba(248,113,113,.5)';
          context.stroke();
        }

        if (seat.accessible && seat.status === 'available') {
          context.beginPath();
          context.arc(x, y, 10.5, 0, Math.PI * 2);
          context.strokeStyle = 'rgba(56,189,248,.5)';
          context.lineWidth = 1;
          context.stroke();
        }
      });
    });

    // Floating hover tooltip.
    if (hovered) {
      const hit = hitboxesRef.current.find((item) => item.seat.id === hovered.id);
      if (hit && hovered.status === 'available') {
        const label = `${hovered.row}-${hovered.number}  ·  ${formatToman(hovered.price, locale, {compact: true})}`;
        context.font = '500 10px "Vazirmatn", "Inter", sans-serif';
        const textWidth = context.measureText(label).width;
        const boxWidth = textWidth + 22;
        const tx = Math.max(8, Math.min(DESIGN_WIDTH - boxWidth - 8, hit.x + hit.w / 2 - boxWidth / 2));
        const ty = Math.max(72, hit.y - 18);
        context.beginPath();
        context.roundRect(tx, ty, boxWidth, 25, 7);
        context.fillStyle = 'rgba(17,17,21,.94)';
        context.fill();
        context.strokeStyle = 'rgba(255,255,255,.16)';
        context.lineWidth = 1;
        context.stroke();
        context.fillStyle = 'rgba(255,255,255,.9)';
        context.textAlign = 'center';
        context.fillText(label, tx + boxWidth / 2, ty + 16);
      }
    }
  }, [hovered, layout, locale, selected]);

  useEffect(() => {
    draw();
  }, [draw, zoom, sizeTick]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const observer = new ResizeObserver(() => setSizeTick((value) => value + 1));
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  function toDesignPoint(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * DESIGN_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * DESIGN_HEIGHT,
    };
  }

  function seatAt(point: {x: number; y: number} | null) {
    if (!point) return null;
    return (
      hitboxesRef.current.find(
        (hit) =>
          point.x >= hit.x &&
          point.x <= hit.x + hit.w &&
          point.y >= hit.y &&
          point.y <= hit.y + hit.h,
      )?.seat ?? null
    );
  }

  return (
    <div className="mk-media overflow-hidden rounded-2xl border border-line bg-[#0c0c0f]">
      <div className="flex items-center justify-between gap-3 border-b border-white/[.07] px-4 py-3">
        <div>
          <p className="text-[11px] font-semibold text-white">
            {layout.stageLabel === 'screen'
              ? locale === 'fa'
                ? 'سالن سینما'
                : 'Cinema auditorium'
              : locale === 'fa'
                ? 'نمای سالن'
                : 'Auditorium view'}
          </p>
          <p className="mt-0.5 text-[9px] text-zinc-500">
            {locale === 'fa'
              ? 'برای انتخاب روی صندلی بزنید · حداکثر ۸ صندلی'
              : 'Tap a seat to select · up to 8 seats'}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((value) => Math.max(0.9, Number((value - 0.2).toFixed(2))))}
            disabled={zoom <= 0.9}
            aria-label={locale === 'fa' ? 'کوچک‌نمایی' : 'Zoom out'}
            className="flex size-8 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition hover:text-white disabled:opacity-30"
          >
            <Minus className="size-3.5" />
          </button>
          <span className="flex min-w-10 items-center justify-center gap-1 font-mono text-[9px] text-zinc-500">
            <ZoomIn className="size-3" />
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((value) => Math.min(2, Number((value + 0.2).toFixed(2))))}
            disabled={zoom >= 2}
            aria-label={locale === 'fa' ? 'بزرگ‌نمایی' : 'Zoom in'}
            className="flex size-8 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition hover:text-white disabled:opacity-30"
          >
            <Plus className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label={locale === 'fa' ? 'بازنشانی نمایش' : 'Reset view'}
            className="flex size-8 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition hover:text-white"
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      </div>

      <div ref={wrapperRef} className="scrollbar-thin overflow-x-auto px-2 pb-1">
        <div
          className="relative mx-auto min-w-[680px] py-2 sm:min-w-0"
          style={{width: `${Math.max(100, zoom * 100)}%`}}
        >
          <canvas
            ref={canvasRef}
            className="block w-full cursor-crosshair rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            style={{aspectRatio: `${DESIGN_WIDTH} / ${DESIGN_HEIGHT}`}}
            role="img"
            aria-label={
              locale === 'fa'
                ? 'نقشه صندلی‌ها؛ صندلی‌های موجود با رنگ رده بلیت مشخص شده‌اند'
                : 'Seat map; available seats are colored by ticket tier'
            }
            onPointerMove={(event) => {
              const seat = seatAt(toDesignPoint(event));
              if (seat?.id !== hovered?.id) setHovered(seat);
            }}
            onPointerLeave={() => setHovered(null)}
            onPointerDown={(event) => {
              const seat = seatAt(toDesignPoint(event));
              if (!seat || seat.status !== 'available') return;
              if (!selected.includes(seat.id) && selected.length >= maxSeats) return;
              onToggle(seat);
            }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[.07] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          {layout.tiers.map((tier) => (
            <span key={tier.id} className="flex items-center gap-1.5 text-[9px] text-zinc-500">
              <span
                className="size-2 rounded-full"
                style={{backgroundColor: tierHex(tier)}}
              />
              {tier.name[locale]}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3 text-[9px] text-zinc-600">
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-[2px] bg-[#2d2d33]" />
            {locale === 'fa' ? 'فروخته‌شده' : 'Sold'}
          </span>
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-[2px] border border-rose-400/40" />
            {locale === 'fa' ? 'ناموجود' : 'Unavailable'}
          </span>
        </div>
      </div>

      <details className="border-t border-white/[.07] px-4 py-3">
        <summary className="cursor-pointer text-[10px] font-medium text-zinc-500 transition hover:text-zinc-300">
          {locale === 'fa' ? 'انتخاب صندلی با صفحه‌کلید' : 'Choose a seat with keyboard'}
        </summary>
        <div className="scrollbar-none mt-3 grid max-h-40 grid-cols-6 gap-1.5 overflow-y-auto sm:grid-cols-10">
          {layout.rows.flatMap((row) =>
            row.seats
              .filter((seat) => seat.status === 'available')
              .map((seat) => (
                <button
                  key={seat.id}
                  type="button"
                  onClick={() => {
                    if (!selected.includes(seat.id) && selected.length >= maxSeats) return;
                    onToggle(seat);
                  }}
                  className={cn(
                    'rounded-md border px-1 py-1.5 font-mono text-[9px] transition',
                    selected.includes(seat.id)
                      ? 'border-rose-400 bg-rose-500/20 text-white'
                      : 'border-white/10 text-zinc-400 hover:border-white/25 hover:text-white',
                  )}
                  aria-pressed={selected.includes(seat.id)}
                >
                  {seat.row}
                  {seat.number}
                </button>
              )),
          )}
        </div>
      </details>
    </div>
  );
}
