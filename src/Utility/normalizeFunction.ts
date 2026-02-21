export function normalize(text: string): string {
  return text.toLowerCase().trim();
}

export function tokenize(text: string): string[]{
    return normalize(text).split(/\W+/).filter(Boolean);
}


export function jaccardSimilarity(a: string[], b: string[]) : number {
    const setA = new Set(a);
    const setB = new Set(b);

    const intersection =  [...setA].filter(x => setB.has(x));
    const union = new Set([...setA, ...setB]);

    return union.size === 0 ? 0 : intersection.length/union.size;

}