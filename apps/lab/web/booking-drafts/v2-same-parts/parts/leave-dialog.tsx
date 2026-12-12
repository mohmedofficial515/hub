/**
 * Piece 1. `LeaveConfirmDialog` (reservation/booking-dialogs.tsx) as it is, with one more button and new words:
 * stay / save and leave / leave without saving. The icon moves from the amber shield to the teal bookmark: the
 * dialog now offers something instead of warning. Esc and the close cross mean "stay"; the first focus is on Stay.
 */
import { useRef } from 'react';
import { BookmarkCheck } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@web/components/ui/dialog';
import { useT } from '@lab/i18n';
import { messages } from '../i18n';
import { DIALOG_DANGER_TEXT, DIALOG_PRIMARY, DIALOG_SECONDARY, IconBadge, Notice } from './ui';

export type LeaveCase = 'first' | 'saved' | 'hold' | 'limit';

interface LeaveDialogProps {
  open: boolean;
  leaveCase: LeaveCase;
  guest: boolean;
  onStay: () => void;
  onSave: () => void;
  onDiscard: () => void;
  onLeave: () => void;
  onDelete: () => void;
}

export function LeaveDialog({ open, leaveCase, guest, onStay, onSave, onDiscard, onLeave, onDelete }: LeaveDialogProps) {
  const t = useT(messages).leave;
  const stayRef = useRef<HTMLButtonElement>(null);
  const saved = leaveCase === 'saved';
  const text = saved ? (guest ? t.savedTextGuest : t.savedText) : guest ? t.textGuest : t.text;

  return (
    <Dialog open={open} modal={false} onOpenChange={(next) => !next && onStay()}>
      <DialogContent
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          stayRef.current?.focus();
        }}
        onInteractOutside={(event) => {
          // The lab's storyboard bar is outside the dialog; using it must not count as "stay".
          if ((event.target as HTMLElement | null)?.closest('[data-storyboard]')) event.preventDefault();
        }}
      >
        <DialogHeader className="items-center gap-3 text-center sm:text-center">
          <IconBadge tone="info">
            <BookmarkCheck className="size-6" />
          </IconBadge>
          <DialogTitle>{t.title}</DialogTitle>
          <DialogDescription className="leading-relaxed">{text}</DialogDescription>
        </DialogHeader>

        {leaveCase === 'hold' && <Notice>{t.holdEnds}</Notice>}
        {leaveCase === 'limit' && <p className="text-ink-muted text-center text-sm">{t.limit}</p>}

        {saved ? (
          <DialogFooter className="gap-3 sm:justify-center">
            <button type="button" onClick={onDelete} className={DIALOG_DANGER_TEXT}>
              {t.deleteSaved}
            </button>
            <button ref={stayRef} id="leave-stay" type="button" onClick={onStay} className={DIALOG_SECONDARY}>
              {t.stay}
            </button>
            <button type="button" onClick={onLeave} className={DIALOG_PRIMARY}>
              {t.leaveSaved}
            </button>
          </DialogFooter>
        ) : (
          <DialogFooter className="gap-3 sm:justify-center">
            <button type="button" onClick={onDiscard} className={DIALOG_DANGER_TEXT}>
              {t.discard}
            </button>
            <button ref={stayRef} id="leave-stay" type="button" onClick={onStay} className={DIALOG_SECONDARY}>
              {t.stay}
            </button>
            <button id="leave-save" type="button" onClick={onSave} className={DIALOG_PRIMARY}>
              {t.save}
            </button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
