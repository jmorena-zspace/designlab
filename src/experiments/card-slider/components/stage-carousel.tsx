/* StageCarousel: a section with a tinted band, a centred heading, a row of
   title tabs and ONE card whose contents change per stage.

   Started from the "stage-carousel-kit" (built for the zSpace.com POC), now
   built on ui-sdk's Tabs (@ui-sdk/react/tabs). ui-sdk handles the behaviour:
   arrow keys between titles, the tab/tabpanel wiring for screen readers,
   measuring the selected title for the sliding pill, scrolling the selected
   title into view on phones, and keeping the leaving panel around while it
   fades out. We only add the styles (ui-sdk ships unstyled).

   Behaviour worth keeping if you edit it (each one fixed a real problem):
   - The card never changes height. An invisible copy of EVERY stage sits in
     the card (the "sizers"), so the card is always as tall as the tallest one.
     The real panels sit on top of them in the same grid cell.
   - The contents SLIDE the same way the pill moves: pick a title to the right
     and the new stage comes in from the right while the old one leaves to the
     left. The card clips them (overflow-hidden), so they never overlap.
   - The white pill + pointer is one element (TabsIndicator) that slides.
   - The chevrons are a second way through and wrap around at both ends.
   - No autoplay: a carousel that moves on its own needs a pause control
     (WCAG 2.2.2). */

import { useState, type ReactNode } from 'react'
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from 'cn'
import './stage-carousel.css'

// TWEAK: how long the card contents take to slide (duration-750 = 750ms) and
// the easing curve. ease-in-out starts gently, speeds up in the middle and
// settles gently. Try ease-out for a snappier start, or a longer duration
// (duration-1000) for an even calmer slide.
const stageSlideTimingClasses = 'duration-750 ease-in-out'

// The slide itself. ui-sdk tells us which way the pill moved with
// data-activation-direction ("right" when you pick a title further along,
// "left" when you go back), and marks the panels:
//   data-starting-style = the ARRIVING panel's first frame → start it off to that side
//   data-ending-style   = the LEAVING panel → send it off the opposite side
// So the contents always travel the same way as the pill.
// TWEAK: [110%] = slide a bit more than the stage's own width, so it fully
// clears the card's padding and no sliver shows at the edge. Try [25%] (in all
// four lines) for a shorter nudge, ideally with opacity-0 added too.
const stageSlideClasses = cn(
  'data-starting-style:data-[activation-direction=right]:translate-x-[110%]',
  'data-starting-style:data-[activation-direction=left]:-translate-x-[110%]',
  'data-ending-style:data-[activation-direction=right]:-translate-x-[110%]',
  'data-ending-style:data-[activation-direction=left]:translate-x-[110%]',
)
// The white pill slides between titles with the SAME timing as the card
// contents, so both arrive together. Change stageSlideTimingClasses above to
// adjust both at once.
const pillSlideClasses = cn('transition-[left,width]', stageSlideTimingClasses)

// The stage layout inside the card: 40% copy / 60% picture from lg screens,
// stacked below that. Shared by the invisible sizers and the real panels so
// both are exactly the same size. col-start-1 row-start-1 = all in ONE cell.
const stageLayoutClasses =
  'col-start-1 row-start-1 grid items-center gap-8 lg:grid-cols-[40fr_60fr] lg:gap-10 xl:gap-12'

export interface Stage {
  /** Shown on the tab AND as the card's heading. Keep it short (1–2 words). */
  title: string
  body?: string
  /** Optional small line under the body. */
  note?: string
  /** Anything visual: an <img>, a video. It's laid into a 4:3 box, so give it
   *  `h-full w-full object-cover`. Left out → a grey placeholder box. */
  media?: ReactNode
}

export interface StageCarouselProps {
  heading?: string
  subheading?: string
  stages: Stage[]
  /** Accessible name for the tab row, e.g. "Program stages". */
  label?: string
  className?: string
}

