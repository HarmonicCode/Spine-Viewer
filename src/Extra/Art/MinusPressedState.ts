import { Container, Sprite, Texture } from "pixi.js";

export class MinusPressedState extends Container {
  private sprite: Sprite;

  constructor() {
    super();
    
    this.sprite = new Sprite(Texture.EMPTY);
    this.addChild(this.sprite);
    
    this.visible = false;
  }

  setTexture(texture: Texture): void {
    this.sprite.texture = texture;
  }

  show(): void {
    this.visible = true;
  }

  hide(): void {
    this.visible = false;
  }

  hasTexture(): boolean {
    return this.sprite.texture !== Texture.EMPTY;
  }
}