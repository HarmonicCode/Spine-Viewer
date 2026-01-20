import { Spine } from 'pixi-spine';

export class Scatter2Animation {
  static play(spine: Spine): string {
    const animationName = 'Bounce_Popup/Scatter_2';
    if (spine.state.hasAnimation(animationName)) {
      spine.state.setAnimation(1, animationName, true);
      return animationName;
    }
    return '';
  }

  static isAvailable(spine: Spine): boolean {
    return spine.state.hasAnimation('Bounce_Popup/Scatter_2');
  }
}