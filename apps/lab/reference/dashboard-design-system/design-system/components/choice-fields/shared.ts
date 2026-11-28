/**
 * @file Shared option lists for the choice-field demos: cities, statuses, features and hierarchies
 *
 */

import * as React from "react";
import {
  BadgePercent,
  Building2,
  Home,
  KeyRound,
  Landmark,
  MapPin,
  ShoppingCart,
  Store,
  Warehouse,
} from "lucide-react";
import type { FieldOption } from "@/components/shared/form";

export const CITY_OPTIONS: FieldOption[] = [
  { value: "riyadh", label: "الرياض" },
  { value: "jeddah", label: "جدة" },
  { value: "dammam", label: "الدمام" },
  { value: "makkah", label: "مكة المكرمة" },
  { value: "madinah", label: "المدينة المنورة" },
  { value: "abha", label: "أبها" },
];

export const STATUS_OPTIONS: FieldOption[] = [
  { value: "active", label: "نشط" },
  { value: "draft", label: "مسودة" },
  { value: "archived", label: "مؤرشف" },
];

export const FEATURE_OPTIONS: FieldOption[] = [
  { value: "pool", label: "مسبح" },
  { value: "elevator", label: "مصعد" },
  { value: "garage", label: "مواقف خاصة" },
  { value: "garden", label: "حديقة" },
  { value: "smart", label: "نظام ذكي" },
  { value: "furnished", label: "مفروش" },
];

export const PROPERTY_TYPES: FieldOption[] = [
  { value: "villa", label: "فيلا", icon: React.createElement(Home) },
  { value: "apartment", label: "شقة", icon: React.createElement(Building2) },
  { value: "land", label: "أرض", icon: React.createElement(MapPin) },
  { value: "shop", label: "محل", icon: React.createElement(Store) },
];

export const REQUEST_TYPES: FieldOption[] = [
  {
    value: "buy",
    label: "شراء",
    description: "طلب تملّك عقار",
    icon: React.createElement(ShoppingCart),
  },
  {
    value: "rent",
    label: "إيجار",
    description: "طلب استئجار",
    icon: React.createElement(KeyRound),
  },
];

export const AGE_OPTIONS: FieldOption[] = [
  { value: "new", label: "جديد" },
  { value: "1-5", label: "1–5 سنوات" },
  { value: "5-10", label: "5–10 سنوات" },
  { value: "10+", label: "أكثر من 10" },
];

export const PAYMENT_OPTIONS: FieldOption[] = [
  { value: "cash", label: "كاش", description: "دفعة واحدة عند التعاقد" },
  { value: "installments", label: "أقساط", description: "دفعات شهرية متفق عليها" },
  { value: "financing", label: "تمويل بنكي", description: "عبر أحد البنوك المعتمدة" },
];

export const SERVICE_OPTIONS: FieldOption[] = [
  { value: "water", label: "مياه" },
  { value: "electricity", label: "كهرباء" },
  { value: "internet", label: "ألياف بصرية" },
  { value: "gas", label: "غاز مركزي" },
];

export const FUNDING_OPTIONS: FieldOption[] = [
  {
    value: "cash",
    label: "كاش",
    description: "دفعة واحدة عند التعاقد",
    icon: React.createElement(Landmark),
  },
  {
    value: "bank",
    label: "تمويل بنكي",
    description: "عبر أحد البنوك المعتمدة",
    icon: React.createElement(Building2),
  },
  {
    value: "installment",
    label: "أقساط للمطوّر",
    description: "خطة أقساط مباشرة مع المطوّر",
    icon: React.createElement(BadgePercent),
  },
];

export const PROPERTY_TYPE_ICONS: FieldOption[] = [
  { value: "villa", label: "فيلا", icon: React.createElement(Home) },
  { value: "apartment", label: "شقة", icon: React.createElement(Building2) },
  { value: "land", label: "أرض", icon: React.createElement(MapPin) },
  { value: "shop", label: "محل", icon: React.createElement(Store) },
  { value: "warehouse", label: "مستودع", icon: React.createElement(Warehouse) },
  { value: "office", label: "مكتب", icon: React.createElement(Landmark) },
];

export const AGE_PILLS: FieldOption[] = [
  { value: "new", label: "جديد" },
  { value: "1-5", label: "1–5 سنوات" },
  { value: "5-10", label: "5–10 سنوات" },
  { value: "10+", label: "أكثر من 10" },
];

export const HIERARCHY_GROUPS = [
  {
    id: "residential",
    label: "سكني",
    icon: React.createElement(Home, { className: "size-4" }),
    options: [
      { value: "villa", label: "فيلا" },
      { value: "apartment", label: "شقة" },
      { value: "duplex", label: "دوبلكس" },
      { value: "floor", label: "دور" },
    ],
  },
  {
    id: "commercial",
    label: "تجاري",
    icon: React.createElement(Store, { className: "size-4" }),
    options: [
      { value: "shop", label: "محل" },
      { value: "office", label: "مكتب" },
      { value: "showroom", label: "معرض" },
    ],
  },
  {
    id: "industrial",
    label: "صناعي",
    icon: React.createElement(Warehouse, { className: "size-4" }),
    options: [
      { value: "warehouse", label: "مستودع" },
      { value: "factory", label: "مصنع" },
    ],
  },
];

export const DEPARTMENT_GROUPS = [
  {
    id: "sales",
    label: "المبيعات",
    icon: React.createElement(ShoppingCart, { className: "size-4" }),
    options: [
      { value: "u1", label: "أحمد الشمري" },
      { value: "u2", label: "سارة القحطاني" },
      { value: "u3", label: "خالد العتيبي" },
      { value: "u4", label: "نورة الدوسري" },
      { value: "u5", label: "فهد الحربي" },
      { value: "u6", label: "ريم المطيري" },
    ],
  },
  {
    id: "finance",
    label: "المالية",
    icon: React.createElement(Landmark, { className: "size-4" }),
    options: [
      { value: "u7", label: "عبدالله الغامدي" },
      { value: "u8", label: "منى الزهراني" },
      { value: "u9", label: "ماجد السبيعي" },
    ],
  },
  {
    id: "marketing",
    label: "التسويق",
    icon: React.createElement(BadgePercent, { className: "size-4" }),
    options: [
      { value: "u10", label: "لمى الرشيد" },
      { value: "u11", label: "طارق البلوي" },
      { value: "u12", label: "هند العنزي" },
      { value: "u13", label: "بدر الشهري" },
    ],
  },
  {
    id: "operations",
    label: "العمليات",
    icon: React.createElement(Warehouse, { className: "size-4" }),
    options: [
      { value: "u14", label: "يوسف الجهني" },
      { value: "u15", label: "دانة الفيصل" },
      { value: "u16", label: "سلطان المالكي" },
    ],
  },
  {
    id: "support",
    label: "الدعم الفني",
    icon: React.createElement(KeyRound, { className: "size-4" }),
    options: [
      { value: "u17", label: "عمر الأحمدي" },
      { value: "u18", label: "جواهر النمر" },
      { value: "u19", label: "راكان الخالدي" },
    ],
  },
];
