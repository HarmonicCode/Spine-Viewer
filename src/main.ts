import { Application, Graphics, Container } from "pixi.js";
import { AssetsLoader } from "./hooks/AssetsLoader";
import { Game } from "./view/ui/Game";
import { SideContainer } from "./view/SideContainer";
import { AnimationContainer } from "./view/AnimationContainer";
import { ArtButton } from "./view/ui/Art";
import { AnimationButton } from "./view/ui/Animtion";
import { StartButton } from "./view/ui/StartButton";
import { StopButton } from "./view/ui/StopButton";
import { FinishButton } from "./view/ui/FinishButton";
import { ResetButton } from "./view/ui/ResetButton";
import { GameStateMachine } from "./core/GameStateMachine";
import { EventBus } from "./core/EventBus";
import { TimelineManager } from "./core/TimelineManager";
import { SpinTimeline } from "./core/timelines/SpinTimeline";
import { GameEvent, GameState } from "./core/types";
import { GameStateModel } from "./model/GameStateModel";
import { GameController } from "./controller/GameController";

class RedBorderContainer extends Container {
  private border: Graphics;
  
  constructor(width: number, height: number, borderThickness: number = 3) {
    super();
    
    this.border = new Graphics();
    this.border.lineStyle(borderThickness, 0xFF0000); 
    this.border.drawRect(0, 0, width, height);
    this.addChild(this.border);
  }
  
  resize(width: number, height: number): void {
    this.border.clear();
    this.border.lineStyle(3, 0xFF0000);
    this.border.drawRect(0, 0, width, height);
  }
}

