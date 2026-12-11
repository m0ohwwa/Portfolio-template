"use client";

import React from "react";
import type { HeroFrameStyle, HeroShadowStyle } from "@/shared/lib/hero-media";

interface FrameStyleControlsProps {
  title: string;
  shape: HeroFrameStyle;
  shadow: HeroShadowStyle;
  shadowColor: string;
  borderColor1?: string;
  borderColor2?: string;
  onChangeShape: (value: HeroFrameStyle) => void;
  onChangeShadow: (value: HeroShadowStyle) => void;
  onChangeShadowColor: (value: string) => void;
  onChangeBorderColor1?: (value: string) => void;
  onChangeBorderColor2?: (value: string) => void;
}

export function FrameStyleControls({
  title,
  shape,
  shadow,
  shadowColor,
  borderColor1 = "#22D3EE",
  borderColor2 = "#A855F7",
  onChangeShape,
  onChangeShadow,
  onChangeShadowColor,
  onChangeBorderColor1,
  onChangeBorderColor2,
}: FrameStyleControlsProps) {
  return (
    <div className="space-y-4 border-t border-slate-200/80 pt-4">
      <p className="text-[13px] font-semibold text-slate-800">{title}</p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="block text-[12.5px] font-medium text-slate-700">
            Frame style
          </label>
          <select
            value={shape}
            onChange={(e) => onChangeShape(e.target.value as HeroFrameStyle)}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px]"
          >
            <option value="none">None</option>
            <option value="solid">Solid border</option>
            <option value="gradient">Gradient border</option>
            <option value="circle">Circle</option>
            <option value="rounded">Rounded</option>
            <option value="square">Square</option>
            <option value="polaroid">Polaroid</option>
          </select>
        </div>

        <div>
          <label className="block text-[12.5px] font-medium text-slate-700">
            Shadow
          </label>
          <select
            value={shadow}
            onChange={(e) => onChangeShadow(e.target.value as HeroShadowStyle)}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px]"
          >
            <option value="none">None</option>
            <option value="soft">Soft</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
            <option value="glow">Glow</option>
          </select>
        </div>

        <div>
          <label className="block text-[12.5px] font-medium text-slate-700">
            Shadow color
          </label>
          <div className="mt-1 flex items-center gap-2">
            <input
              type="color"
              value={shadowColor}
              onChange={(e) => onChangeShadowColor(e.target.value)}
              className="h-10 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
            />
            <input
              type="text"
              value={shadowColor}
              onChange={(e) => onChangeShadowColor(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[13px]"
            />
          </div>
        </div>

        {(shape === "solid" || shape === "gradient") &&
          onChangeBorderColor1 && (
            <div>
              <label className="block text-[12.5px] font-medium text-slate-700">
                {shape === "gradient" ? "Border color 1" : "Border color"}
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="color"
                  value={borderColor1}
                  onChange={(e) => onChangeBorderColor1(e.target.value)}
                  className="h-10 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                />
                <input
                  type="text"
                  value={borderColor1}
                  onChange={(e) => onChangeBorderColor1(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[13px]"
                />
              </div>
            </div>
          )}

        {shape === "gradient" && onChangeBorderColor2 && (
          <div>
            <label className="block text-[12.5px] font-medium text-slate-700">
              Border color 2
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="color"
                value={borderColor2}
                onChange={(e) => onChangeBorderColor2(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
              />
              <input
                type="text"
                value={borderColor2}
                onChange={(e) => onChangeBorderColor2(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[13px]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
