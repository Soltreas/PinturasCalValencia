import { Hero } from "@/components/hero";
import { WhatIs } from "@/components/what-is";
import { Benefits } from "@/components/benefits";
import { Gallery } from "@/components/gallery";
import { Audience } from "@/components/audience";
import { Process } from "@/components/process";
import { LeadForm } from "@/components/lead-form";
import { Faq } from "@/components/faq";
import { FAQS } from "@/constants";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

export default function Home() {
  return (
    <>
      <Hero />
      <WhatIs />
      <Benefits />
      <Gallery />
      <Audience />
      <Process />
      <LeadForm />
      <Faq />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
