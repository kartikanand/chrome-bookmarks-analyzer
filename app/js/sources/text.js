// Source: free text, such as one URL per line.

function trimPunctuation(token) {
  let out = token.replace(/^[<("']+/, '').replace(/[>"',;]+$/, '');
  // Keep the ")" in ".../Foo_(bar)" but drop one that only wraps the URL.
  while (out.endsWith(')') && out.split(')').length > out.split('(').length) {
    out = out.slice(0, -1);
  }
  return out;
}

export function fromText(text) {
  return text
    .split(/\s+/)
    .map(trimPunctuation)
    .filter(Boolean)
    .map((url) => ({ url }));
}
