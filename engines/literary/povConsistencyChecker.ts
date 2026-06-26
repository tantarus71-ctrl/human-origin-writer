export function checkPovConsistency(text: string) {
  const firstPerson = /(나는|내가|나의|우리)/.test(text);
  const thirdPerson = /(그는|그녀는|민수는|지은은|그들이)/.test(text);
  return firstPerson && thirdPerson ? 62 : 90;
}
