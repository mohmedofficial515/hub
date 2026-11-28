"use client";

/**
 * @file Design-system demo: ProgressStat accents, sizes, a team leaderboard and SLA tracking
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { ProgressStat } from "@/components/analytics";

export function ProgressAccentsDemo() {
  return (
    <div className="mx-auto max-w-md space-y-3.5">
      <ProgressStat value={91} showValue />
      <ProgressStat value={72} accent="blue" showValue />
      <ProgressStat value={45} accent="amber" showValue />
      <ProgressStat value={18} accent="rose" showValue />
    </div>
  );
}

export function ProgressSizesDemo() {
  return (
    <div className="mx-auto max-w-md space-y-3.5">
      <ProgressStat value={64} size="sm" showValue />
      <ProgressStat value={64} size="md" showValue />
    </div>
  );
}

export function ProgressTeamLeaderboardDemo() {
  const { t } = useTranslation();
  const brokers = [
    {
      name: t("dsCardsDemos.composite.brokers.ahmad"),
      target: "38 " + t("dsCardsDemos.progressCard.deals"),
      value: 94,
      accent: "emerald" as const,
    },
    {
      name: t("dsCardsDemos.composite.brokers.sara"),
      target: "31 " + t("dsCardsDemos.progressCard.deals"),
      value: 82,
      accent: "blue" as const,
    },
    {
      name: t("dsCardsDemos.composite.brokers.mohammad"),
      target: "26 " + t("dsCardsDemos.progressCard.deals"),
      value: 68,
      accent: "violet" as const,
    },
    {
      name: t("dsCardsDemos.composite.brokers.fatima"),
      target: "19 " + t("dsCardsDemos.progressCard.deals"),
      value: 51,
      accent: "amber" as const,
    },
    {
      name: t("dsCardsDemos.composite.brokers.khalid"),
      target: "11 " + t("dsCardsDemos.progressCard.deals"),
      value: 30,
      accent: "rose" as const,
    },
  ];
  return (
    <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-border/70 bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-13 font-bold text-foreground">
          {t("dsCardsDemos.progressCard.brokersLeaderboardTitle")}
        </p>
        <span className="text-11 text-muted-foreground">
          {t("dsCardsDemos.progressCard.q32025")}
        </span>
      </div>
      <div className="space-y-4">
        {brokers.map((b, i) => (
          <div key={b.name} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-10 font-bold tabular-nums text-muted-foreground">
                  {i + 1}
                </span>
                <span className="text-12 font-medium text-foreground">{b.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-11 text-muted-foreground">{b.target}</span>
                <span className="text-12 font-bold tabular-nums text-foreground">{b.value}%</span>
              </div>
            </div>
            <ProgressStat value={b.value} accent={b.accent} size="md" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProgressSLADemo() {
  const { t } = useTranslation();
  const sla = [
    { label: t("dsCardsDemos.progressCard.sla1"), value: 95, accent: "emerald" as const },
    { label: t("dsCardsDemos.progressCard.sla2"), value: 88, accent: "blue" as const },
    { label: t("dsCardsDemos.progressCard.sla3"), value: 78, accent: "violet" as const },
    { label: t("dsCardsDemos.progressCard.sla4"), value: 62, accent: "amber" as const },
    { label: t("dsCardsDemos.progressCard.sla5"), value: 44, accent: "rose" as const },
  ];
  return (
    <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-border/70 bg-card p-5">
      <p className="text-13 font-bold text-foreground">{t("dsCardsDemos.progressCard.slaTitle")}</p>
      <div className="space-y-3.5">
        {sla.map((s) => (
          <div key={s.label} className="space-y-1">
            <div className="flex items-center justify-between text-12">
              <span className="text-muted-foreground">{s.label}</span>
              <span
                className={`font-bold tabular-nums ${
                  s.value >= 85
                    ? "text-success-soft-foreground"
                    : s.value >= 60
                      ? "text-warning-strong"
                      : "text-destructive-soft-foreground"
                }`}
              >
                {s.value}%
              </span>
            </div>
            <ProgressStat value={s.value} accent={s.accent} size="md" />
          </div>
        ))}
      </div>
    </div>
  );
}
