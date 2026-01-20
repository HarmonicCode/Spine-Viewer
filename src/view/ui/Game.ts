import { Container, Sprite, Texture } from 'pixi.js';
import { Empire } from '../Animation/Empire';

export class Game extends Container {
  private background: Sprite;
  private empire: Empire | null = null;
  private preview?: Sprite;

  constructor() {
    super();
    this.background = new Sprite();
    this.addChild(this.background);
  }

  public showImage(texture: Texture) {
    if (this.preview) {
      this.removeChild(this.preview);
      this.preview.destroy();
    }

    this.preview = new Sprite(texture);
    this.preview.anchor.set(0.5);
    this.addChild(this.preview);

    this.preview.x = window.innerWidth / 2.5;
    this.preview.y = window.innerHeight / 2;

    const scale = Math.min(
      window.innerWidth / texture.width,
      window.innerHeight / texture.height
    ) * 0.5;

    this.preview.scale.set(scale);
  }

  public hideImage(): void {
    if (this.preview) {
      this.removeChild(this.preview);
      this.preview.destroy();
      this.preview = undefined;
    }
  }

  setup(bgTexture: Texture, empireSpineData: any): void {
    this.background.texture = bgTexture;
    this.background.width = this.background.texture.width;
    this.background.height = this.background.texture.height;
    
    this.empire = new Empire(empireSpineData);
    this.addChild(this.empire.getSpine());
    this.resize(window.innerWidth, window.innerHeight);
  }

  getEmpire(): Empire | null {
    return this.empire;
  }

  hideEmpire(): void {
    if (this.empire) {
      this.empire.hide();
    }
  }

  showEmpire(): void {
    if (this.empire) {
      this.empire.show();
    }
  }

  resize(width: number, height: number): void {
    const scaleX = width / this.background.texture.width;
    const scaleY = height / this.background.texture.height;
    const scale = Math.max(scaleX, scaleY);
    
    this.background.width = this.background.texture.width * scale;
    this.background.height = this.background.texture.height * scale;
    this.background.position.set(
      (width - this.background.width) / 2,
      (height - this.background.height) / 2
    );
    
    if (this.empire) {
      this.empire.resize(width, height);
    }

    if (this.preview) {
      this.preview.x = width / 2;
      this.preview.y = height / 2;
      
      const texture = this.preview.texture;
      const previewScale = Math.min(
        width / texture.width,
        height / texture.height
      ) * 0.5;
      this.preview.scale.set(previewScale);
    }
  }

  update(delta: number): void {
    if (this.empire) {
      this.empire.update(delta);
    }
  }
}