import { Assets, Texture, settings, SCALE_MODES } from "pixi.js";
import { TextureAtlas } from "pixi-spine";

export interface SpineData {
  _frameKeys: any;
  textures: any;
  spineAtlas: TextureAtlas;
  spineData: any;
}

export interface LoadedAssets {
  empireSpineData: SpineData;
}

export class AssetsLoader {
  private static readonly additionalAssets: string[] = [
    "/assets/ANIMATION/Game_Animation.json",
  ];

  private static isInitialized = false;

  private static initialize(): void {
    if (!this.isInitialized) {
      settings.SCALE_MODE = SCALE_MODES.LINEAR;
      if (settings.RENDER_OPTIONS) {
        settings.RENDER_OPTIONS.antialias = true;
      }
      this.isInitialized = true;
    }
  }

  public static async loadArtFolder(): Promise<{ name: string; texture: Texture }[]> {
    const modules = import.meta.glob('/public/assets/**/*.{png,jpg,jpeg,webp,gif}', { eager: false });
    const result: { name: string; texture: Texture }[] = [];


    for (const path in modules) {
      const cleanPath = path.replace('/public', '');
      
      try {
        const texture = await Assets.load(cleanPath);
        
        const relativePath = cleanPath.replace('/assets/', '');
        
        result.push({ 
          name: relativePath, 
          texture 
        });
        
      } catch (error) {
      }
    }

    return result;
  }

  public static async load(): Promise<LoadedAssets> {
    this.initialize();
    await Assets.load(this.additionalAssets);

    const empireSpineData = Assets.cache.get(
      "/assets/ANIMATION/Game_Animation.json"
    ) as SpineData;

    return { empireSpineData };
  }
}