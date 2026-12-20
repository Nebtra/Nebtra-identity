import React, { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { PixelStageCanvas } from './PixelStageCanvas';
import {
  GRID_COLS,
  GRID_ROWS,
  PIXEL_SCENES,
  getScenePixels,
  type SceneId,
} from './pixelScenes';
import './pixel-physics.css';

interface PixelPhysicsShowcaseProps {
  siteTheme: 'light' | 'dark';
  onPushLog: (tag: string, message: string) => void;
  onShowToast: (msg: string) => void;
}

export const PixelPhysicsShowcase: React.FC<PixelPhysicsShowcaseProps> = ({
  siteTheme,
  onPushLog,
  onShowToast,
}) => {
  const [sceneId, setSceneId] = useState<SceneId>('mark');
  const [previewOverride, setPreviewOverride] = useState<'sync' | 'light' | 'dark'>('sync');
  const [reassembleKey, setReassembleKey] = useState(0);
  const [copied, setCopied] = useState(false);

  const effectiveTheme: 'light' | 'dark' =
    previewOverride === 'sync' ? siteTheme : previewOverride;
  const activeScene = PIXEL_SCENES.find((s) => s.id === sceneId) ?? PIXEL_SCENES[0];
  const pixelCount = getScenePixels(sceneId).length;

  const usageSnippet = `<PixelStageCanvas\n  sceneId="${sceneId}"\n  theme="${effectiveTheme}"\n  reassembleKey={reassembleKey}\n/>`;

  const handleSelectScene = (id: SceneId) => {
    setSceneId(id);
    const meta = PIXEL_SCENES.find((s) => s.id === id);
    onPushLog('PIXEL', `Switched Pixel Physics scene → ${meta?.index} ${meta?.label}`);
  };

  const handleReassemble = () => {
    setReassembleKey((k) => k + 1);
    onPushLog('PIXEL', `Replayed scatter assembly on scene ${activeScene.index}`);
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(usageSnippet);
    } catch {
      // silent fallback in restricted contexts
    }
    setCopied(true);
    onShowToast('Copied PixelStageCanvas snippet');
    onPushLog('COPY', `Copied PixelStageCanvas snippet (${sceneId})`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="px-showcase">
      <div className="px-stage-pane">
        <div className="px-toolbar">
          <div className="px-tab-row" role="tablist" aria-label="Pixel physics scenes">
            {PIXEL_SCENES.map((scene) => (
              <button
                key={scene.id}
                type="button"
                role="tab"
                aria-selected={scene.id === sceneId}
                className={`px-tab ${scene.id === sceneId ? 'active' : ''}`}
                onClick={() => handleSelectScene(scene.id)}
              >
                {scene.index} {scene.label}
              </button>
            ))}
          </div>

          <div className="px-tab-row" role="group" aria-label="Canvas surface theme">
            {(['sync', 'light', 'dark'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`px-tab ${previewOverride === mode ? 'active' : ''}`}
                onClick={() => setPreviewOverride(mode)}
              >
                {mode === 'sync' ? 'Sync' : mode}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`px-canvas-surface ${effectiveTheme === 'dark' ? 'is-dark' : 'is-light'}`}
        >
          <PixelStageCanvas
            sceneId={sceneId}
            theme={effectiveTheme}
            reassembleKey={reassembleKey}
            className="px-canvas-fill"
          />
          <span className="px-canvas-hint">
            Hover or drag across grid — spring repulsion physics
          </span>
        </div>
      </div>

      <aside className="px-meta-pane">
        <div className="px-meta-head">
          <span className="px-scene-kicker">
            SCENE {activeScene.index} · {activeScene.label}
          </span>
          <h3 className="px-scene-heading">
            {activeScene.titleLines[0]} {activeScene.titleLines[1]}
          </h3>
          <p className="px-scene-desc">{activeScene.description}</p>
        </div>

        <div className="px-spec-grid">
          <div className="px-spec-cell">
            <span className="px-spec-label">Grid Matrix</span>
            <span className="px-spec-val">
              {GRID_COLS} × {GRID_ROWS}
            </span>
          </div>
          <div className="px-spec-cell">
            <span className="px-spec-label">Active Pixels</span>
            <span className="px-spec-val">{pixelCount} cells</span>
          </div>
          <div className="px-spec-cell">
            <span className="px-spec-label">Spring / Damp</span>
            <span className="px-spec-val">k=135 · e⁻¹⁴·⁵ᵗ</span>
          </div>
          <div className="px-spec-cell">
            <span className="px-spec-label">A11y Mode</span>
            <span className="px-spec-val">Reduced Motion</span>
          </div>
        </div>

        <div>
          <span className="px-spec-label" style={{ display: 'block', marginBottom: 8 }}>
            Drop-in React Component
          </span>
          <pre className="px-code-box">{usageSnippet}</pre>
        </div>

        <div className="px-actions">
          <button type="button" className="btn btn-primary" onClick={handleReassemble}>
            <RotateCcw size={13} />
            Reassemble
          </button>
          <button type="button" className="btn" onClick={handleCopySnippet}>
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Copy Snippet'}
          </button>
        </div>
      </aside>
    </div>
  );
};
