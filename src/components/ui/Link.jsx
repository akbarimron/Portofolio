import { onLinkClick } from '../../lib/router'

export default function Link({ to, children, onClick, ...rest }) {
  return (
    <a
      href={to}
      onClick={(e) => {
        onClick?.(e)
        onLinkClick(e)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}
