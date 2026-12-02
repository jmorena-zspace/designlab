import { InfoExplainer } from '@/components/info/info-explainer'
import { StageCarousel } from './components/stage-carousel'
import { cardSliderHeading, cardSliderStages } from './data/stages'

// Experiment: Card slider
// A row of title tabs with ONE card underneath whose contents change per tab.
// Scrolling the page steps the card sideways from stage to stage (GSAP
// ScrollTrigger), each stage a fixed anchor, and the white pill follows.
export default function CardSliderExperiment() {
  return (
    // TWEAK: py-16 is the space above and below the section.
    <main className="min-h-svh py-16">
      <StageCarousel heading={cardSliderHeading} label="Program stages" stages={cardSliderStages} />

      <InfoExplainer title="How the card slider is built">
        <p>
          <strong>The idea:</strong> a "stage carousel" driven by scrolling. When the section reaches the
          screen it stays put, and scrolling down moves the card sideways through the stages. Each stage is a
          fixed anchor (about a third of a screen of scrolling apart): the card never rests halfway, it slides a whole stage
          at a time. Then the page carries on. Clicking a title, the arrows or using the arrow
          keys scrolls the page to that stage. Based on the stage-carousel kit from the zSpace.com POC.
        </p>
        <p>
          <strong>Built with:</strong> GSAP's <code>ScrollTrigger</code> plugin turns vertical scroll into the
          horizontal slide. ui-sdk's <code>Tabs</code> (<code>@ui-sdk/react/tabs</code>) handles the titles:
          keyboard, screen-reader wiring and measuring for the pill. A plain GSAP tween does each stage-to-stage
          slide. Tailwind v4 does all the looks, and the
          chevrons are lucide icons.
        </p>
        <p>
          <strong>Key steps:</strong> every stage sits side by side in one row (the "track") inside the card,
          which has <code>overflow-hidden</code> so only one shows. ScrollTrigger <code>pin</code>s the section
          and reports scroll progress (0 → 1). That's rounded to the nearest stage number; only when the number
          changes does a GSAP tween slide the track a whole card width (<code>xPercent: -100 × stage</code>).{' '}
          <code>snap</code> then settles the page scroll onto that stage's anchor. The stage number also picks the
          tab, and ui-sdk moves the pill there using the <code>--active-tab-*</code> CSS variables. ui-sdk normally removes
          unselected panels, so the tabs use <code>hiddenUntilFound</code> to keep them all in the page (and the
          browser's Find can jump to any stage).
        </p>
        <p>
          <strong>On phones:</strong> the arrows hide and the title row scrolls sideways; ui-sdk scrolls the
          selected title into view.
        </p>
        <p>
          <strong>Values to tweak:</strong> at the top of <code>components/stage-carousel.tsx</code>:{' '}
          <code>scrollScreensPerStage</code> (how much scrolling per stage), <code>stageSlideDuration</code> and{' '}
          <code>stageSlideEase</code> (the card's slide), <code>snapSettings</code> (how the scroll settles on an
          anchor) and the pill's slide speed. The colours
          are in <code>components/stage-carousel.css</code>, and the heading and stages in{' '}
          <code>data/stages.ts</code>.
        </p>
      </InfoExplainer>
    </main>
  )
}
