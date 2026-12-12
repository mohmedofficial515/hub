/**
 * group-pay v1-site-look: the approved GTV-676 mockups (research/group-pay/mockups/web 01–09) drawn in the current
 * site look. A storyboard: the bar on top picks the piece, its scenario and the switches (gifts enabled, sandbox);
 * each piece sits in its page. Pieces link to each other the way the customer moves (start → create → share,
 * public page → contribute → thank you, owner detail → price changed).
 */
import { useCallback, useState, type CSSProperties } from 'react';
import { useStory, StoryBar, type ScenarioKey } from './parts/storyboard';
import { useText } from './parts/data';
import { CheckoutPage, type OfferMode } from './parts/checkout';
import { CreateDialog } from './parts/create';
import { ShareDialog } from './parts/share';
import { PhoneFrame, PublicPage, type PublicState } from './parts/public';
import { ContributePage, type ContribScenario } from './parts/contribute';
import { ThanksPage, type ThanksState } from './parts/thanks';
import { AccountFrame, OwnerDetail, OwnerList, PriceDialog, type DetailState } from './parts/owner';
import { ToastHost, useToast } from './parts/ui';

export default function Page() {
  const [story, update] = useStory();
  const { t, lang } = useText();
  const [barHeight, setBarHeight] = useState(0);
  const onHeight = useCallback((px: number) => setBarHeight(px), []);
  const { toast, show, close } = useToast();
  const [dialog, setDialog] = useState(true);
  const { piece, scenario, options } = story;
  const gifts = options.includes('gifts');
  const sandbox = options.includes('sandbox');
  const key = `${piece}-${scenario}-${options.join('')}-${story.replay}-${lang}`;
  const go = (next: number, s?: ScenarioKey) => {
    setDialog(true);
    update({ piece: next, ...(s ? { scenario: s } : {}) });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="bg-background text-foreground min-h-dvh" style={{ '--sb-h': `${barHeight}px` } as CSSProperties}>
      <StoryBar
        story={story}
        update={(patch) => {
          setDialog(true);
          close();
          update(patch);
        }}
        onHeight={onHeight}
      />
      <main key={key}>
        {piece === 1 && <CheckoutPage mode={scenario as OfferMode} onStart={() => go(2, scenario === 'window' ? 'window' : 'hold')} />}

        {piece === 2 && (
          <>
            <CheckoutPage mode={scenario === 'window' ? 'window' : 'hold'} onStart={() => setDialog(true)} />
            {dialog && (
              <CreateDialog
                mode={scenario === 'window' ? 'window' : 'hold'}
                startOnCode={scenario === 'code'}
                gifts={gifts}
                onClose={() => setDialog(false)}
                onCreated={() => go(3, 'ready')}
              />
            )}
          </>
        )}

        {piece === 3 && (
          <>
            <CheckoutPage mode="hold" onStart={() => setDialog(true)} />
            {dialog && (
              <ShareDialog
                confirmFirst={scenario === 'confirmStop'}
                onClose={() => setDialog(false)}
                onToast={(title, text) => show({ tone: 'success', title, text })}
              />
            )}
          </>
        )}

        {piece === 4 && <PublicPage state={scenario as PublicState} sandbox={sandbox} onContribute={() => go(6)} />}

        {piece === 5 && (
          <PhoneFrame>
            <PublicPage phone state={scenario as PublicState} sandbox={sandbox} onContribute={() => go(6)} />
          </PhoneFrame>
        )}

        {piece === 6 && (
          <ContributePage
            scenario={scenario as ContribScenario}
            gifts={gifts}
            sandbox={sandbox}
            onBack={() => go(4, 'open')}
            onPaid={() => go(7, 'paid')}
          />
        )}

        {piece === 7 && <ThanksPage state={scenario as ThanksState} sandbox={sandbox} onBack={() => go(4, 'open')} onRetry={() => go(6, 'guestReady')} />}

        {piece === 8 &&
          (scenario === 'list' || scenario === 'empty' ? (
            <AccountFrame title={t.owner.listTitle} sub={t.owner.listSub}>
              <OwnerList empty={scenario === 'empty'} onOpen={() => go(8, 'detail')} />
            </AccountFrame>
          ) : (
            <AccountFrame title={t.owner.detailTitle} sub={t.owner.detailSub}>
              <OwnerDetail
                state={scenario as DetailState}
                gifts={gifts}
                onBookNow={() => go(9, 'up')}
                onCancelled={() => go(8, 'detailCancelled')}
                onToast={(title, text) => show({ tone: 'success', title, text })}
              />
            </AccountFrame>
          ))}

        {piece === 9 && (
          <>
            <AccountFrame title={t.owner.detailTitle} sub={t.owner.detailSub}>
              <OwnerDetail state="detailFunded" gifts={gifts} onBookNow={() => setDialog(true)} onCancelled={() => undefined} onToast={() => undefined} />
            </AccountFrame>
            {dialog && <PriceDialog direction={scenario === 'down' ? 'down' : 'up'} onClose={() => setDialog(false)} />}
          </>
        )}
      </main>
      <ToastHost toast={toast} onClose={close} />
    </div>
  );
}
