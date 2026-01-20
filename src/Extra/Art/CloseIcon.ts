import { Container, Sprite, Texture, } from "pixi.js";

export class CloseIcon extends Container {
  private CloseIcon: Sprite;

  constructor() {
    super();
    
    this.CloseIcon = new Sprite(Texture.EMPTY);
    this.addChild(this.CloseIcon);
    
    
        
    this.visible = false;
  }

  setTexture(texture: Texture): void {
    this.CloseIcon.texture = texture;
    
  }

  show(): void {
    this.visible = true;
  }

  hide(): void {
    this.visible = false;
  }

  hasTexture(): boolean {
    return this.CloseIcon.texture !== Texture.EMPTY;
  }
}