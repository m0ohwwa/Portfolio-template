"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  MessageSquare,
  Send,
} from "lucide-react";
import { PROFILE_DATA, SOCIAL_LINKS } from "@/features/portfolio/data/portfolio";
import type { ProfileData, SocialLink } from "@/features/portfolio/types/portfolio";
import {
  GmailBrandIcon,
  SocialPlatformIcon,
  TelegramIcon,
} from "@/shared/components/BrandIcons";
import { FrameStyle } from "@/shared/components/FrameStyle";

interface ContactSectionProps {
  profile?: ProfileData;
  socialLinks?: SocialLink[];
  icons?: Record<string, string>;
}

const contactSocialStyles: Record<SocialLink["platform"], string> = {
  github:
    "border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100",
  spotify:
    "border-emerald-200 bg-emerald-50/60 text-emerald-700 hover:bg-emerald-50",
  instagram:
    "border-pink-200 bg-pink-50/60 text-pink-600 hover:bg-pink-50",
  facebook: "border-blue-200 bg-blue-50/60 text-blue-600 hover:bg-blue-50",
  telegram: "border-sky-200 bg-sky-50/60 text-sky-700 hover:bg-sky-50",
  linkedin: "border-sky-200 bg-sky-50/60 text-sky-700 hover:bg-sky-50",
  youtube: "border-red-200 bg-red-50/60 text-red-600 hover:bg-red-50",
  x: "border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100",
  tiktok: "border-slate-200 bg-slate-50/60 text-slate-800 hover:bg-slate-100",
  discord: "border-indigo-200 bg-indigo-50/60 text-indigo-600 hover:bg-indigo-50",
  threads: "border-slate-200 bg-slate-50/60 text-slate-800 hover:bg-slate-100",
  snapchat: "border-amber-200 bg-amber-50/60 text-amber-700 hover:bg-amber-50",
  whatsapp: "border-green-200 bg-green-50/60 text-green-700 hover:bg-green-50",
  pinterest: "border-rose-200 bg-rose-50/60 text-rose-700 hover:bg-rose-50",
  phone: "border-teal-200 bg-teal-50/60 text-teal-700 hover:bg-teal-50",
};

