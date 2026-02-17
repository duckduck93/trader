import { useI18n } from '@/shared/i18n';
import type { PlaybackSpeed, PlaybackStatus } from '@/shared/stores/simulationStore';

const SPEEDS: PlaybackSpeed[] = [0.5, 1, 2, 5, 10];

interface PlaybackControlsProps {
  status: PlaybackStatus;
  speed: PlaybackSpeed;
  currentIndex: number;
  totalBars: number;
  onPlay: () => void;
  onPause: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onSeek: (index: number) => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  onReset: () => void;
}

export function PlaybackControls({
  status,
  speed,
  currentIndex,
  totalBars,
  onPlay,
  onPause,
  onStepForward,
  onStepBack,
  onSeek,
  onSpeedChange,
  onReset,
}: PlaybackControlsProps) {
  const { t } = useI18n();
  const isPlaying = status === 'playing';
  const canStep = status === 'ready' || status === 'paused' || status === 'finished';
  const canPlay = status === 'ready' || status === 'paused';
  const progress = totalBars > 0 ? ((currentIndex + 1) / totalBars) * 100 : 0;

  return (
    <div
      className="flex flex-col gap-2 border-b px-3 py-2"
      style={{ borderColor: 'var(--border-color)', background: 'var(--bg-secondary)' }}
    >
      {/* Progress bar */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)', minWidth: '60px' }}>
          {currentIndex + 1} / {totalBars}
        </span>
        <div className="relative flex-1 h-1.5 rounded-full overflow-hidden cursor-pointer"
          style={{ background: 'var(--bg-tertiary)' }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = (e.clientX - rect.left) / rect.width;
            onSeek(Math.round(pct * (totalBars - 1)));
          }}
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full transition-all duration-100"
            style={{ width: `${progress}%`, background: 'var(--accent-color)' }}
          />
        </div>
        <span className="text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)', minWidth: '36px', textAlign: 'right' }}>
          {progress.toFixed(0)}%
        </span>
      </div>

      {/* Controls row */}
      <div className="flex items-center gap-1">
        {/* Reset */}
        <ControlButton
          onClick={onReset}
          disabled={status === 'idle' || status === 'loading'}
          title={t('simulation.reset')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
        </ControlButton>

        {/* Step back */}
        <ControlButton
          onClick={onStepBack}
          disabled={!canStep || currentIndex <= 0}
          title={t('simulation.stepBack')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="19 20 9 12 19 4 19 20" />
            <line x1="5" y1="19" x2="5" y2="5" />
          </svg>
        </ControlButton>

        {/* Play / Pause */}
        <ControlButton
          onClick={isPlaying ? onPause : onPlay}
          disabled={!canPlay && !isPlaying}
          title={isPlaying ? t('simulation.pause') : t('simulation.play')}
          accent
        >
          {isPlaying ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          )}
        </ControlButton>

        {/* Step forward */}
        <ControlButton
          onClick={onStepForward}
          disabled={!canStep || currentIndex >= totalBars - 1}
          title={t('simulation.stepForward')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="5 4 15 12 5 20 5 4" />
            <line x1="19" y1="5" x2="19" y2="19" />
          </svg>
        </ControlButton>

        {/* Divider */}
        <div className="mx-1 h-5 w-px" style={{ background: 'var(--border-color)' }} />

        {/* Speed selector */}
        <div className="flex items-center gap-0.5">
          {SPEEDS.map((s) => (
            <button
              key={s}
              onClick={() => onSpeedChange(s)}
              className="rounded px-1.5 py-0.5 text-[10px] font-medium cursor-pointer transition-colors"
              style={{
                background: speed === s ? 'var(--accent-color)' : 'transparent',
                color: speed === s ? '#fff' : 'var(--text-secondary)',
              }}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ControlButton({
  children,
  onClick,
  disabled,
  title,
  accent,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  title: string;
  accent?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="flex items-center justify-center rounded-md cursor-pointer transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
      style={{
        width: accent ? '36px' : '30px',
        height: accent ? '36px' : '30px',
        background: accent ? 'var(--accent-color)' : 'var(--bg-tertiary)',
        color: accent ? '#fff' : 'var(--text-primary)',
      }}
    >
      {children}
    </button>
  );
}
