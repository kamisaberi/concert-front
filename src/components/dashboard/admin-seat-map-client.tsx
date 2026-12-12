'use client';

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Armchair,
  ArrowLeft,
  ArrowRight,
  Eraser,
  Grid3X3,
  Layers3,
  Minus,
  MousePointer2,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  SquareDashed,
  Undo2,
  ZoomIn,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

const DESIGN_WIDTH = 1000;
const DESIGN_HEIGHT = 540;
const ROW_LABELS = 'ABCDEFGHJKLMNP'.split('');
const TIER_COLORS: Record<TierKey, string> = {
  regular: '#2dd4bf',
  vip: '#f59e0b',
  cip: '#a855f7',
  wheelchair: '#38bdf8',
};

type TierKey = 'regular' | 'vip' | 'cip' | 'wheelchair';
type Tool = 'select' | 'row' | 'stage' | 'zone' | 'delete';
type Assignment = Record<string, TierKey>;

interface Zone {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface BuilderLayout {
  rows: number;
  seatsPerRow: number;
  curvature: number;
  stageWidth: number;
  assignments: Assignment;
  blocked: string[];
  zones: Zone[];
}

function seatId(rowIndex: number, number: number) {
  return `${ROW_LABELS[rowIndex] ?? `R${rowIndex + 1}`}-${number}`;
}

function defaultTier(rowIndex: number, rows: number): TierKey {
  if (rowIndex < 2) return 'cip';
  if (rowIndex < Math.max(4, Math.floor(rows * 0.45))) return 'vip';
  return 'regular';
}

function buildAssignments(rows: number, seats: number, existing?: Assignment): Assignment {
  const assignments: Assignment = {};
  for (let rowIndex = 0; rowIndex < rows; rowIndex += 1) {
    for (let number = 1; number <= seats; number += 1) {
      const id = seatId(rowIndex, number);
      assignments[id] = existing?.[id] ?? defaultTier(rowIndex, rows);
    }
  }
  return assignments;
}

const initialLayout: BuilderLayout = {
  rows: 9,
  seatsPerRow: 16,
  curvature: 0.28,
  stageWidth: 52,
  assignments: buildAssignments(9, 16),
  blocked: ['A-16', 'I-1'],
  zones: [{id: 'zone-1', name: 'Standing floor', x: 330, y: 420, w: 340, h: 68}],
};

export function AdminSeatMapClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Admin');
  const isFa = locale === 'fa';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const hitboxesRef = useRef<{id: string; x: number; y: number; w: number; h: number}[]>([]);
  const zoneBoxesRef = useRef<{id: string; x: number; y: number; w: number; h: number}[]>([]);

