/**
 * v4-quiet-autosave (Concept C): saving is a status beside the steps, a saved booking leaves without a dialog and
 * shows an undo toast, changes on resume are marked where they live and the approval is the main button.
 * A storyboard: the bar on top picks the piece and its scenario; each piece sits in its page, drawn in the current
 * site look.
 */
import { useCallback, useState, type CSSProperties } from 'react';
import { useStory, StoryBar } from './parts/storyboard';
import { BannerPiece, ChangesPiece, CheckingPiece, GonePiece, LeavePiece, ListPiece, SavePiece } from './parts/pieces';
import { useText } from './parts/data';

export default function Page() {
  const [story, update] = useStory();
  const { lang } = useText();
  const [barHeight, setBarHeight] = useState(0);
  const onHeight = useCallback((px: number) => setBarHeight(px), []);
  const key = `${story.piece}-${story.scenario}-${story.options.join('')}-${story.replay}-${lang}`;
  const { piece, scenario, options } = story;

  return (
    <div className="bg-background text-foreground min-h-dvh" style={{ '--sb-h': `${barHeight}px` } as CSSProperties}>
      <StoryBar story={story} update={update} onHeight={onHeight} />
      <main key={key}>
        {piece === 1 && <LeavePiece scenario={scenario} options={options} />}
        {piece === 2 && <SavePiece scenario={scenario} />}
        {piece === 3 && <CheckingPiece scenario={scenario} />}
        {piece === 4 && <ChangesPiece scenario={scenario} />}
        {piece === 5 && <GonePiece />}
        {piece === 6 && <ListPiece scenario={scenario} />}
        {piece === 7 && <BannerPiece scenario={scenario} />}
      </main>
    </div>
  );
}
