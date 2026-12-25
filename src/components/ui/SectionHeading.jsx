import Heavy from './Heavy'

// Title only. No numbering or eyebrow: the section name is the heading itself.
export default function SectionHeading({ title, as = 'h2', progress, className = '' }) {
  return <Heavy as={as} text={title} progress={progress} className={`text-[clamp(2.5rem,6.4vw,5.6rem)] leading-[0.95] tracking-[-0.035em] ${className}`} />
}