export function ContactSection({
  profile = PROFILE_DATA,
  socialLinks = SOCIAL_LINKS,
  icons = {},
}: ContactSectionProps) {
  const [copyFeedback, setCopyFeedback] = useState<"copied" | "failed" | null>(
    null
  );
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const contactSocials = socialLinks.filter(
    (s) =>
      s.platform !== "telegram" &&
      (s.placement === "contact" || s.placement === "both")
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.directEmail);
      setCopyFeedback("copied");
    } catch {
      setCopyFeedback("failed");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitted(false);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setSubmitError(payload.error ?? "Unable to send message.");
        return;
      }

      setSubmitted(true);
      setFormState({
        name: "",
        email: "",
        subject: "",
        message: "",
        website: "",
      });
    } catch {
      setSubmitError("Network error while sending message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Contact"
      className="mx-auto max-w-[1160px] px-4 pt-2 pb-14 sm:px-8"
    >
      <h2 className="mb-7 text-center text-[22px] font-medium text-slate-900">
        Let&apos;s Build Something Great Together
      </h2>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Contact Info Cards */}
        <div className="space-y-4 lg:col-span-4">
          {/* Direct Email Card */}
          <FrameStyle shape="rounded" shadow="soft" shadowColor="#4F46E5" className="w-full" innerClassName="w-full">
          <div className="w-full rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.02)]">
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#7C3AED] text-white">
                {icons["contact-email"] ? (
                  <img src={icons["contact-email"]} alt="" className="h-full w-full object-cover" />
                ) : (
                  <GmailBrandIcon className="h-5 w-5" />
                )}
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  DIRECT EMAIL
                </p>
                <p className="truncate text-[14px] font-medium text-slate-800">
                  {profile.directEmail}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyEmail}
              aria-live="polite"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50/80 py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 cursor-pointer"
            >
              {copyFeedback === "copied" ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>Copied Email Address</span>
                </>
              ) : copyFeedback === "failed" ? (
                <>
                  <Copy className="h-4 w-4 text-slate-600" />
                  <span>Copy failed - select the email to copy it</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-slate-600" />
                  <span>Copy Email Address</span>
                </>
              )}
            </button>
          </div>
          </FrameStyle>

          {/* Telegram Card */}
          <FrameStyle shape="rounded" shadow="soft" shadowColor="#4F46E5" className="w-full" innerClassName="w-full">
          <div className="w-full rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.02)]">
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#0EA5E9] text-white">
                {icons["contact-telegram"] ? (
                  <img src={icons["contact-telegram"]} alt="" className="h-full w-full object-cover" />
                ) : (
                  <TelegramIcon className="h-5 w-5" />
                )}
              </span>
              <div>
                <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  TELEGRAM
                </p>
                <p className="text-[14px] font-medium text-slate-800">
                  {profile.telegramHandle}
                </p>
              </div>
            </div>

            <a
              href={profile.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-sky-200 bg-[#E0F2FE]/70 py-2.5 text-[13px] font-medium text-[#0284C7] transition hover:bg-[#E0F2FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              <TelegramIcon className="h-4 w-4" />
              <span>Message on Telegram</span>
            </a>
          </div>
          </FrameStyle>

          {/* Location Card */}
          <FrameStyle shape="rounded" shadow="soft" shadowColor="#4F46E5" className="w-full" innerClassName="w-full">
          <div className="w-full rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.02)]">
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#6b7280] text-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={icons["contact-location"] || "/location-pin.png"}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </span>
              <div>
                <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  LOCATION
                </p>
                <p className="text-[14px] font-medium text-slate-800">
                  {profile.locationText}
                </p>
                {profile.locationSubtitle && (
                  <p className="text-[11.5px] leading-4 text-slate-500">
                    {profile.locationSubtitle}
                  </p>
                )}
              </div>
            </div>
          </div>
          </FrameStyle>

          {/* Social Profiles Card */}
          <FrameStyle shape="rounded" shadow="soft" shadowColor="#4F46E5" className="w-full" innerClassName="w-full">
          <div
            role="group"
            aria-label="Social profiles"
            className="w-full rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.02)]"
          >
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {contactSocials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target={social.platform === "phone" ? undefined : "_blank"}
                  rel={
                    social.platform === "phone"
                      ? undefined
                      : "noopener noreferrer"
                  }
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border py-3 text-[12px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${contactSocialStyles[social.platform]}`}
                >
                  <SocialPlatformIcon platform={social.platform} className="h-5 w-5" />
                  <span>{social.label}</span>
                </a>
              ))}
            </div>
          </div>
          </FrameStyle>
        </div>

        {/* Right Column: Direct Message Form */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.02)] sm:p-8 lg:col-span-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3">
              <MessageSquare className="h-5 w-5 text-[#4F46E5]" />
              <h3 className="text-[22px] font-medium text-slate-900">
                Send a Direct Message
              </h3>
            </div>

            {submitted && (
              <div
                role="status"
                className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13.5px] text-emerald-800"
              >
                Thank you! Your message has been sent successfully.
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13.5px] text-rose-800"
              >
                {submitError}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              aria-busy={submitting}
              className="mt-6 space-y-5"
            >
              {/* Hidden honeypot field for spam protection */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formState.website}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, website: e.target.value }))
                  }
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[12.5px] font-medium text-slate-800"
                  >
                    What&apos;s Your name?
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={formState.name}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, name: e.target.value }))
                    }
                    placeholder="Enter Your Name"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-[14px] text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[12.5px] font-medium text-slate-800"
                  >
                    Your Email Please...
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formState.email}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, email: e.target.value }))
                    }
                    placeholder="Enter Your Email"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-[14px] text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-[12.5px] font-medium text-slate-800"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={formState.subject}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, subject: e.target.value }))
                  }
                  placeholder="Opportunity / Project Collaboration"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-[14px] text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[12.5px] font-medium text-slate-800"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={6}
                  required
                  value={formState.message}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, message: e.target.value }))
                  }
                  placeholder="Hello Sovannita, we would love to invite you for an interview..."
                  className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] py-3 text-[14px] font-medium text-white shadow-sm transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? "Sending..." : "Send Message"}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}