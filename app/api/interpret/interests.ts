// Nearest-neighbour classifier over character trigrams. The examples are
// the training set. Normalized cosine similarity lets unseen inflections
// match without mapping every word in a request to a travel preference.
const samples = {
  Beach:
    "beach beaches seaside ocean shore coastal sand sunbathing surfing swimming snorkeling tropical islands scuba waves coastline resorts",
  Nature:
    "nature wildlife hike hiking hikes outdoors mountains trekking trails forest camping waterfalls parks wilderness kayaking climbing adventure skiing cycling gardens",
  Food: "food foodie gastronomy cuisine dining eat restaurants wine culinary eating dishes cafes markets tasting cooking streetfood delicious wineries bakeries",
  Culture:
    "culture history historic architecture museum museums galleries sightseeing landmarks temples art heritage music festivals theatre ruins castles monuments archaeology",
};
export type Interest = keyof typeof samples;
export const labels = Object.keys(samples) as Interest[];
function grams(word: string) {
  const padded = "^" + word + "$";
  return new Set(
    Array.from({ length: word.length }, (_, i) => padded.slice(i, i + 3)),
  );
}
const training = labels.flatMap((label) =>
  samples[label].split(" ").map((word) => ({ label, features: grams(word) })),
);
function predict(word: string) {
  if (word.length < 3) return;
  const input = grams(word);
  let best = 0.71,
    match: Interest | undefined;
  for (const { label, features } of training) {
    let count = 0;
    for (const gram of input) if (features.has(gram)) count++;
    const score = count / Math.sqrt(input.size * features.size);
    if (score > best) {
      best = score;
      match = label;
    }
  }
  return match;
}
export function classify(text: string) {
  const include = new Set<Interest>(),
    exclude = new Set<Interest>();
  let negative = false;
  for (const word of text.toLowerCase().match(/[a-z']+|[,;.]/g) ?? []) {
    if (
      [
        "no",
        "without",
        "don't",
        "avoid",
        "not",
        "skip",
        "dislike",
        "hate",
      ].includes(word)
    )
      negative = true;
    if (
      [
        ",",
        ";",
        ".",
        "but",
        "just",
        "only",
        "instead",
        "love",
        "prefer",
        "want",
        "with",
      ].includes(word)
    )
      negative = false;
    const label = predict(word);
    if (label) (negative ? exclude : include).add(label);
  }
  return {
    include: [...include].filter((t) => !exclude.has(t)),
    exclude: [...exclude],
  };
}
