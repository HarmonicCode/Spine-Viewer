import { Spine } from 'pixi-spine';

export class Empire {
  [x: string]: any;
  private spine: Spine;
  private isVisible: boolean = false;
  private animationSpeed: number = 0.01;
  private lastAnimationName: string | null = null;
  private isPlaying: boolean = false;

  constructor(spineData: any) {
    this.spine = new Spine(spineData.spineData);
    this.spine.visible = false;
  }

  getSpine(): Spine {
    return this.spine;
  }

  play(animationName: string, loop: boolean = true): void {
    if (this.spine.state.hasAnimation(animationName)) {
      this.spine.state.setAnimation(0, animationName, loop);
      this.currentAnimation = animationName;
      this.lastAnimationName = animationName;
      this.spine.state.timeScale = this.animationSpeed;
      this.isPlaying = true;
    } else {
      console.warn(`Animation ${animationName} not found`);
    }
  }

  stop(): void {
    this.spine.state.clearTracks();
    this.isPlaying = false;
  }

  show(): void {
    this.spine.visible = true;
    this.isVisible = true;
  }

  hide(): void {
    this.spine.visible = false;
    this.isVisible = false;
    this.isPlaying = false;
  }

  resume(): void {
    if (this.lastAnimationName && !this.isPlaying) {
      this.play(this.lastAnimationName, true);
    }
  }

  isAnimationPlaying(): boolean {
    return this.isPlaying;
  }

  getLastAnimation(): string | null {
    return this.lastAnimationName;
  }

  resize(w: number, h: number): void {
    this.spine.scale.set(0.5);
    this.spine.position.set(w / 2.7, h / 2 + 200);
  }

  update(delta: number): void {
    if (this.isVisible) this.spine.update(delta);
  }

  setAnimationSpeed(speed: number): void {
    this.animationSpeed = Math.max(0, speed);
    if (this.spine.state) {
      this.spine.state.timeScale = this.animationSpeed;
    }
  }

  getAnimationSpeed(): number {
    return this.animationSpeed;
  }

  increaseAnimationSpeed(amount: number = 0.1): void {
    this.setAnimationSpeed(this.animationSpeed + amount);
  }

  decreaseAnimationSpeed(amount: number = 0.1): void {
    this.setAnimationSpeed(this.animationSpeed - amount);
  }

  resetAnimationSpeed(): void {
    this.setAnimationSpeed(0.5);
  }

  pauseAnimation(): void {
    if (this.spine.state) {
      this.spine.state.timeScale = 0;
      this.isPlaying = false;
    }
  }

  resumeAnimation(): void {
    if (this.spine.state) {
      this.spine.state.timeScale = this.animationSpeed;
      this.isPlaying = true;
    }
  }
}