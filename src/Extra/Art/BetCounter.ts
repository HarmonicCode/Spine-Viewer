import { Container, Sprite, Texture, } from "pixi.js";

export class BetCounter extends Container {
  private betContainer: Sprite;

  constructor() {
    super();
    
    this.betContainer = new Sprite(Texture.EMPTY);
    this.addChild(this.betContainer);
    
    
        
    this.visible = false;
  }

  setTexture(texture: Texture): void {
    this.betContainer.texture = texture;
    
  }

  show(): void {
    this.visible = true;
  }

  hide(): void {
    this.visible = false;
  }

  hasTexture(): boolean {
    return this.betContainer.texture !== Texture.EMPTY;
  }
}