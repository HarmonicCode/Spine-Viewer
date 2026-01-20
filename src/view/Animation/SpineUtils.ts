export function getAllSpineAnimations(spineData: any): string[] {
  return spineData.spineData.animations.map((a: any) => a.name);
}
