export default function Icon({ icon: Glyph, size = 18, ...rest }) {
  return <Glyph aria-hidden="true" {...rest} size={size} strokeWidth={1.75} />;
}
