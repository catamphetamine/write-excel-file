export default function getXlsxColorForHexColor(color) {
  if (color[0] !== '#') {
    throw new Error(`Color must start with "#": ${color}`)
  }
  return `FF${color.slice('#'.length).toUpperCase()}`
}
