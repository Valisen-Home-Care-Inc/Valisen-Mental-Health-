import type { LandingLocale } from "@/lib/paidSearchLocale";

/**
 * Required on patient-facing private psychotherapy consultation and intake
 * forms. Never shown on the OHIP waitlist or provider referral forms.
 */
export const PRIVATE_PAY_ACKNOWLEDGEMENT_VERSION = "private-pay-ack-2026-12-05";

export const PRIVATE_PAY_ACKNOWLEDGEMENT =
  "I understand that this is a private psychotherapy service that is not covered by OHIP. I understand that I am responsible for applicable fees, including amounts not covered by my insurance provider.";

/** Translations for the localized landing pages; English is authoritative. */
export const PRIVATE_PAY_ACKNOWLEDGEMENT_LOCALIZED = {
  en: PRIVATE_PAY_ACKNOWLEDGEMENT,
  ar: "أفهم أن هذه خدمة علاج نفسي خاصة لا يغطيها برنامج التأمين الصحي في أونتاريو (OHIP). وأفهم أنني مسؤول عن الرسوم المطبقة، بما في ذلك المبالغ التي لا يغطيها مزوّد التأمين الخاص بي.",
  "zh-Hans": "我理解这是一项私人心理治疗服务，不在安大略省健康保险计划（OHIP）承保范围内。我理解我需要承担相关费用，包括我的保险公司不承保的金额。",
} satisfies Record<LandingLocale, string>;

export const PRIVATE_PAY_ACKNOWLEDGEMENT_ERROR =
  "Please confirm that you understand this private service is not covered by OHIP.";

export function privatePayAcknowledgementFields() {
  return {
    privatePayAcknowledged: true as const,
    privatePayAcknowledgementVersion: PRIVATE_PAY_ACKNOWLEDGEMENT_VERSION,
  };
}

export function hasPrivatePayAcknowledgement(input: Record<string, unknown>): boolean {
  return (
    input.privatePayAcknowledged === true &&
    input.privatePayAcknowledgementVersion === PRIVATE_PAY_ACKNOWLEDGEMENT_VERSION
  );
}
