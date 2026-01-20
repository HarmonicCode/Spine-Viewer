import { Spine } from 'pixi-spine';

export class DirectVariantAnimation {
  static play(variant: number, spine: Spine): string {
    const animationName = `${variant}`;
    if (spine.state.hasAnimation(animationName)) {
      spine.state.setAnimation(1, animationName, true);
      return animationName;
    }
    return '';
  }

  static isAvailable(variant: number, spine: Spine): boolean {
    return spine.state.hasAnimation(`${variant}`);
  }
}