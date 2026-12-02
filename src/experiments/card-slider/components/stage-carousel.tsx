/* StageCarousel: a section with a tinted band, a centred heading, a row of
   title tabs and ONE card whose contents change per stage.

   Started from the "stage-carousel-kit" (built for the zSpace.com POC), now
   built on ui-sdk's Tabs (@ui-sdk/react/tabs) + GSAP's ScrollTrigger.
   ui-sdk handles the tab behaviour: arrow keys between titles, the
   tab/tabpanel wiring for screen readers, measuring the selected title for
   the sliding pill and scrolling it into view on phones. GSAP turns the
   page's VERTICAL scroll into the card's HORIZONTAL slide.

   How the scroll works:
   - When the section reaches the screen it's "pinned" (it stays put) while
     you keep scrolling. Every third of a screen of scrolling is one stage's
     "anchor".
     Then it un-pins and the page carries on.
   - The card never rests between stages: once your scroll crosses halfway to
     the next anchor, the card slides a whole stage over by itself, and the
     page scroll snaps onto that anchor.
   - The pill follows whichever stage is in view.
   - Clicking a title, a chevron or using the arrow keys scrolls the page to
     that stage's spot, so the scroll and the tabs never disagree.

   Behaviour worth keeping if you edit it:
   - All stages sit side by side in ONE row (the "track"), so the card is
     always as tall as the tallest stage and never changes height.
   - The chevrons wrap around at both ends.
   - No autoplay: nothing moves unless you scroll or click. */

import { useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from 'cn'
import './stage-carousel.css'

// ScrollTrigger is a GSAP plugin: it has to be registered once before use.
gsap.registerPlugin(ScrollTrigger, useGSAP)

// TWEAK: scrollScreensPerStage — how much scrolling moves the card on by one
// stage, in screen heights. 0.35 = about a third of a screen of scrolling per
// stage (a couple of mouse-wheel clicks). Lower (0.2) = even less scrolling,
// higher (1) = a full screen per stage.
const scrollScreensPerStage = 0.35

// TWEAK: how the card slides from one stage to the next. stageSlideDuration
// is in seconds (try 0.5 for snappier, 1 for calmer). The ease is a GSAP
// curve: power2.inOut starts and ends gently; try 'power3.inOut' for a
// stronger ease or 'power2.out' for a quick start.
const stageSlideDuration = 0.75
const stageSlideEase = 'power2.inOut'

// TWEAK: how the page scroll settles onto an anchor when you stop scrolling
// between two. delay = how long to wait after you stop (seconds), duration =
// how long the settle may take. directional: true settles in the direction
// you were scrolling, so a small nudge down still moves you to the next stage.
const snapSettings = {
  duration: { min: 0.2, max: 0.6 },
  delay: 0.05,
  ease: 'power1.inOut',
  directional: true,
}

// TWEAK: how the white pill slides between titles (duration-750 = 750ms).
const pillSlideClasses = 'transition-[left,width] duration-750 ease-in-out'

// The stage layout: 40% copy / 60% picture from lg screens, stacked below
// that. The padding lives on each stage (not on the card) so the stages fill
// the card edge to edge and slide out cleanly without peeking into a margin.
const stageLayoutClasses =
  'grid w-full shrink-0 items-center gap-8 p-6 md:p-10 lg:grid-cols-[40fr_60fr] lg:gap-10 lg:p-4 lg:pl-10 xl:gap-12'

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
  // stage's position as text: "0", "1", "2"… The SCROLL decides this value;
  // clicks just scroll the page and let the scroll update it.
  const [activeValue, setActiveValue] = useState('0')

  const sectionRef = useRef<HTMLElement>(null) // the part that gets pinned
  const trackRef = useRef<HTMLDivElement>(null) // the row of stages that slides
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null)

  const lastIndex = stages.length - 1

  // ---------- Scroll → stage anchors (GSAP ScrollTrigger) ----------
  // ScrollTrigger pins the section and reports how far through it you've
  // scrolled (progress 0 → 1). We round that to the NEAREST stage, and only
  // when that number changes do we slide the track, a whole stage at a time.
  // So the card is always sitting on an anchor, never halfway. useGSAP undoes
  // it all (pin, tweens) on unmount.
  useGSAP(
    () => {
      if (lastIndex < 1) return // one stage: nothing to slide

      let shownIndex = 0 // the stage the track is on (or heading to)

      const trigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        pin: true, // hold the section still while you scroll through the stages
        // Pin when the section's middle meets the screen's middle. If the
        // section is taller than the screen, pin at its top instead so
        // nothing gets cut off.
        start: () =>
          sectionRef.current && sectionRef.current.offsetHeight > window.innerHeight
            ? 'top top'
            : 'center center',
        end: () => `+=${window.innerHeight * scrollScreensPerStage * lastIndex}`,
        // Snap the PAGE scroll onto the anchors too, so the scrollbar and the
        // card agree once you stop.
        snap: { snapTo: 1 / lastIndex, ...snapSettings },
        invalidateOnRefresh: true, // re-measure when the window resizes
        onUpdate: (self) => {
          const nearestIndex = Math.round(self.progress * lastIndex)
          if (nearestIndex === shownIndex) return // still on the same anchor
          shownIndex = nearestIndex
          setActiveValue(String(nearestIndex)) // moves the pill
          // Slide the whole track to that stage. xPercent -100 = one card
          // width left. overwrite stops a half-finished slide if you scroll on.
          gsap.to(trackRef.current, {
            xPercent: -100 * nearestIndex,
            duration: stageSlideDuration,
            ease: stageSlideEase,
            overwrite: true,
          })
        },
      })
      scrollTriggerRef.current = trigger
    },
    { dependencies: [lastIndex], scope: sectionRef },
  )

  // Scroll the page to the spot where a given stage is centred in the card.
  // The ScrollTrigger above then slides the card and moves the pill.
  function scrollToStage(index: number) {
    const trigger = scrollTriggerRef.current
    if (!trigger) {
      setActiveValue(String(index)) // no scrolling set up (single stage)
      return
    }
    const stageScrollTop = trigger.start + (trigger.end - trigger.start) * (index / lastIndex)
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: stageScrollTop, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }

  // The chevrons move one step forward/back and wrap around at both ends.
  function step(direction: number) {
    scrollToStage((Number(activeValue) + direction + stages.length) % stages.length)
  }

  if (!stages.length) return null

  return (
    <section ref={sectionRef} data-stage-carousel className={className}>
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

          {/* Controlled tabs: picking a title doesn't switch it directly, it
              scrolls the page to that stage (see scrollToStage).
              hiddenUntilFound keeps every panel in the page (ui-sdk normally
              removes the unselected ones), because they all need to sit in the
              sliding strip. Bonus: the browser's Find (Cmd+F) can match text in
              any stage and jump to it. */}
          <Tabs
            value={activeValue}
            onValueChange={(nextValue) => nextValue && scrollToStage(Number(nextValue))}
            hiddenUntilFound
          >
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

            {/* The card: a window onto the track. overflow-hidden hides the
                stages that are off to the side. */}
            <div className="mt-1 overflow-hidden rounded-2xl bg-(--sc-card) md:mt-2 md:rounded-[60px]">
              {/* The track: every stage in one row, each one card wide. GSAP
                  slides this whole row left as you scroll. Flex rows stretch
                  to their tallest item, so the card height never changes. */}
              <div ref={trackRef} className="flex will-change-transform">
                {stages.map((stage, index) => (
                  <TabsPanel
                    key={`${stage.title}-${index}`}
                    value={String(index)}
                    /* ui-sdk marks unselected panels hidden="until-found", which
                       the browser draws as blank. [content-visibility:visible]
                       undoes that so the neighbouring stages show while they
                       slide past. */
                    className={cn(stageLayoutClasses, '[content-visibility:visible]')}
                  >
                    <StageContent stage={stage} />
                  </TabsPanel>
                ))}
              </div>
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
