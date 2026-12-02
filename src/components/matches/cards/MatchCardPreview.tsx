"use client";

import React, { useRef, useState, useEffect } from "react";
import { CardConfig, FORMAT_DIMENSIONS } from "./types";
import { TemplateResult } from "./templates/TemplateResult";
import { TemplateScorers } from "./templates/TemplateScorers";
import { TemplateSpotlight } from "./templates/TemplateSpotlight";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";

interface MatchCardPreviewProps {
  match: any;
  config: CardConfig;
  cardRef: React.RefObject<HTMLDivElement>;
}

export function MatchCardPreview({
  match,
  config,
  cardRef,
}: MatchCardPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(450);
  const [containerHeight, setContainerHeight] = useState<number>(650);
  const [zoomLevel, setZoomLevel] = useState<number | null>(null); // null = auto fit

  const dimensions = FORMAT_DIMENSIONS[config.format];

  // Auto-fit calculation
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
        setContainerHeight(containerRef.current.clientHeight);
      }
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const autoScale = Math.min(
    (containerWidth - 32) / dimensions.width,
    (containerHeight - 32) / dimensions.height,
    0.65
  );

  const effectiveScale = zoomLevel !== null ? zoomLevel : Math.max(0.2, autoScale);

  const renderTemplate = () => {
    switch (config.template) {
      case "scorers":
        return <TemplateScorers match={match} config={config} />;
      case "spotlight":
        return <TemplateSpotlight match={match} config={config} />;
      case "result":
      default:
        return <TemplateResult match={match} config={config} />;
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Preview Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#111C35]/60 border-b border-white/10 text-xs font-mono text-slate-400">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#00F59B] animate-pulse" />
          <span>Live Match Card Canvas ({dimensions.width} × {dimensions.height})</span>
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomLevel((prev) => Math.max(0.2, (prev ?? autoScale) - 0.05))}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomLevel(null)}
            className="px-2 py-1 rounded-lg hover:bg-white/10 text-xs text-slate-300 transition-colors font-bold"
            title="Fit to Screen"
          >
            Fit ({Math.round(effectiveScale * 100)}%)
          </button>
          <button
            type="button"
            onClick={() => setZoomLevel((prev) => Math.min(1.0, (prev ?? autoScale) + 0.05))}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div
        ref={containerRef}
        className="flex-1 flex items-center justify-center p-4 bg-[#050813] overflow-auto min-h-[460px] max-h-[75vh]"
      >
        <div
          style={{
            width: `${dimensions.width * effectiveScale}px`,
            height: `${dimensions.height * effectiveScale}px`,
            boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 40px rgba(0, 245, 155, 0.1)",
          }}
          className="relative rounded-2xl overflow-hidden border border-white/10 transition-all duration-150"
        >
          {/* Scaler transformation layer */}
          <div
            style={{
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              transform: `scale(${effectiveScale})`,
              transformOrigin: "top left",
            }}
          >
            {/* The actual export target (unscaled reference) */}
            <div ref={cardRef} className="w-full h-full">
              {renderTemplate()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
