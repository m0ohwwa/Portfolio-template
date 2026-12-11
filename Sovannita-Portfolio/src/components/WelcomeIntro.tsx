"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play, Volume2, VolumeX } from "lucide-react";
import type {
  WelcomeButtonStyle,
  WelcomeSettings,
  WelcomeTextAlign,
} from "@/lib/welcome-settings";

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
  const [exiting, setExiting] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [typedHeading, setTypedHeading] = useState("");
  const [typedDescription, setTypedDescription] = useState("");
  const [headingTypingStarted, setHeadingTypingStarted] = useState(false);
  const [headingTypingDone, setHeadingTypingDone] = useState(false);
  const [typingStarted, setTypingStarted] = useState(false);
  const [typingDone, setTypingDone] = useState(false);

  const hasImage =
    settings.backgroundType === "image" && Boolean(settings.imageUrl);
  const hasVideo =
    settings.backgroundType === "video" && Boolean(settings.videoUrl);

  useEffect(() => {
    const heading = settings.heading;
    const description = settings.description;
    let headingInterval: number | undefined;
    let descriptionStartTimer: number | undefined;
    let typingInterval: number | undefined;

    const resetTimer = window.setTimeout(() => {
      setTypedHeading("");
      setTypedDescription("");
      setHeadingTypingStarted(false);
      setHeadingTypingDone(false);
      setTypingStarted(false);
      setTypingDone(false);

      let headingIndex = 0;
      setHeadingTypingStarted(true);
      headingInterval = window.setInterval(() => {
        headingIndex += 1;
        setTypedHeading(heading.slice(0, headingIndex));

        if (headingIndex >= heading.length) {
          window.clearInterval(headingInterval);
          setHeadingTypingDone(true);

          if (!description) {
            setTypingDone(true);
            return;
          }

          descriptionStartTimer = window.setTimeout(() => {
            let descriptionIndex = 0;
            setTypingStarted(true);
            typingInterval = window.setInterval(() => {
              descriptionIndex += 1;
              setTypedDescription(description.slice(0, descriptionIndex));

              if (descriptionIndex >= description.length) {
                window.clearInterval(typingInterval);
                setTypingDone(true);
              }
            }, 30);
          }, 1000);
        }
      }, 100);
    }, 0);

    return () => {
      window.clearTimeout(resetTimer);
      if (headingInterval !== undefined) {
        window.clearInterval(headingInterval);
      }
      if (descriptionStartTimer !== undefined) {
        window.clearTimeout(descriptionStartTimer);
      }
      if (typingInterval !== undefined) {
        window.clearInterval(typingInterval);
      }
    };
  }, [settings.heading, settings.description]);

  const handleEnter = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => {
      onEnter();
    }, 550);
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
      role="region"
      aria-label="Welcome Intro"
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
          data-welcome-text="true"
          className="font-serif text-[38px] font-bold leading-[1.1] tracking-tight sm:text-[54px] lg:text-[64px]"
          style={{ color: settings.textColor }}
        >
          {typedHeading}
          {headingTypingStarted && !headingTypingDone && (
            <span
              aria-hidden="true"
              className="ml-1 inline-block h-[1em] w-px animate-pulse bg-current align-[-0.12em]"
            />
          )}
        </h1>

        {settings.description && (
          <p
            data-welcome-text="true"
            className="max-w-2xl text-[16px] leading-relaxed opacity-90 sm:text-[18px]"
            style={{ color: settings.textColor }}
          >
            {typedDescription}
            {typingStarted && !typingDone && (
              <span
                aria-hidden="true"
                className="ml-1 inline-block h-[1em] w-px animate-pulse bg-current align-[-0.12em]"
              />
            )}
          </p>
        )}

        <div className="mt-3">
          <button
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
