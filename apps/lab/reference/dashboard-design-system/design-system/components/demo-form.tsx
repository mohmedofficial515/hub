"use client";

/**
 * @file DemoForm wrapper: lightweight AppForm context for design-system field demos
 * @description Bound fields need a name inside AppForm. This wrapper supplies that context with
 * default values, no validation schema and no submit logic, so field demos stay
 * components-and-props only.
 *
 */

import { AppForm } from "@/components/shared/form";

export function DemoForm({
  defaultValues,
  className,
  children,
}: {
  defaultValues?: Record<string, unknown>;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <AppForm defaultValues={defaultValues} onSubmit={() => {}} className={className}>
      {children}
    </AppForm>
  );
}