  const [layout, setLayout] = useState<BuilderLayout>(initialLayout);
  const [undoStack, setUndoStack] = useState<BuilderLayout[]>([]);
  const [redoStack, setRedoStack] = useState<BuilderLayout[]>([]);
  const [tool, setTool] = useState<Tool>('select');
  const [tier, setTier] = useState<TierKey>('vip');
  const [selected, setSelected] = useState<string[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [sizeTick, setSizeTick] = useState(0);

  const seats = useMemo(() => layout.rows * layout.seatsPerRow, [layout.rows, layout.seatsPerRow]);
  const tierCounts = useMemo(() => {
    const counts: Record<TierKey, number> = {regular: 0, vip: 0, cip: 0, wheelchair: 0};
    Object.entries(layout.assignments).forEach(([id, value]) => {
      if (layout.blocked.includes(id)) return;
      counts[value] += 1;
    });
    return counts;
  }, [layout.assignments, layout.blocked]);

  function commit(next: BuilderLayout) {
    setUndoStack((current) => [...current.slice(-29), layout]);
    setRedoStack([]);
    setLayout(next);
  }

  function patch(partial: Partial<BuilderLayout>) {
    commit({...layout, ...partial});
  }

  function resize(nextRows: number, nextSeats: number) {
    const rows = Math.min(14, Math.max(4, nextRows));
    const seatsPerRow = Math.min(24, Math.max(8, nextSeats));
    const assignments = buildAssignments(rows, seatsPerRow, layout.assignments);
    const valid = new Set(Object.keys(assignments));
    setSelected((current) => current.filter((id) => valid.has(id)));
    commit({
      ...layout,
      rows,
      seatsPerRow,
      assignments,
      blocked: layout.blocked.filter((id) => valid.has(id)),
    });
  }

  function undo() {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((current) => current.slice(0, -1));
    setRedoStack((current) => [...current, layout]);
    setLayout(previous);
  }

  function redo() {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((current) => current.slice(0, -1));
    setUndoStack((current) => [...current, layout]);
    setLayout(next);
  }

  function assignTierToSelection(nextTier: TierKey) {
    if (selected.length === 0) {
      toast.info(isFa ? 'ابتدا چند صندلی انتخاب کنید.' : 'Select seats first.');
      return;
    }
    const assignments = {...layout.assignments};
    selected.forEach((id) => {
      assignments[id] = nextTier;
    });
    commit({...layout, assignments});
  }

  function handleSeatClick(id: string, rowIndex: number) {
    if (tool === 'delete') {
      const blocked = layout.blocked.includes(id)
        ? layout.blocked.filter((item) => item !== id)
        : [...layout.blocked, id];
      commit({...layout, blocked});
      return;
    }
    if (tool === 'row') {
      const rowSeats = Array.from({length: layout.seatsPerRow}, (_, index) => seatId(rowIndex, index + 1));
      const allSelected = rowSeats.every((seat) => selected.includes(seat));
      setSelected((current) =>
        allSelected
          ? current.filter((seat) => !rowSeats.includes(seat))
          : [...new Set([...current, ...rowSeats])],
      );
      return;
    }
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  function toggleZone() {
    const id = `zone-${layout.zones.length + 1}`;
    const zone: Zone = {
      id,
      name: isFa ? 'منطقه ایستاده' : 'Standing zone',
      x: 300,
      y: 420,
      w: 400,
      h: 64,
    };
    commit({...layout, zones: [...layout.zones, zone]});
    toast.success(isFa ? 'منطقه ایستاده اضافه شد.' : 'Standing zone added.');
  }

  function saveTemplate() {
    window.localStorage.setItem('melotik-seat-template', JSON.stringify(layout));
    toast.success(t('savedTemplate'), {description: t('savedTemplateText')});
  }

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

    // Floor glow.
    const glow = context.createRadialGradient(500, 60, 20, 500, 300, 570);
    glow.addColorStop(0, 'rgba(225,29,72,.13)');
    glow.addColorStop(0.55, 'rgba(225,29,72,.03)');
    glow.addColorStop(1, 'rgba(225,29,72,0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

    // Standing zones.
    zoneBoxesRef.current = [];
    layout.zones.forEach((zone) => {
      zoneBoxesRef.current.push({id: zone.id, x: zone.x, y: zone.y, w: zone.w, h: zone.h});
      context.beginPath();
      context.roundRect(zone.x, zone.y, zone.w, zone.h, 14);
      context.fillStyle = 'rgba(245,158,11,.07)';
      context.fill();
      context.strokeStyle = 'rgba(245,158,11,.4)';
      context.setLineDash([5, 5]);
      context.lineWidth = 1;
      context.stroke();
      context.setLineDash([]);
      context.fillStyle = 'rgba(245,158,11,.85)';
      context.font = '600 10px "Plus Jakarta Sans", sans-serif';
      context.textAlign = 'center';
      context.fillText(zone.name.toUpperCase(), zone.x + zone.w / 2, zone.y + zone.h / 2 + 3);
    });

    // Stage.
    const stageWidth = (760 * layout.stageWidth) / 100;
    const stageX = (DESIGN_WIDTH - stageWidth) / 2;
    const stageGradient = context.createLinearGradient(stageX, 30, stageX + stageWidth, 58);
    stageGradient.addColorStop(0, 'rgba(255,255,255,.04)');
    stageGradient.addColorStop(0.5, 'rgba(255,255,255,.16)');
    stageGradient.addColorStop(1, 'rgba(255,255,255,.04)');
    context.beginPath();
    context.roundRect(stageX, 30, stageWidth, 28, 14);
    context.fillStyle = stageGradient;
    context.fill();
    context.strokeStyle = 'rgba(255,255,255,.2)';
    context.lineWidth = 1;
    context.stroke();
    context.fillStyle = 'rgba(255,255,255,.6)';
    context.font = '600 10px "Plus Jakarta Sans", sans-serif';
    context.textAlign = 'center';
    context.letterSpacing = '3px';
    context.fillText('STAGE', 500, 49);

    // Rows of seats.
    const rowStart = 100;
    const rowGap = Math.min(38, 330 / Math.max(layout.rows, 1));
    const maxWidth = 760;
    hitboxesRef.current = [];

    for (let rowIndex = 0; rowIndex < layout.rows; rowIndex += 1) {
      const rowLabel = ROW_LABELS[rowIndex] ?? `R${rowIndex + 1}`;
      const count = layout.seatsPerRow;
      const spacing = Math.min(34, maxWidth / Math.max(count - 1, 1));
      const rowWidth = spacing * (count - 1);
      const startX = (DESIGN_WIDTH - rowWidth) / 2;
      const curve = layout.curvature * 42 * (rowIndex / Math.max(layout.rows - 1, 1));
      const y = rowStart + rowIndex * rowGap + curve;

      context.fillStyle = 'rgba(255,255,255,.28)';
      context.font = '600 9px "JetBrains Mono", monospace';
      context.textAlign = 'center';
      context.letterSpacing = '0px';
      context.fillText(rowLabel, 48, y + 4);
      context.fillText(rowLabel, DESIGN_WIDTH - 48, y + 4);

      for (let seatIndex = 0; seatIndex < count; seatIndex += 1) {
        const id = seatId(rowIndex, seatIndex + 1);
        const isBlocked = layout.blocked.includes(id);
        const isSelected = selected.includes(id);
        const isHovered = hovered === id;
        const tierKey = layout.assignments[id] ?? 'regular';
        const color = TIER_COLORS[tierKey];
        const size = 16;
        const aisle = seatIndex >= Math.ceil(count / 3) ? 8 : 0;
        const aisle2 = seatIndex >= Math.ceil((count * 2) / 3) ? 8 : 0;
        const curveX = Math.sin((seatIndex / Math.max(count - 1, 1)) * Math.PI) * layout.curvature * 10;
        const x = startX + seatIndex * spacing + aisle + aisle2;
        const seatY = y + curveX;

        hitboxesRef.current.push({id, x: x - spacing / 2, y: seatY - rowGap / 2, w: spacing, h: rowGap});

        context.beginPath();
        context.roundRect(x - size / 2, seatY - size / 2, size, size, 5);

        if (isBlocked) {
          context.fillStyle = 'rgba(127,29,29,.24)';
          context.fill();
          context.strokeStyle = 'rgba(248,113,113,.22)';
          context.lineWidth = 0.8;
          context.stroke();
          context.beginPath();
          context.moveTo(x - 2.5, seatY - 2.5);
          context.lineTo(x + 2.5, seatY + 2.5);
          context.strokeStyle = 'rgba(248,113,113,.55)';
          context.stroke();
        } else if (isSelected) {
          context.fillStyle = color;
          context.fill();
          context.strokeStyle = 'rgba(255,255,255,.85)';
          context.lineWidth = 1.4;
          context.stroke();
          context.fillStyle = 'rgba(9,9,11,.75)';
          context.font = '700 8px "JetBrains Mono", monospace';
          context.textAlign = 'center';
          context.fillText('✓', x, seatY + 3);
        } else {
          context.fillStyle = isHovered ? `${color}55` : `${color}22`;
          context.fill();
          context.strokeStyle = isHovered ? color : `${color}99`;
          context.lineWidth = isHovered ? 1.5 : 0.9;
          context.stroke();
        }
      }
    }

    if (hovered) {
      const hit = hitboxesRef.current.find((item) => item.id === hovered);
      const seat = layout.assignments[hovered];
      if (hit && seat) {
        const label = `${hovered} · ${seat.toUpperCase()}`;
        context.font = '500 10px "Vazirmatn", "Inter", sans-serif';
        const textWidth = context.measureText(label).width;
        const boxWidth = textWidth + 20;
        const tx = Math.max(8, Math.min(DESIGN_WIDTH - boxWidth - 8, hit.x + hit.w / 2 - boxWidth / 2));
        const ty = Math.max(70, hit.y - 16);
        context.beginPath();
        context.roundRect(tx, ty, boxWidth, 22, 6);
        context.fillStyle = 'rgba(17,17,21,.95)';
        context.fill();
        context.strokeStyle = 'rgba(255,255,255,.16)';
        context.lineWidth = 1;
        context.stroke();
        context.fillStyle = 'rgba(255,255,255,.9)';
        context.textAlign = 'center';
        context.fillText(label, tx + boxWidth / 2, ty + 15);
      }
    }
  }, [hovered, isFa, layout, selected]);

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
        (hit) => point.x >= hit.x && point.x <= hit.x + hit.w && point.y >= hit.y && point.y <= hit.y + hit.h,
      ) ?? null
    );
  }

  const toolItems = [
    {key: 'select' as const, label: t('selectTool'), icon: MousePointer2},
    {key: 'row' as const, label: t('rowTool'), icon: Grid3X3},
    {key: 'stage' as const, label: t('stageTool'), icon: SquareDashed},
    {key: 'zone' as const, label: t('zoneTool'), icon: Layers3},
    {key: 'delete' as const, label: t('deleteTool'), icon: Eraser},
  ];

  return (
    <>
      <div className="hidden xl:block">
        <div className="mb-3 flex items-center justify-between gap-2">
          <Link href="/venues" className="flex items-center gap-1.5 text-[9px] font-medium text-muted transition hover:text-ink">
            {isFa ? <ArrowRight className="size-3.5" /> : <ArrowLeft className="size-3.5" />}
            {t('backToVenues')}
          </Link>
          <div className="flex items-center gap-2">
            {undoStack.length > 0 && (
              <span className="flex items-center gap-1 text-[8px] text-amber-600">
                <span className="size-1.5 rounded-full bg-amber-500" />
                {t('unsavedChanges')}
              </span>
            )}
            <button type="button" onClick={saveTemplate} className="btn-base btn-primary !h-8 !px-3 !text-[9px]">
              <Save className="size-3.5" />
              {t('saveTemplate')}
            </button>
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_264px]">
          <div className="min-w-0 overflow-hidden rounded-xl border border-line bg-surface">
            <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
              <div className="flex items-center gap-1 rounded-lg border border-line bg-surface-2/50 p-0.5">
                {toolItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setTool(item.key);
                        if (item.key === 'zone') toggleZone();
                      }}
                      className={cn(
                        'flex h-7 items-center gap-1.5 rounded-md px-2 text-[8px] font-medium transition',
                        tool === item.key ? 'bg-surface text-ink shadow-sm ring-1 ring-line' : 'text-muted hover:text-ink',
                      )}
                      aria-pressed={tool === item.key}
                    >
                      <Icon className="size-3" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <div className="ms-auto flex items-center gap-1">
                <button
                  type="button"
                  onClick={undo}
                  disabled={undoStack.length === 0}
                  className="flex size-7 items-center justify-center rounded-md border border-line text-muted transition hover:text-ink disabled:opacity-35"
                  aria-label={t('undo')}
                  title={t('undo')}
                >
                  <Undo2 className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={redo}
                  disabled={redoStack.length === 0}
                  className="flex size-7 items-center justify-center rounded-md border border-line text-muted transition hover:text-ink disabled:opacity-35"
                  aria-label={t('redo')}
                  title={t('redo')}
                >
                  <Redo2 className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface-2/40 px-3 py-2">
              <span className="text-[8px] font-semibold text-muted-2">{t('tierAssign')}:</span>
              {[
                {key: 'regular' as const, label: t('regularTier')},
                {key: 'vip' as const, label: t('vipTier')},
                {key: 'cip' as const, label: t('cipTier')},
                {key: 'wheelchair' as const, label: t('wheelchairTier')},
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setTier(item.key);
                    if (selected.length > 0) assignTierToSelection(item.key);
                  }}
                  className={cn(
                    'flex h-6 items-center gap-1.5 rounded-full border px-2 text-[8px] font-medium transition',
                    tier === item.key ? 'border-current bg-surface' : 'border-line text-muted hover:text-ink',
                  )}
                  style={tier === item.key ? {color: TIER_COLORS[item.key]} : undefined}
                >
                  <span className="size-1.5 rounded-full" style={{background: TIER_COLORS[item.key]}} />
                  {item.label}
                </button>
              ))}
              {selected.length > 0 && (
                <span className="ms-auto flex items-center gap-1.5 text-[8px] text-muted">
                  {t('selectedSeatsCount', {count: new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US').format(selected.length)})}
                  <button type="button" onClick={() => setSelected([])} className="text-rose-500 hover:text-rose-600">
                    {t('clearSelection')}
                  </button>
                </span>
              )}
            </div>

            <div className="bg-[#0c0c0f] p-2">
              <div ref={wrapperRef} className="scrollbar-thin overflow-x-auto">
                <div className="relative mx-auto min-w-[720px]" style={{width: `${Math.max(100, zoom * 100)}%`}}>
                  <canvas
                    ref={canvasRef}
                    className={cn(
                      'block w-full rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-rose-400',
                      tool === 'delete' ? 'cursor-not-allowed' : tool === 'row' ? 'cursor-cell' : 'cursor-pointer',
                    )}
                    style={{aspectRatio: `${DESIGN_WIDTH} / ${DESIGN_HEIGHT}`}}
                    role="application"
                    aria-label={isFa ? 'سازنده نقشه صندلی' : 'Seat map builder'}
                    onPointerMove={(event) => {
                      const hit = seatAt(toDesignPoint(event));
                      if (hit?.id !== hovered) setHovered(hit?.id ?? null);
                    }}
                    onPointerLeave={() => setHovered(null)}
                    onPointerDown={(event) => {
                      const point = toDesignPoint(event);
                      const hit = seatAt(point);
                      if (hit) {
                        const rowIndex = ROW_LABELS.indexOf(hit.id.split('-')[0]);
                        handleSeatClick(hit.id, Math.max(0, rowIndex));
                        return;
                      }
                      if (tool === 'delete' && point) {
                        const zone = zoneBoxesRef.current.find(
                          (item) => point.x >= item.x && point.x <= item.x + item.w && point.y >= item.y && point.y <= item.y + item.h,
                        );
                        if (zone) {
                          commit({...layout, zones: layout.zones.filter((item) => item.id !== zone.id)});
                        }
                      }
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2.5">
              <div className="flex flex-wrap items-center gap-3 text-[8px] text-muted-2">
                {(['regular', 'vip', 'cip', 'wheelchair'] as const).map((key) => (
                  <span key={key} className="flex items-center gap-1">
                    <span className="size-2 rounded-sm" style={{background: TIER_COLORS[key]}} />
                    {key === 'regular' ? t('regularTier') : key === 'vip' ? t('vipTier') : key === 'cip' ? t('cipTier') : t('wheelchairTier')}
                  </span>
                ))}
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-sm border border-rose-400/50" />
                  {isFa ? 'مسدود' : 'Blocked'}
                </span>
              </div>
              <span className="font-mono text-[7px] text-muted-2">
                {t('canvasScale')}: {new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US', {style: 'percent'}).format(zoom)}
              </span>
            </div>
          </div>

          <aside className="space-y-3">
            <section className="rounded-xl border border-line bg-surface p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold text-ink">{isFa ? 'پیش‌نمایش' : 'Preview'}</p>
                <span className="rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[7px] font-semibold text-emerald-600">
                  {t('editMode')}
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-surface-2/60 p-2">
                  <p className="text-[7px] text-muted-2">{t('rowsLabel')}</p>
                  <p className="mt-0.5 font-mono text-[12px] font-bold text-ink">{new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US').format(layout.rows)}</p>
                </div>
                <div className="rounded-lg bg-surface-2/60 p-2">
                  <p className="text-[7px] text-muted-2">{t('seatsPerRow')}</p>
                  <p className="mt-0.5 font-mono text-[12px] font-bold text-ink">{new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US').format(layout.seatsPerRow)}</p>
                </div>
                <div className="col-span-2 rounded-lg bg-surface-2/60 p-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[7px] text-muted-2">{isFa ? 'ظرفیت قابل فروش' : 'Sellable capacity'}</p>
                    <p className="font-mono text-[9px] font-semibold text-ink">{new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US').format(seats - layout.blocked.length)}</p>
                  </div>
                  <div className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-surface-3">
                    {(['regular', 'vip', 'cip', 'wheelchair'] as const).map((key) => (
                      <span
                        key={key}
                        style={{
                          width: `${(tierCounts[key] / Math.max(seats - layout.blocked.length, 1)) * 100}%`,
                          background: TIER_COLORS[key],
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-line bg-surface p-3.5">
              <p className="text-[10px] font-semibold text-ink">{t('toolbar')}</p>
              <div className="mt-2.5 space-y-3">
                <div>
                  <div className="flex items-center justify-between text-[8px]">
                    <span className="text-muted">{t('rowsLabel')}</span>
                    <span className="font-mono text-ink">{new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US').format(layout.rows)}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <button type="button" onClick={() => resize(layout.rows - 1, layout.seatsPerRow)} disabled={layout.rows <= 4} className="flex size-6 items-center justify-center rounded-md border border-line text-muted disabled:opacity-35" aria-label={t('removeRow')}>
                      <Minus className="size-3" />
                    </button>
                    <input
                      type="range"
                      min={4}
                      max={14}
                      value={layout.rows}
                      onChange={(event) => resize(Number(event.target.value), layout.seatsPerRow)}
                      className="flex-1 accent-rose-500"
                      aria-label={t('rowsLabel')}
                    />
                    <button type="button" onClick={() => resize(layout.rows + 1, layout.seatsPerRow)} disabled={layout.rows >= 14} className="flex size-6 items-center justify-center rounded-md border border-line text-muted disabled:opacity-35" aria-label={t('addRow')}>
                      <Plus className="size-3" />
                    </button>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-[8px]">
                    <span className="text-muted">{t('seatsPerRow')}</span>
                    <span className="font-mono text-ink">{new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US').format(layout.seatsPerRow)}</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={24}
                    value={layout.seatsPerRow}
                    onChange={(event) => resize(layout.rows, Number(event.target.value))}
                    className="mt-1 w-full accent-rose-500"
                    aria-label={t('seatsPerRow')}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between text-[8px]">
                    <span className="text-muted">{t('curvature')}</span>
                    <span className="font-mono text-ink">{new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US', {style: 'percent'}).format(layout.curvature)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={layout.curvature}
                    onChange={(event) => patch({curvature: Number(event.target.value)})}
                    className="mt-1 w-full accent-rose-500"
                    aria-label={t('curvature')}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between text-[8px]">
                    <span className="text-muted">{t('stageWidth')}</span>
                    <span className="font-mono text-ink">{new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US', {style: 'percent'}).format(layout.stageWidth / 100)}</span>
                  </div>
                  <input
                    type="range"
                    min={25}
                    max={80}
                    value={layout.stageWidth}
                    onChange={(event) => patch({stageWidth: Number(event.target.value)})}
                    className="mt-1 w-full accent-rose-500"
                    aria-label={t('stageWidth')}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between text-[8px]">
                    <span className="text-muted">{t('zoom')}</span>
                    <span className="font-mono text-ink">{new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US', {style: 'percent'}).format(zoom)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.7}
                    max={1.4}
                    step={0.05}
                    value={zoom}
                    onChange={(event) => setZoom(Number(event.target.value))}
                    className="mt-1 w-full accent-rose-500"
                    aria-label={t('zoom')}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-line bg-surface p-3.5">
              <p className="text-[10px] font-semibold text-ink">{isFa ? 'منطقه‌های ایستاده' : 'Standing zones'}</p>
              <div className="mt-2 space-y-1.5">
                {layout.zones.map((zone) => (
                  <div key={zone.id} className="flex items-center gap-2 rounded-md border border-line bg-surface-2/40 px-2 py-1.5">
                    <Layers3 className="size-3 text-amber-500" />
                    <input
                      value={zone.name}
                      onChange={(event) =>
                        commit({
                          ...layout,
                          zones: layout.zones.map((item) => (item.id === zone.id ? {...item, name: event.target.value} : item)),
                        })
                      }
                      className="min-w-0 flex-1 bg-transparent text-[8px] text-ink outline-none"
                      aria-label={t('zoneName')}
                    />
                    <button
                      type="button"
                      onClick={() => commit({...layout, zones: layout.zones.filter((item) => item.id !== zone.id)})}
                      className="text-muted-2 hover:text-rose-500"
                      aria-label={isFa ? 'حذف منطقه' : 'Remove zone'}
                    >
                      <Minus className="size-3" />
                    </button>
                  </div>
                ))}
                <button type="button" onClick={toggleZone} className="flex h-7 w-full items-center justify-center gap-1 rounded-md border border-dashed border-line text-[8px] text-muted transition hover:border-amber-500/40 hover:text-amber-600">
                  <Plus className="size-3" />
                  {t('addZone')}
                </button>
              </div>
            </section>

            <div className="flex items-start gap-1.5 rounded-lg border border-sky-500/20 bg-sky-500/[.05] p-2.5 text-[7px] leading-4 text-muted">
              <Armchair className="mt-0.5 size-3.5 shrink-0 text-sky-500" />
              {t('seatBuilderHint')}
            </div>
          </aside>
        </div>
      </div>

      <div className="flex flex-col items-center rounded-xl border border-line bg-surface px-6 py-14 text-center xl:hidden">
        <span className="flex size-12 items-center justify-center rounded-full bg-rose-500/10 text-rose-500">
          <Armchair className="size-6" />
        </span>
        <h2 className="mt-3 text-[13px] font-semibold text-ink">{t('seatBuilderDesktopOnly')}</h2>
        <p className="mt-1 max-w-sm text-[9px] leading-5 text-muted">{t('seatBuilderDesktopText')}</p>
        <div className="mt-3 flex items-center gap-1.5 rounded-md border border-line bg-surface-2/50 px-2.5 py-1 text-[8px] text-muted-2">
          <ZoomIn className="size-3" />
          {isFa ? 'حداقل عرض ۱۲۸۰ پیکسل' : 'Minimum width 1280px'}
        </div>
      </div>
    </>
  );
}
