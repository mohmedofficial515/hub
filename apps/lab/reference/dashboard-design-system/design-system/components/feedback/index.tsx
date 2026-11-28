"use client";

/**
 * @file Design-system category registry for feedback: badges, alerts, toasts, avatars and skeletons
 *
 */

import { BellRing, CircleUser, Info, Loader2, ShieldAlert, Sparkles, Tag } from "lucide-react";
import type { DsCategory } from "../types";

import {
  BadgeSemanticDemo,
  BadgeVariantsDemo,
  BadgeWithIconDemo,
  StatusBadgeDemo,
} from "./badge-status";
import { AlertVariantsDemo, ToastDemo } from "./alerts-toasts";
import { AvatarBadgeDemo, AvatarGroupDemo, AvatarSizesDemo } from "./avatars";
import { SkeletonCardDemo, SkeletonListDemo } from "./skeletons";
import { FeedbackComposite } from "./feedback-composite";

export const feedbackCategory: DsCategory = {
  slug: "feedback",
  navKey: "dsFeedback",
  description: "dsFeedback.description",
  icon: Sparkles,
  Composite: FeedbackComposite,
  compositeDescription: "dsFeedback.compositeDescription",
  components: [
    {
      slug: "badge",
      name: "Badge",
      title: "dsFeedback.components.badge.title",
      description: "dsFeedback.components.badge.description",
      icon: Tag,
      variants: [
        {
          title: "dsFeedback.components.badge.variants.basicStyles.title",
          description: "dsFeedback.components.badge.variants.basicStyles.description",
          Demo: BadgeVariantsDemo,
        },
        {
          title: "dsFeedback.components.badge.variants.semanticStyles.title",
          description: "dsFeedback.components.badge.variants.semanticStyles.description",
          Demo: BadgeSemanticDemo,
        },
        {
          title: "dsFeedback.components.badge.variants.withIcon.title",
          description: "dsFeedback.components.badge.variants.withIcon.description",
          Demo: BadgeWithIconDemo,
        },
      ],
    },
    {
      slug: "status-badge",
      name: "StatusBadge",
      title: "dsFeedback.components.statusBadge.title",
      description: "dsFeedback.components.statusBadge.description",
      icon: ShieldAlert,
      variants: [
        {
          title: "dsFeedback.components.statusBadge.variants.sevenTones.title",
          description: "dsFeedback.components.statusBadge.variants.sevenTones.description",
          Demo: StatusBadgeDemo,
        },
      ],
    },
    {
      slug: "alert",
      name: "Alert",
      title: "dsFeedback.components.alert.title",
      description: "dsFeedback.components.alert.description",
      icon: Info,
      variants: [
        {
          title: "dsFeedback.components.alert.variants.infoAndWarning.title",
          description: "dsFeedback.components.alert.variants.infoAndWarning.description",
          Demo: AlertVariantsDemo,
        },
      ],
    },
    {
      slug: "toast",
      name: "toast (sonner)",
      title: "dsFeedback.components.toast.title",
      description: "dsFeedback.components.toast.description",
      icon: BellRing,
      variants: [
        {
          title: "dsFeedback.components.toast.variants.fourTypes.title",
          description: "dsFeedback.components.toast.variants.fourTypes.description",
          Demo: ToastDemo,
        },
      ],
    },
    {
      slug: "avatar",
      name: "Avatar",
      title: "dsFeedback.components.avatar.title",
      description: "dsFeedback.components.avatar.description",
      icon: CircleUser,
      variants: [
        {
          title: "dsFeedback.components.avatar.variants.sizes.title",
          description: "dsFeedback.components.avatar.variants.sizes.description",
          Demo: AvatarSizesDemo,
        },
        {
          title: "dsFeedback.components.avatar.variants.withStatusBadge.title",
          description: "dsFeedback.components.avatar.variants.withStatusBadge.description",
          Demo: AvatarBadgeDemo,
        },
        {
          title: "dsFeedback.components.avatar.variants.overlappingGroup.title",
          description: "dsFeedback.components.avatar.variants.overlappingGroup.description",
          Demo: AvatarGroupDemo,
        },
      ],
    },
    {
      slug: "skeleton",
      name: "Skeleton",
      title: "dsFeedback.components.skeleton.title",
      description: "dsFeedback.components.skeleton.description",
      icon: Loader2,
      variants: [
        {
          title: "dsFeedback.components.skeleton.variants.cardSkeleton.title",
          description: "dsFeedback.components.skeleton.variants.cardSkeleton.description",
          Demo: SkeletonCardDemo,
        },
        {
          title: "dsFeedback.components.skeleton.variants.listSkeleton.title",
          description: "dsFeedback.components.skeleton.variants.listSkeleton.description",
          Demo: SkeletonListDemo,
        },
      ],
    },
  ],
};
