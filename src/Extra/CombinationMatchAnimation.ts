import { Spine } from 'pixi-spine';

export class CombinationMatchAnimation {
  static play(spine: Spine): string {
    const animationName = 'Combination_Match/A_Combination_2';
    if (spine.state.hasAnimation(animationName)) {
      spine.state.setAnimation(1, animationName, true);
      return animationName;
    }
    return '';
  }

  static isAvailable(spine: Spine): boolean {
    return spine.state.hasAnimation('Combination_Match/A_Combination_2');
  }
}