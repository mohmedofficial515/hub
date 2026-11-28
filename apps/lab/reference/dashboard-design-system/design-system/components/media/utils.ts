/**
 * @file Sample photo generator for media demos: inline SVG gradient images as data URIs
 *
 */

export const photo = (label: string, from: string, to: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>` +
      `</linearGradient></defs><rect width="640" height="420" fill="url(#g)"/>` +
      `<text x="50%" y="50%" fill="white" font-size="30" font-family="sans-serif" ` +
      `text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`,
  );
