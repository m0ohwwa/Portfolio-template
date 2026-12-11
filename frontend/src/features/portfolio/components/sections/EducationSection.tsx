import React from "react";
import { Award, GraduationCap, ShieldCheck } from "lucide-react";
import { CERTIFICATES_DATA, EDUCATION_DATA } from "@/features/portfolio/data/portfolio";
import type { CertificateItem, EducationItem } from "@/features/portfolio/types/portfolio";
import { FrameStyle } from "@/shared/components/FrameStyle";

interface EducationSectionProps {
  education?: EducationItem[];
  certificates?: CertificateItem[];
  icons?: Record<string, string>;
}

export function EducationSection({
  education = EDUCATION_DATA,
  certificates = CERTIFICATES_DATA,
  icons = {},
}: EducationSectionProps) {
  return (
    <section
      aria-label="Education and Certificates"
      className="mx-auto max-w-[1160px] px-4 pt-2 pb-14 sm:px-8"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Education */}
        <div className="lg:col-span-7">
          <div className="mb-5 flex items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#2563EB] text-white shadow-sm">
              {icons["education-header"] ? (
                <img
                  src={icons["education-header"]}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <GraduationCap className="h-5 w-5" />
              )}
            </span>
            <div>
              <h2 className="text-[20px] font-semibold text-slate-900">
                Education
              </h2>
              <p className="text-[13px] text-slate-500">
                Formal academic degrees &amp; higher education qualifications
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {education.map((edu) => (
              <FrameStyle
                key={edu.id}
                shape="none"
                shadow="soft"
                shadowColor="#4F46E5"
                className="h-full"
                innerClassName="h-full w-full"
              >
                <article className="w-full rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.02)]">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-cyan-50 text-cyan-600">
                        {edu.iconUrl ? (
                          <img
                            src={edu.iconUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <GraduationCap className="h-5 w-5" />
                        )}
                      </span>
                      <div>
                        <h3 className="text-[23px] font-medium leading-snug text-slate-900">
                          {edu.institution}
                        </h3>
                        <p className="mt-0.5 text-[15px] font-medium text-[#0284C7]">
                          {edu.degree}
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full border border-cyan-200 bg-cyan-50/70 px-4 py-1.5 text-[12px] font-medium text-cyan-700">
                      {edu.periodLabel}
                    </span>
                  </div>

                  {/* Status Box */}
                  <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/80 px-4 py-2.5 text-[13px] text-slate-600">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-emerald-500"
                      aria-hidden="true"
                    />
                    <span>{edu.statusText}</span>
                  </div>

                  {/* Academic Focus / Foundations */}
                  <div className="mt-5">
                    <p className="text-[11px] font-bold tracking-wider text-slate-800 uppercase">
                      {edu.focusTitle}
                    </p>
                    <ul className="mt-2.5 space-y-1.5">
                      {edu.focusPoints.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-[13px] leading-[1.55] text-slate-600"
                        >
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#06B6D4]"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Coursework / Core Subjects Tags */}
                  <div className="mt-4">
                    <p className="text-[12px] font-semibold text-slate-600">
                      {edu.tagsTitle}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {edu.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-cyan-200 bg-cyan-50/60 px-3 py-1 text-[11px] font-medium text-cyan-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              </FrameStyle>
            ))}
          </div>
        </div>

        {/* Right Column: Certificates & Credentials */}
        <div className="lg:col-span-5">
          <div className="mb-5 flex items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#EA580C] text-white shadow-sm">
              {icons["certificate-header"] ? (
                <img
                  src={icons["certificate-header"]}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <Award className="h-5 w-5" />
              )}
            </span>
            <div>
              <h2 className="text-[20px] font-semibold text-slate-900">
                Certificates &amp; Credentials
              </h2>
              <p className="text-[13px] text-slate-500">
                Verified course certifications &amp; credentials
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {certificates.map((cert) => (
              <FrameStyle
                key={cert.id}
                shape="none"
                shadow="soft"
                shadowColor="#4F46E5"
                className="h-full"
                innerClassName="h-full w-full"
              >
                <article className="w-full rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.02)]">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-amber-50/80 text-amber-500">
                      {cert.iconUrl ? (
                        <img
                          src={cert.iconUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ShieldCheck className="h-5 w-5" />
                      )}
                    </span>
                    <div>
                      <h3 className="text-[17px] font-medium leading-snug text-slate-900">
                        {cert.title}
                      </h3>
                      <p className="mt-1 text-[13px]">
                        <span className="font-medium text-[#4F46E5]">
                          {cert.issuer}
                        </span>
                        <span className="mx-1.5 text-slate-400">•</span>
                        <span className="text-slate-500">
                          {cert.completionLabel}
                        </span>
                      </p>
                    </div>
                  </div>

                  <p className="mt-3.5 text-[13.5px] leading-[1.6] text-slate-600">
                    {cert.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {cert.tags.map((tag) => (
                      <span
                        key={tag}
                        className="theme-tag rounded-md border border-slate-200/80 bg-slate-50 px-3 py-1 text-[11.5px] font-medium text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              </FrameStyle>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}