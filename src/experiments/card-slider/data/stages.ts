import type { Stage } from '../components/stage-carousel'

// This experiment's own little "database": one entry per tab.
// TWEAK: add, remove or reorder stages here; the tabs and card follow.
// To add a picture, give a stage `media`, e.g.
//   media: <img src="/images/foundations.jpg" alt="…" className="h-full w-full object-cover" />
// (that needs this file renamed to stages.tsx, since it would contain JSX).
export const cardSliderHeading = 'How the program builds'

export const cardSliderStages: Stage[] = [
  {
    title: 'Foundations',
    body: 'It starts at the engine. Learners take it down to the block and work out why one valvetrain design differs from another.',
  },
  {
    title: 'Systems',
    body: 'From there, the parts come together as systems. Learners follow power through the drivetrain and the EV powertrain, and see how each one behaves and how it fails.',
  },
  {
    title: 'Practice',
    body: 'Scheduled maintenance, taken one step at a time. Learners work through each sub-step by name and can run the job again as often as they need, because a mistake here costs nothing.',
  },
  {
    title: 'Judgment',
    body: "Here the learner makes the call. Fault-finding and inspection tasks stay guided, and each one ends with a decision that's theirs to make.",
  },
]
