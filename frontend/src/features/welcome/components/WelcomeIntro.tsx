"use client";

import React, { useRef, useState } from "react";
import { ArrowRight, Pause, Play, Volume2, VolumeX } from "lucide-react";
import type {
  WelcomeButtonStyle,
  WelcomeSettings,
  WelcomeTextAlign,
} from "@/features/welcome/settings";

interface WelcomeIntroProps {
  settings: WelcomeSettings;
  onEnter: () => void;
}

const ALIGN_CLASSES: Record<WelcomeTextAlign, string> = {
  left: "items-start text-left",
  center: "items-center text-center",
  right: "items-end text-right",
};

const BUTTON_CLASSES: Record<WelcomeButtonStyle, string> = {
  solid:
    "bg-[#4338CA] text-white hover:bg-[#3730A3] shadow-lg shadow-indigo-950/30",
  outline:
    "border-2 border-current bg-transparent hover:bg-white/10",
  glass:
    "border border-white/30 bg-white/15 text-white backdrop-blur-md hover:bg-white/25",
};

export function WelcomeIntro({ settings, onEnter }: WelcomeIntroProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const enterButtonRef = useRef<HTMLButtonElement>(null);
  const [exiting, setExiting] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);

  React.useEffect(() => {
    enterButtonRef.current?.focus();
  }, []);

  const hasImage =
    settings.backgroundType === "image" && Boolean(settings.imageUrl);
  const hasVideo =
    settings.backgroundType === "video" && Boolean(settings.videoUrl);

  const handleEnter = () => {
    if (exiting) return;
    setExiting(true);
    const transitionDuration = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
      ? 0
      : 550;
    window.setTimeout(onEnter, transitionDuration);
  };

  const handleIntroKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      handleEnter();
      return;
    }

    if (event.key !== "Tab") return;
    const buttons = Array.from(
      introRef.current?.querySelectorAll<HTMLButtonElement>(
        "button:not(:disabled)"
      ) ?? []
    );
    const firstButton = buttons[0];
    const lastButton = buttons[buttons.length - 1];

    if (!firstButton || !lastButton) {
      event.preventDefault();
    } else if (event.shiftKey && document.activeElement === firstButton) {
      event.preventDefault();
      lastButton.focus();
    } else if (!event.shiftKey && document.activeElement === lastButton) {
      event.preventDefault();
      firstButton.focus();
    }
  };

  const togglePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  return (
    <div
      ref={introRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-intro-title"
      onKeyDown={handleIntroKeyDown}
      className={`fixed inset-0 z-50 flex min-h-screen w-full flex-col justify-center overflow-hidden bg-slate-950 px-6 py-12 transition-all duration-500 ease-out sm:px-12 ${
        exiting ? "pointer-events-none scale-105 opacity-0" : "scale-100 opacity-100"
      }`}
    >
      {/* Background Media */}
      {hasImage && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={settings.imageUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {hasVideo && (
        <video
          ref={videoRef}
          src={settings.videoUrl}
          autoPlay
          muted={isMuted}
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {/* Readability Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-slate-950/45 to-slate-950/75"
      />

      {/* Video Controls */}
      {hasVideo && (settings.showPlayPause || settings.showSoundToggle) && (
        <div className="absolute right-5 bottom-5 z-20 flex items-center gap-2 sm:right-8 sm:bottom-8">
          {settings.showPlayPause && (
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? "Pause background video" : "Play background video"}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/60 px-3.5 py-2 text-[12px] font-medium text-white backdrop-blur-md transition hover:bg-slate-900/80"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              <span>{isPlaying ? "Pause" : "Play"}</span>
            </button>
          )}

          {settings.showSoundToggle && (
            <button
              type="button"
              onClick={toggleSound}
              aria-label={isMuted ? "Enable sound" : "Disable sound"}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/60 px-3.5 py-2 text-[12px] font-medium text-white backdrop-blur-md transition hover:bg-slate-900/80"
            >
              {isMuted ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
              <span>{isMuted ? "Sound Off" : "Sound On"}</span>
            </button>
          )}
        </div>
      )}

      {/* Content */}
      <div
        className={`relative z-10 mx-auto flex w-full max-w-4xl flex-col gap-5 ${ALIGN_CLASSES[settings.textAlign]}`}
        style={{ color: settings.textColor }}
      >
        <h1
          id="welcome-intro-title"
          data-welcome-text="true"
          className="font-serif text-[38px] font-bold leading-[1.1] tracking-tight sm:text-[54px] lg:text-[64px]"
          style={{ color: settings.textColor }}
        >
          {settings.heading}
        </h1>

        {settings.description && (
          <p
            data-welcome-text="true"
            className="max-w-2xl text-[16px] leading-relaxed opacity-90 sm:text-[18px]"
            style={{ color: settings.textColor }}
          >
            {settings.description}
          </p>
        )}

        <div className="mt-3">
          <button
            ref={enterButtonRef}
            type="button"
            data-welcome-text="true"
            onClick={handleEnter}
            style={
              settings.buttonStyle === "outline"
                ? { color: settings.textColor, borderColor: settings.textColor }
                : undefined
            }
            className={`inline-flex cursor-pointer items-center gap-2.5 rounded-xl px-7 py-3.5 text-[15px] font-semibold transition ${BUTTON_CLASSES[settings.buttonStyle]}`}
          >
            <span>{settings.buttonText}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
