"use client";

/**
 * @file Design-system demo: Avatar sizes, avatars with badges and stacked avatar groups
 *
 */

import { CheckCircle2, CircleUser, User } from "lucide-react";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar";

export function AvatarSizesDemo() {
  return (
    <div className="flex items-center justify-center gap-4">
      <Avatar size="sm">
        <AvatarFallback>خم</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>خم</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback>خم</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback>
          <User className="size-5" />
        </AvatarFallback>
      </Avatar>
    </div>
  );
}

export function AvatarBadgeDemo() {
  return (
    <div className="flex items-center justify-center gap-5">
      <Avatar>
        <AvatarFallback>سع</AvatarFallback>
        <AvatarBadge className="bg-success" />
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback>فه</AvatarFallback>
        <AvatarBadge className="bg-warning" />
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback>
          <CircleUser className="size-5" />
        </AvatarFallback>
        <AvatarBadge>
          <CheckCircle2 />
        </AvatarBadge>
      </Avatar>
    </div>
  );
}

export function AvatarGroupDemo() {
  return (
    <div className="flex justify-center">
      <AvatarGroup>
        <Avatar>
          <AvatarFallback>خم</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>سع</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>فه</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>نو</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+٧</AvatarGroupCount>
      </AvatarGroup>
    </div>
  );
}
