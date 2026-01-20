import { Container, Graphics, Text, TextStyle, Rectangle } from "pixi.js";

export class AnimationContainer extends Container {
  private background: Graphics;
  private isOpen: boolean = false;
  private content: Container;
  private title: Text;
  private closeButton: Container;
  private scrollContainer: Container;
  private scrollMask: Graphics;
  private scrollBar: Graphics;
  private scrollHeight: number = 0;
  private visibleHeight: number = 300;
  private currentScroll: number = 0;
  private animationClickCallback: (animationName: string) => void;

  constructor(onAnimationClick: (animationName: string) => void) {
    super();
    this.animationClickCallback = onAnimationClick;

    this.background = new Graphics();
    this.background.beginFill(0x2c3e50, 0.95);
    this.background.drawRect(0, 0, 350, 600);
    this.background.endFill();
    this.addChild(this.background);

    const titleStyle = new TextStyle({
      fontFamily: "Arial",
      fontSize: 24,
      fill: "#ffffff",
      fontWeight: "bold",
    });

    this.title = new Text("Animations", titleStyle);
    this.title.position.set(90, 20);
    this.addChild(this.title);

    this.closeButton = new Container();
    this.closeButton.position.set(320, 20);
    this.closeButton.eventMode = "static";
    this.closeButton.cursor = "pointer";
    this.closeButton.on("pointerdown", () => this.hide());

    const circle = new Graphics();
    circle.beginFill(0xff5555);
    circle.drawCircle(0, 0, 15);
    circle.endFill();
    this.closeButton.addChild(circle);

    const closeText = new Text("X", {
      fontFamily: "Arial",
      fontSize: 14,
      fill: "#ffffff",
      fontWeight: "bold",
    });
    closeText.anchor.set(0.5);
    this.closeButton.addChild(closeText);

    this.addChild(this.closeButton);

    this.scrollContainer = new Container();
    this.scrollContainer.position.set(20, 120);
    this.addChild(this.scrollContainer);

    this.scrollMask = new Graphics();
    this.scrollMask.beginFill(0x000000);
    this.scrollMask.drawRect(0, 0, 310, this.visibleHeight);
    this.scrollMask.endFill();
    this.scrollMask.position.set(20, 120);
    this.addChild(this.scrollMask);

    this.scrollContainer.mask = this.scrollMask;

    this.content = new Container();
    this.scrollContainer.addChild(this.content);

    this.scrollBar = new Graphics();
    this.scrollBar.position.set(335, 120);
    this.scrollBar.eventMode = "static";
    this.scrollBar.cursor = "pointer";
    this.addChild(this.scrollBar);

    this.setupScrollEvents();

    this.visible = false;
    this.position.set(window.innerWidth, 0);
  }

  public setAnimations(animationNames: string[]): void {
    this.content.removeChildren();

    animationNames.forEach((name, index) => {
      this.addAnimationItem(name, index);
    });

    this.updateScrollHeight();
  }

  private addAnimationItem(animationName: string, index: number): void {
    const item = new Container();

    const bg = new Graphics();
    bg.beginFill(0x34495e);
    bg.drawRoundedRect(0, 0, 300, 40, 6);
    bg.endFill();

    const text = new Text(animationName, {
      fontFamily: "Arial",
      fontSize: 14,
      fill: "#ffffff",
    });
    text.position.set(10, 10);

    item.addChild(bg);
    item.addChild(text);

    item.y = index * 50;
    item.eventMode = "static";
    item.cursor = "pointer";

    item.on("pointerdown", () => {
      this.animationClickCallback(animationName);
    });

    item.on("pointerover", () => {
      bg.tint = 0x1abc9c;
    });

    item.on("pointerout", () => {
      bg.tint = 0xffffff;
    });

    this.content.addChild(item);
  }

  private setupScrollEvents(): void {
    this.scrollContainer.hitArea = new Rectangle(0, 0, 310, this.visibleHeight);
    this.scrollContainer.eventMode = "static";

    this.scrollContainer.on("wheel", (e: WheelEvent) => {
      const delta = e.deltaY > 0 ? 40 : -40;
      const maxScroll = Math.max(0, this.scrollHeight - this.visibleHeight);
      this.currentScroll = Math.max(0, Math.min(maxScroll, this.currentScroll + delta));
      this.content.y = -this.currentScroll;
    });
  }

  private updateScrollHeight(): void {
    let maxHeight = 0;
    this.content.children.forEach((c) => {
      maxHeight = Math.max(maxHeight, c.y + (c as Container).height);
    });
    this.scrollHeight = maxHeight;
  }

  public show(): void {
    this.isOpen = true;
    this.visible = true;
    this.position.set(window.innerWidth - this.background.width, 0);
  }

  public hide(): void {
    this.isOpen = false;
    this.visible = false;
    this.position.set(window.innerWidth, 0);
  }

  public resize(width: number, height: number): void {
    this.background.height = height;
    this.visibleHeight = height - 150;

    this.scrollMask.clear();
    this.scrollMask.beginFill(0x000000);
    this.scrollMask.drawRect(0, 0, 310, this.visibleHeight);
    this.scrollMask.endFill();

    if (this.isOpen) {
      this.position.set(width - this.background.width, 0);
    } else {
      this.position.set(width, 0);
    }
  }
}