export function StageCarousel({ heading, subheading, stages, label = 'Stages', className }: StageCarouselProps) {
  // Which stage is showing. ui-sdk tab values are strings, so we use the
  // stage's position as text: "0", "1", "2"…
  const [activeValue, setActiveValue] = useState('0')

  // The chevrons move one step forward/back and wrap around at both ends.
  function step(direction: number) {
    const nextIndex = (Number(activeValue) + direction + stages.length) % stages.length
    setActiveValue(String(nextIndex))
  }

  if (!stages.length) return null

  return (
    <section data-stage-carousel className={className}>
      {/* The band. Inset from the page edge with big rounded corners. */}
      <div className="mx-2 rounded-[40px] bg-(--sc-band) px-4 py-16 md:mx-4 md:px-10 md:py-28">
        <div className="mx-auto flex max-w-[70rem] flex-col gap-10 md:gap-16">
          {(heading || subheading) && (
            <div className="mx-auto flex max-w-3xl flex-col gap-3 text-center">
              {heading && (
                <h2 className="font-(family-name:--sc-heading-font) text-3xl leading-tight font-medium text-balance text-(--sc-heading) md:text-5xl md:leading-[1.1]">
                  {heading}
                </h2>
              )}
              {subheading && <p className="text-base text-(--sc-muted)">{subheading}</p>}
            </div>
          )}

          {/* Controlled tabs: we own `activeValue` so the chevrons can change it too. */}
          <Tabs value={activeValue} onValueChange={(nextValue) => nextValue && setActiveValue(nextValue)}>
            <div className="flex items-center justify-center gap-2 md:gap-3">
              <ArrowButton direction="prev" onClick={() => step(-1)} />

              <TabsList
                aria-label={label}
                /* pb-4 leaves room for the pointer, and px-1 pt-1 for the focus
                   ring; the scroll box would otherwise clip them. */
                className="relative flex max-w-full items-center justify-start gap-2 overflow-x-auto overflow-y-hidden px-1 pt-1 pb-4 [scrollbar-width:none] sm:justify-center md:gap-3"
              >
                {stages.map((stage, index) => (
                  <TabsTab
                    key={`${stage.title}-${index}`}
                    value={String(index)}
                    /* Unselected titles keep a faint fill; the selected one
                       goes clear and lets the sliding pill show through. */
                    className="relative z-1 flex-none cursor-pointer rounded-full bg-(--sc-card)/50 px-4 py-2 text-sm font-medium whitespace-nowrap text-(--sc-muted) transition-colors duration-300 outline-none hover:bg-(--sc-card)/80 focus-visible:ring-2 focus-visible:ring-(--sc-ring) data-selected:bg-transparent data-selected:text-(--sc-text) md:px-5 md:text-base"
                  >
                    {stage.title}
                  </TabsTab>
                ))}

                {/* The sliding pill + pointer, under the titles. ui-sdk writes the
                    selected title's position into --active-tab-* variables; the
                    pill reads them and the transition animates the move. On the
                    very first placement (activation-direction "none") it jumps
                    instead of sliding in from the corner.
                    Shadow: drop-shadow, not shadow. A box shadow only follows the
                    pill's own rounded box, so the pointer had none. A drop-shadow
                    follows the outline of everything drawn, pill AND pointer, so
                    they cast one shadow as one shape.
                    TWEAK: drop-shadow-sm → drop-shadow-md for a stronger shadow. */}
                <TabsIndicator
                  aria-hidden
                  className={cn(
                    'pointer-events-none absolute top-(--active-tab-top) left-(--active-tab-left) z-0 h-(--active-tab-height) w-(--active-tab-width) rounded-full bg-(--sc-card) drop-shadow-sm',
                    pillSlideClasses,
                    'data-[activation-direction=none]:transition-none motion-reduce:transition-none',
                  )}
                >
                  {/* The pointer: a small square turned 45°, half hidden under the pill. */}
                  <span className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 rounded-[2px] bg-(--sc-card)" />
                </TabsIndicator>
              </TabsList>

              <ArrowButton direction="next" onClick={() => step(1)} />
            </div>

            {/* The card. Everything inside sits in the same grid cell.
                overflow-hidden clips the stages at the card's edge as they slide. */}
            <div className="mt-1 grid overflow-hidden rounded-2xl bg-(--sc-card) p-6 md:mt-2 md:rounded-[60px] md:p-10 lg:p-4 lg:pl-10">
              {/* Sizers: an invisible copy of every stage. They're never seen or
                  read out; they just hold the card open to the tallest stage. */}
              {stages.map((stage, index) => (
                <div key={`sizer-${stage.title}-${index}`} aria-hidden inert className={cn(stageLayoutClasses, 'invisible')}>
                  <StageContent stage={stage} />
                </div>
              ))}

              {/* The real panels. ui-sdk only keeps the selected one in the page,
                  plus the leaving one until its slide-out finishes. Both move at
                  the same time, side by side, like a strip of cards. */}
              {stages.map((stage, index) => (
                <TabsPanel
                  key={`${stage.title}-${index}`}
                  value={String(index)}
                  className={cn(
                    stageLayoutClasses,
                    'transition-transform motion-reduce:transition-none',
                    stageSlideTimingClasses,
                    stageSlideClasses,
                  )}
                >
                  <StageContent stage={stage} />
                </TabsPanel>
              ))}
            </div>
          </Tabs>
        </div>
      </div>
    </section>
  )
}

// One stage's contents: heading, text and picture box.
function StageContent({ stage }: { stage: Stage }) {
  return (
    <>
      <div className="min-w-0">
        <h3 className="font-(family-name:--sc-heading-font) text-2xl leading-tight font-medium text-balance text-(--sc-text) md:text-3xl md:leading-none">
          {stage.title}
        </h3>
        {stage.body && <p className="mt-4 text-base text-(--sc-muted)">{stage.body}</p>}
        {stage.note && <p className="mt-4 text-sm text-(--sc-subtle)">{stage.note}</p>}
      </div>
      {/* The picture box. Grey placeholder until a stage has `media`. */}
      <div className="aspect-4/3 w-full min-w-0 overflow-hidden rounded-[24px] bg-(--sc-placeholder) md:rounded-[36px]">
        {stage.media}
      </div>
    </>
  )
}

// The round chevron buttons either side of the titles.
function ArrowButton({ direction, onClick }: { direction: 'prev' | 'next'; onClick: () => void }) {
  const Icon = direction === 'prev' ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      aria-label={direction === 'prev' ? 'Previous stage' : 'Next stage'}
      onClick={onClick}
      /* Hidden on phones, where the title row scrolls instead. -mt-3 offsets
         the row's uneven padding (pt-1 vs pb-4) so the arrows line up with the titles. */
      className="-mt-3 hidden size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-(--sc-muted) transition-colors outline-none hover:bg-(--sc-card)/60 hover:text-(--sc-text) focus-visible:ring-2 focus-visible:ring-(--sc-ring) sm:inline-flex"
    >
      <Icon aria-hidden className="size-4" />
    </button>
  )
}
