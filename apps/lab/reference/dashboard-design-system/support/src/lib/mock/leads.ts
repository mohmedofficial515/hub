/**
 * @file Mock leads data used until the clients/leads page is wired to the API
 *
 */

import type { Lead } from "@/features/design-system/tables/leads";

export const leadsData: Lead[] = [
  {
    id: "LED-001",
    name: "ماجد الرشيد",
    phone: "0551122334",
    source: "إعلان جوجل",
    interest: "شراء فيلا - الرياض",
    stage: "new",
    broker: "محمد العتيبي",
  },
  {
    id: "LED-002",
    name: "ريم الزهراني",
    phone: "0553344556",
    source: "سناب شات",
    interest: "إيجار شقة - جدة",
    stage: "contacted",
    broker: "خالد الدوسري",
  },
  {
    id: "LED-003",
    name: "تركي السبيعي",
    phone: "0555566778",
    source: "إحالة عميل",
    interest: "شراء أرض - الدمام",
    stage: "qualified",
    broker: "محمد العتيبي",
  },
  {
    id: "LED-004",
    name: "لمياء الغامدي",
    phone: "0557788990",
    source: "الموقع الإلكتروني",
    interest: "شراء شقة - الرياض",
    stage: "negotiation",
    broker: "سارة الحربي",
  },
  {
    id: "LED-005",
    name: "عبدالعزيز القرني",
    phone: "0559900112",
    source: "معرض عقاري",
    interest: "إيجار مكتب - الخبر",
    stage: "won",
    broker: "خالد الدوسري",
  },
  {
    id: "LED-006",
    name: "أمل الشهري",
    phone: "0552233445",
    source: "إعلان جوجل",
    interest: "شراء فيلا - مكة",
    stage: "contacted",
    broker: "سارة الحربي",
  },
  {
    id: "LED-007",
    name: "بدر العنزي",
    phone: "0554455667",
    source: "تواصل اجتماعي",
    interest: "إيجار شقة - الرياض",
    stage: "lost",
    broker: "محمد العتيبي",
  },
  {
    id: "LED-008",
    name: "هيا المطيري",
    phone: "0556677889",
    source: "إحالة عميل",
    interest: "شراء أرض - بريدة",
    stage: "qualified",
    broker: "خالد الدوسري",
  },
];