(async () => {
  const app = new Application({
    resizeTo: window,
    backgroundColor: 0x08f0f8,
    antialias: true,
  });

  document.getElementById("pixi-container")!.appendChild(app.view as HTMLCanvasElement);

  const UIImages = await AssetsLoader.loadArtFolder();

  const assets = await AssetsLoader.load();

  const game = new Game();
  app.stage.addChild(game);

  game.setup(assets.bgTexture, assets.empireSpineData); 

  const redBorderContainer = new RedBorderContainer(1000, 400);
  redBorderContainer.position.set(150, 150);
  app.stage.addChild(redBorderContainer);


  const sideContainer = new SideContainer();
  sideContainer.hide();
  app.stage.addChild(sideContainer);

  UIImages.forEach(img => {
    sideContainer.addArtItem(img.texture, img.name);
  });

  const sideContainerBorder = new Graphics();
  sideContainer.addChildAt(sideContainerBorder, 0);

  window.addEventListener("navigate-to-file", (e: any) => {
    const fileName = e.detail.fileName;
    const fullPath = e.detail.fullPath;
    
    let found = UIImages.find(a => a.name.toLowerCase() === fullPath.toLowerCase());
    
    if (!found) {
      found = UIImages.find(a => {
        const imgName = a.name.split('/').pop()?.toLowerCase();
        return imgName === fileName.toLowerCase();
      });
    }
    
    if (found) {
      game.showImage(found.texture);
      
      if (!isSideContainerOpen) {
        sideContainer.show();
        isSideContainerOpen = true;
      }
      
      closeButton.visible = true;
    } else {
    }
  });

  const animationContainer = new AnimationContainer((animationName: string) => {
    const empire = game.getEmpire();
    if (empire) {
      empire.show();
      empire.play(animationName, true);
    }
  });
  animationContainer.hide();
  app.stage.addChild(animationContainer);

  // const animationContainerBorder = new Graphics();
  // animationContainer.addChildAt(animationContainerBorder, 0);

  const animationNames = assets.empireSpineData.spineData.animations.map((a: any) => a.name);
  animationContainer.setAnimations(animationNames);

  let isSideContainerOpen = false;
  let isAnimationContainerOpen = false;

  const eventBus = new EventBus();
  const stateMachine = new GameStateMachine(eventBus);
  const timelineManager = new TimelineManager();
  const gameStateModel = new GameStateModel();
  new GameController(stateMachine, eventBus, gameStateModel);

  const startButton = new StartButton(() => {
    const empire = game.getEmpire();
    if (empire) {
      empire.show();
      empire.play(animationNames[0], true);
    }
  });
  startButton.position.set(330, 600);
  startButton.visible = false;
  app.stage.addChild(startButton);

  const stopButton = new StopButton(() => {
    const empire = game.getEmpire();
    if (empire) empire.stop();
  });
  stopButton.position.set(530, 600);
  stopButton.visible = false;
  app.stage.addChild(stopButton);

   const finishButton = new FinishButton(() => {
    const empire = game.getEmpire();
    if (empire) empire.hide();
  });
  finishButton.position.set(730, 600);
  finishButton.visible = false;
  app.stage.addChild(finishButton);

  const resetButton = new ResetButton(() => {
    const empire = game.getEmpire();
    if (empire) {
      empire.stop();
      empire.play(animationNames[0], true);
      empire.show();
    }
  });
  resetButton.position.set(930, 600);
  resetButton.visible = false;
  app.stage.addChild(resetButton);

  const closeButton = new FinishButton(() => {
    console.log("Close clicked");

    // Agar animation mode open hai → sirf empire band karo
    if (isAnimationContainerOpen) {
      const empire = game.getEmpire();
      if (empire) {
        empire.stop();
        empire.hide();
      }
      return;
    }

    if (isSideContainerOpen) {
      game.hideImage();
      return;
    }

    stateMachine.setState(GameState.IDLE);
  });
  closeButton.position.set(530, 600);
  closeButton.visible = false;
  app.stage.addChild(closeButton);

  const artButton = new ArtButton(() => {
    if (stateMachine.getState() !== GameState.IDLE) return;

    if (isAnimationContainerOpen) {
      animationContainer.hide();
      isAnimationContainerOpen = false;
      
      startButton.visible = false;
      stopButton.visible = false;
      finishButton.visible = false;
      resetButton.visible = false;
      
      const empire = game.getEmpire();
      if (empire) empire.hide();
      
      closeButton.visible = true;
    }

    if (isSideContainerOpen) {
      sideContainer.hide();
      isSideContainerOpen = false;
      
      game.hideImage();
      
      startButton.visible = false;
      stopButton.visible = false;
      finishButton.visible = false;
      resetButton.visible = false;
    } else {
      sideContainer.show();
      isSideContainerOpen = true;
      
      closeButton.visible = true;
      
      startButton.visible = false;
      stopButton.visible = false;
      finishButton.visible = false;
      resetButton.visible = false;
      
      game.hideImage();
      if (UIImages.length > 0) {
        const firstImage = UIImages[0];
        game.showImage(firstImage.texture);
        closeButton.visible = true;
      }
    }
  });
  artButton.position.set(530, 50);
  app.stage.addChild(artButton);

  const animationButton = new AnimationButton(() => {
    if (stateMachine.getState() !== GameState.IDLE) return;

    if (isSideContainerOpen) {
      sideContainer.hide();
      isSideContainerOpen = false;
      
      game.hideImage();
      
      closeButton.visible = false;
    }

    if (isAnimationContainerOpen) {
      animationContainer.hide();
      animationContainer.hitArea = null;
      if (game.getEmpire()) game.getEmpire()!.hide();
      
      isAnimationContainerOpen = false;
      
      startButton.visible = false;
      stopButton.visible = false;
      finishButton.visible = false;
      resetButton.visible = false;
      
      const empire = game.getEmpire();
      if (empire) empire.hide();
      
      closeButton.visible = true;
    } else {
      animationContainer.show();
      isAnimationContainerOpen = true;
      
      game.showEmpire();
      
      startButton.visible = true;
      stopButton.visible = true;
      finishButton.visible = true;
      resetButton.visible = true;
      
      closeButton.visible = false;
      
      const empire = game.getEmpire();
      if (empire) {
        empire.show();
        empire.play(animationNames[0], true);
      }
    }
  });
  animationButton.position.set(330, 50);
  app.stage.addChild(animationButton);

  eventBus.on(GameEvent.SPIN_STARTED, () => {
    timelineManager.play(new SpinTimeline());
  });

  eventBus.on(GameEvent.RESULT_RECEIVED, () => {
    timelineManager.stopCurrent();
  });

  window.addEventListener("resize", () => {
    const w = app.screen.width;
    const h = app.screen.height;
    game.resize(w, h);
    sideContainer.resize(w, h);
    animationContainer.resize(w, h);
    redBorderContainer.resize(800, 600); 
    
    if (sideContainerBorder) {
      sideContainerBorder.clear();
      const sideBounds = sideContainer.getBounds();
      sideContainerBorder.lineStyle(3, 0xFF0000);
      sideContainerBorder.drawRect(sideBounds.x, sideBounds.y, sideBounds.width, sideBounds.height);
    }
    
    // if (animationContainerBorder) {
    //   animationContainerBorder.clear();
    //   const animBounds = animationContainer.getBounds();
    //   animationContainerBorder.lineStyle(3, 0xFF0000);
    //   animationContainerBorder.drawRect(animBounds.x, animBounds.y, animBounds.width, animBounds.height);
    // }
  });

  app.ticker.add((delta) => {
    game.update(delta);
  });

  animationContainer.resize(app.screen.width, app.screen.height);
  sideContainer.resize(app.screen.width, app.screen.height);
  
  const sideBounds = sideContainer.getBounds();
  sideContainerBorder.lineStyle(3, 0xFF0000);
  sideContainerBorder.drawRect(sideBounds.x, sideBounds.y, sideBounds.width, sideBounds.height);
  
  const animBounds = animationContainer.getBounds();
  // animationContainerBorder.lineStyle(3, 0xFF0000);
  // animationContainerBorder.drawRect(animBounds.x, animBounds.y, animBounds.width, animBounds.height);
})();