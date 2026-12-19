import Figure from "./Figure";
import Playground from "./nudge/LazyPlayground";

/**
 * Six kinds of nudge in one plain pretend app, one at a time, framed like a
 * drawn figure (the grey shell, the white card holding the window, a
 * numbered caption); the player that steps through them sits on the shell
 * under the card, where a drawn figure keeps its foot:
 *
 * <NudgePlayground caption="..." />
 *
 * Only the caption is the author's; the app, its copy and its motion are
 * fixed (`nudge/Playground.tsx`, loaded in its own chunk). The nudge post's
 * one interactive figure.
 */
export default function NudgePlayground({ caption }: { caption: string }) {
  return (
    <Figure caption={caption} where="<NudgePlayground>" bare>
      <div className="fig-shell">
        <Playground />
      </div>
    </Figure>
  );
}
