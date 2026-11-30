import { InfoExplainer } from '@/components/info/info-explainer'
import { StageCarousel } from './components/stage-carousel'
import { cardSliderHeading, cardSliderStages } from './data/stages'

// Experiment: Card slider
// A row of title tabs with ONE card underneath whose contents change per tab.
// The white pill slides to the picked title and the card contents slide the
// same way, without the card ever changing height.
export default function CardSliderExperiment() {
  return (
    // TWEAK: py-16 is the space above and below the section.
    <main className="min-h-svh py-16">
      <StageCarousel heading={cardSliderHeading} label="Program stages" stages={cardSliderStages} />

      <InfoExplainer title="How the card slider is built">
        <p>
          <strong>The idea:</strong> a "stage carousel". Click a title (or the arrows, or use the arrow keys)
          and the white pill slides to it while the card below swaps its contents. Based on the
          stage-carousel kit from the zSpace.com POC.
        </p>
        <p>
          <strong>Built with:</strong> ui-sdk's <code>Tabs</code> (<code>@ui-sdk/react/tabs</code>), which is
          unstyled: it handles keyboard, screen-reader wiring and measuring, and Tailwind v4 does all the
          looks. The slides are plain CSS transitions (no GSAP needed). Chevrons are lucide icons.
        </p>
        <p>
          <strong>Key steps:</strong> an invisible copy of every stage sits in the card, so the card is always
          as tall as the tallest stage. The real panel sits on top in the same grid cell. ui-sdk writes the
          selected title's position into <code>--active-tab-*</code> CSS variables (the pill reads them) and
          says which way it moved with <code>data-activation-direction</code>. The arriving panel starts off
          to that side (<code>data-starting-style</code>) and the leaving one slides off the other side
          (<code>data-ending-style</code>), so the card contents travel the same way as the pill. The card's{' '}
          <code>overflow-hidden</code> clips them at its edge.
        </p>
        <p>
          <strong>On phones:</strong> the arrows hide and the title row scrolls sideways; ui-sdk scrolls the
          selected title into view.
        </p>
        <p>
          <strong>Values to tweak:</strong> the timing constants at the top of{' '}
          <code>components/stage-carousel.tsx</code> (slide speed, easing and distance),
          the colours in <code>components/stage-carousel.css</code> (mapped to the project's theme tokens),
          and the heading and stages in <code>data/stages.ts</code>.
        </p>
      </InfoExplainer>
    </main>
  )
}
