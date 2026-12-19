/**
 * Every part of the blog kit in one MDX source, rendered by `/dev/blog-kit`
 * through the real post pipeline. A visual check for Shashwat, and the render
 * sheet for the `blog-kit` skill.
 */
export const SPECIMEN = `
A paragraph of body text, with \`inline code\` and a **strong** claim, to set the measure. Figures below are numbered in page order; the code fence takes no number.

\`\`\`ts title="lib/nudges/dismiss.ts"
export function dismiss(id: string, days: number) {
  return { id, quietUntil: Date.now() + days * 86_400_000 };
}
\`\`\`

## Flow

<Flow title="How an event becomes a nudge" caption="Only one step decides anything; the rest move data.">
  <Step label="Receive" note="The raw event, as the backend sends it." fails="retries on a 5xx" />
  <Step label="Dedupe" note="One per account and day." accent />
  <Step label="Pace" note="Quiet window, daily cap." />
  <Step label="Send" copies="email, in-app" note="Every channel the account has turned on." />
</Flow>

<Flow title="The assistant answers a question or sends an email" caption="One route decides. Only the email lane can cost me anything, so it carries every check.">
  <Step label="/api/chat" note="Every message hits one route, which decides what you are asking for." />
  <Lane label="a question">
    <Step label="Gemini" note="Answers from the site's memory file." />
    <Step label="stream" note="Tokens come back over Server-Sent Events." />
  </Lane>
  <Lane label="an email">
    <Step label="collect" note="Address, subject, message, one at a time." />
    <Step label="validate" note="Each field, before it is accepted." fails="asks for that field again" />
    <Step label="preview" note="Shows exactly what will be sent." />
    <Step label="rate check" note="Three an hour, per sender and per session." fails="says when to try again" />
    <Step label="send" note="NodeMailer, only after you confirm." accent />
  </Lane>
</Flow>

<Flow title="A cached read" caption="Both lanes end in the same answer, so they join.">
  <Step label="request" note="A page asks for the active nudges." />
  <Lane label="hit">
    <Step label="read cache" note="Fresh for a minute." />
  </Lane>
  <Lane label="miss">
    <Step label="fetch origin" note="Asks the backend." />
    <Step label="write cache" note="Keeps it for the next page." />
  </Lane>
  <Step label="respond" note="The same list either way." />
</Flow>

## Sequence

<Sequence title="One page load asks for the active nudges" caption="The browser asks once per page; the backend does all the filtering." actors="Browser, Backend">
  <Message from="Browser" to="Backend" label="GET /nudges/active" />
  <Work on="Backend" label="read the account" note="plan, credits, milestones" />
  <Work on="Backend" label="who qualifies?" />
  <Work on="Backend" label="drop the dead ones" note="finished / capped / in quiet period" />
  <Work on="Backend" label="pacing" note="quiet window? daily cap?" />
  <Work on="Backend" label="sort by priority" accent />
  <Message from="Backend" to="Browser" label="[ { id, pattern, placement, routes, content } ]" dashed />
  <Work on="Browser" label="keep the ones whose routes match this page" note="one per slot, highest priority wins" />
  <Message from="Browser" to="Backend" label="POST /nudges/:id/view" note="count + 1, stop at the limit" />
  <Message from="Browser" to="Backend" label="POST /nudges/:id/dismiss" note="quiet until now + N days" />
</Sequence>

## Grid

<Grid title="Twelve of 48 sends were nudges" caption="A quarter of the sends came from nudges." total="48" highlight="12" label="sends" />

## Bars

<Bars title="Time to first nudge, before and after" caption="Moving the filter to the backend cut the wait by nine tenths." unit="ms">
  <Bar label="Before" value="1840" />
  <Bar label="After" value="210" accent />
</Bars>

## Hand-drawn

<Figure caption="A one-off drawing sits in the same frame.">
  <svg viewBox="0 0 592 60" role="img" aria-label="A single accent line" className="fig-svg">
    <line x1="10" y1="30" x2="582" y2="30" className="fig-accent" />
  </svg>
</Figure>

## Nudge playground

<NudgePlayground caption="Shape and place change with every nudge. How easy it is to say no does not." />

## Media

<Still src="/blogs/portraits/crowd-shashwa7.webp" alt="A grid of generated portraits" width="1800" height="1094" caption="A still takes the image counter, not the figure one." />

Loop and Demo are not shown: there is no short clip with a matching poster in \`public/\` yet.
`;
