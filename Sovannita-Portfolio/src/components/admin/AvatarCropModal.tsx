"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Move, Upload, X, ZoomIn } from "lucide-react";

interface AvatarCropModalProps {
  file: File;
  onCancel: () => void;
  onUploaded: (url: string) => void;
}

const PREVIEW_SIZE = 280;
const EXPORT_SIZE = 800;

export function AvatarCropModal({
  file,
  onCancel,
  onUploaded,
}: AvatarCropModalProps) {
  const imageUrl = useMemo(() => URL.createObjectURL(file), [file]);
  const [naturalSize, setNaturalSize] = useState({ width: 1, height: 1 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dragStartRef = useRef({ x: 0, y: 0, origX: 0, origY: 0 });
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    return () => URL.revokeObjectURL(imageUrl);
  }, [imageUrl]);

  const baseScale = Math.max(
    PREVIEW_SIZE / naturalSize.width,
    PREVIEW_SIZE / naturalSize.height
  );
  const effectiveScale = baseScale * zoom;
  const renderedWidth = naturalSize.width * effectiveScale;
  const renderedHeight = naturalSize.height * effectiveScale;

  const clampOffset = (x: number, y: number, scale: number) => {
    const w = naturalSize.width * scale;
    const h = naturalSize.height * scale;
    const maxX = Math.max(0, (w - PREVIEW_SIZE) / 2);
    const maxY = Math.max(0, (h - PREVIEW_SIZE) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(
      clampOffset(
        dragStartRef.current.origX + dx,
        dragStartRef.current.origY + dy,
        effectiveScale
      )
    );
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleZoomChange = (newZoom: number) => {
    setZoom(newZoom);
    const nextScale = baseScale * newZoom;
    setOffset((prev) => clampOffset(prev.x, prev.y, nextScale));
  };

  const handleApplyAndUpload = async () => {
    if (!imgRef.current) return;
    setUploading(true);
    setError(null);

    try {
      const canvas = document.createElement("canvas");
      canvas.width = EXPORT_SIZE;
      canvas.height = EXPORT_SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setError("Unable to initialize image cropper.");
        return;
      }

      const ratio = EXPORT_SIZE / PREVIEW_SIZE;
      const drawW = renderedWidth * ratio;
      const drawH = renderedHeight * ratio;
      const drawX = (EXPORT_SIZE - drawW) / 2 + offset.x * ratio;
      const drawY = (EXPORT_SIZE - drawH) / 2 + offset.y * ratio;

      ctx.drawImage(imgRef.current, drawX, drawY, drawW, drawH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.92)
      );
      if (!blob) {
        setError("Failed to export cropped image.");
        return;
      }

      const croppedFile = new File([blob], "avatar-cropped.jpg", {
        type: "image/jpeg",
      });
      const formData = new FormData();
      formData.append("file", croppedFile);
      formData.append("folder", "avatars");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setError(json.error ?? "Upload failed.");
        return;
      }

      onUploaded(json.url);
    } catch {
      setError("Network error while uploading cropped image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Adjust Profile Photo"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-[16px] font-semibold text-slate-900">
            Adjust Profile Photo
          </h3>
          <button
            type="button"
            onClick={onCancel}
            disabled={uploading}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-1 flex items-center gap-1.5 text-[12px] text-slate-500">
          <Move className="h-3.5 w-3.5" />
          <span>Drag image to move position, or zoom below</span>
        </p>

        {/* Square Crop Viewport */}
        <div className="mt-4 flex justify-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative overflow-hidden rounded-2xl border-2 border-indigo-400 bg-slate-100 select-none touch-none cursor-grab active:cursor-grabbing"
            style={{ width: PREVIEW_SIZE, height: PREVIEW_SIZE }}
          >
            {imageUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                ref={imgRef}
                src={imageUrl}
                alt="Crop preview"
                draggable={false}
                onLoad={(e) => {
                  const img = e.currentTarget;
                  setNaturalSize({
                    width: img.naturalWidth || 1,
                    height: img.naturalHeight || 1,
                  });
                }}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: renderedWidth,
                  height: renderedHeight,
                  maxWidth: "none",
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                }}
              />
            )}
          </div>
        </div>

        {/* Zoom Slider */}
        <div className="mt-4 flex items-center gap-3">
          <ZoomIn className="h-4 w-4 shrink-0 text-slate-500" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => handleZoomChange(Number(e.target.value))}
            aria-label="Zoom"
            className="w-full accent-[#4338CA]"
          />
          <span className="w-10 text-right text-[12px] font-medium text-slate-600">
            {zoom.toFixed(1)}x
          </span>
        </div>

        {error && (
          <p className="mt-3 text-[12px] text-rose-600">{error}</p>
        )}

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={uploading}
            className="rounded-lg border border-slate-200 px-4 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApplyAndUpload}
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#4338CA] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#3730A3] disabled:opacity-60 cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            <span>{uploading ? "Uploading..." : "Apply & Upload"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
