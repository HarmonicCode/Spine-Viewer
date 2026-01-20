import { Container, Sprite, Texture } from "pixi.js";

export class Pressed extends Container {
  private pressedSprite: Sprite;
  
  constructor() {
    super();
    this.pressedSprite = new Sprite(Texture.EMPTY);
    this.addChild(this.pressedSprite);
    this.visible = false;
  }

  setTexture(texture: Texture): void {
    this.pressedSprite.texture = texture;
  }

  show(): void {
    this.visible = true;
  }

  hide(): void {
    this.visible = false;
  }

  hasTexture(): boolean {
    return this.pressedSprite.texture !== Texture.EMPTY;
  }
}