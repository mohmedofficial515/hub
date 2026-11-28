"use client";

/**
 * @file Design-system demo: Progress bars that turn amber and red as usage nears capacity
 *
 */

import { Progress } from "@/components/ui/progress";

export function ProgressDemo() {
  return (
    <div className="w-full max-w-md space-y-3">
      {[24, 54, 82, 96].map((v) => (
        <div key={v} className="flex items-center gap-3">
          <Progress
            value={v}
            indicatorClassName={v >= 95 ? "bg-destructive" : v >= 80 ? "bg-warning" : "bg-primary"}
          />
          <span className="w-9 shrink-0 text-end text-11 font-semibold tabular-nums text-muted-foreground">
            {v}%
          </span>
        </div>
      ))}
    </div>
  );
}
