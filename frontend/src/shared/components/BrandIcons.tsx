import React from "react";
import {
  AtSign,
  Camera,
  Image as ImageIcon,
  Linkedin,
  MessageCircle,
  MessagesSquare,
  Music2,
  Phone,
  X as XIcon,
  Youtube,
} from "lucide-react";
import type { SocialLink } from "@/features/portfolio/types/portfolio";

export function GitHubBrandIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

export function SpotifyBrandIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#1DB954" />
      <path
        d="M7.5 9.75c3-.85 6.4-.65 9.15.65M8.25 12.6c2.45-.65 5.2-.5 7.45.55M9 15.3c1.9-.45 4-.35 5.75.4"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GmailBrandIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M6.5 39.5H12V25.3l-7.9-6.4v17.1c0 1.9 1.5 3.5 3.4 3.5z"
      />
      <path
        fill="#34A853"
        d="M36 39.5h5.5c1.9 0 3.5-1.5 3.5-3.5V18.9L36 25.3v14.2z"
      />
      <path
        fill="#FBBC04"
        d="M36 8.5v16.8l9-6.9v-8.2c0-4.2-4.8-6.6-8.1-4.1L36 8.5z"
      />
      <path
        fill="#EA4335"
        d="M12 25.3V8.5L24 18l12-9.5v16.8L24 34.8 12 25.3z"
      />
      <path
        fill="#C5221F"
        d="M4.1 10.2v8.2l7.9 6.9V8.5L8.3 6.1c-3.3-2.5-8.1-.1-8.1 4.1z"
      />
    </svg>
  );
}

export function InstagramBrandIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F58529" />
          <stop offset="50%" stopColor="#DD2A7B" />
          <stop offset="100%" stopColor="#8134AF" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="url(#ig-grad)" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="url(#ig-grad)" strokeWidth="2" />
      <circle cx="17.2" cy="6.8" r="1.2" fill="url(#ig-grad)" />
    </svg>
  );
}

export function FacebookBrandIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#1877F2" />
      <path
        d="M13.5 19v-6h2l.3-2.3h-2.3V9.3c0-.7.2-1.1 1.2-1.1h1.2V6.1c-.2 0-.9-.1-1.7-.1-1.7 0-2.9 1-2.9 2.9v1.8H9.5V13h1.8v6h2.2z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function TelegramIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M21 4L3 11.2l6.3 2.1L18 7.5l-6.4 7.1 5.2 3.8L21 4z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SocialPlatformIcon({
  platform,
  className = "h-5 w-5",
}: {
  platform: SocialLink["platform"];
  className?: string;
}) {
  switch (platform) {
    case "github":
      return <GitHubBrandIcon className={className} />;
    case "spotify":
      return <SpotifyBrandIcon className={className} />;
    case "instagram":
      return <InstagramBrandIcon className={className} />;
    case "facebook":
      return <FacebookBrandIcon className={className} />;
    case "telegram":
      return <TelegramIcon className={className} />;
    case "linkedin":
      return <Linkedin className={className} />;
    case "youtube":
      return <Youtube className={className} />;
    case "x":
      return <XIcon className={className} />;
    case "tiktok":
      return <Music2 className={className} />;
    case "discord":
      return <MessagesSquare className={className} />;
    case "threads":
      return <AtSign className={className} />;
    case "snapchat":
      return <Camera className={className} />;
    case "whatsapp":
      return <MessageCircle className={className} />;
    case "pinterest":
      return <ImageIcon className={className} />;
    case "phone":
      return <Phone className={className} />;
  }
}
