const colorValues: Record<string, string> = {
  beige: "#cdbda3",
  black: "#242424",
  blue: "#527ca4",
  charcoal: "#4b4b4b",
  chocolate: "#604639",
  cream: "#e9e1d2",
  "dusty blue": "#8299aa",
  "faded black": "#51514e",
  "forest green": "#365846",
  green: "#4e704e",
  grey: "#8a8a86",
  olive: "#687052",
  mocha: "#765b4a",
  navy: "#293c50",
  red: "#a84d46",
  sand: "#cbb89a",
  stone: "#96948b",
  "stone grey": "#858783",
  "sky blue": "#98b6c8",
  "vintage brown": "#795b49",
  white: "#f4f2ec",
};

export function getColorValue(color: string) {
  return colorValues[color.toLowerCase()] ?? "#777777";
}
