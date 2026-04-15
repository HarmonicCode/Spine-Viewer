import { Container, Graphics, Text, TextStyle, Rectangle, FederatedPointerEvent } from "pixi.js";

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
  private isDragging: boolean = false;
  private dragStartY: number = 0;
  private scrollStartY: number = 0;
  private animationClickCallback: (animationName: string) => void;
  private containerWidth: number = 350;
  private containerHeight: number = 600;

  constructor(onAnimationClick: (animationName: string) => void) {
    super();
    this.animationClickCallback = onAnimationClick;

    this.background = new Graphics();
    this.background.beginFill(0x2c3e50, 0.95);
    this.background.drawRect(0, 0, this.containerWidth, this.containerHeight);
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
    this.closeButton.position.set(this.containerWidth - 30, 20);
    this.closeButton.interactive = true;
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
    closeText.position.set(0, 0);
    this.closeButton.addChild(closeText);

    this.addChild(this.closeButton);

    // Separator line
    const separator = new Graphics();
    separator.beginFill(0x4a6572);
    separator.drawRect(0, 55, this.containerWidth, 1);
    separator.endFill();
    this.addChild(separator);

    this.scrollContainer = new Container();
    this.scrollContainer.position.set(20, 70);
    this.addChild(this.scrollContainer);

    this.visibleHeight = this.containerHeight - 90;
    
    this.scrollMask = new Graphics();
    this.scrollMask.beginFill(0x000000);
    this.scrollMask.drawRect(0, 0, 310, this.visibleHeight);
    this.scrollMask.endFill();
    this.scrollMask.position.set(20, 70);
    this.addChild(this.scrollMask);

    this.scrollContainer.mask = this.scrollMask;

    this.content = new Container();
    this.scrollContainer.addChild(this.content);

    this.scrollBar = new Graphics();
    this.scrollBar.position.set(this.containerWidth - 18, 70);
    this.scrollBar.interactive = true;
    this.scrollBar.cursor = "pointer";
    this.addChild(this.scrollBar);

    this.setupScrollEvents();

    this.visible = false;
    this.position.set(window.innerWidth, 0);
  }

  public setAnimations(animationNames: string[]): void {
    console.log("Setting animations:", animationNames);
    this.content.removeChildren();
    
    if (!animationNames || animationNames.length === 0) {
      const emptyText = new Text("No animations available", {
        fontFamily: "Arial",
        fontSize: 14,
        fill: "#7f8c8d",
      });
      emptyText.position.set(10, 10);
      this.content.addChild(emptyText);
      this.updateScrollHeight();
      return;
    }

    animationNames.forEach((name, index) => {
      this.addAnimationItem(name, index);
    });

    this.updateScrollHeight();
    // Reset scroll position when new animations are loaded
    this.currentScroll = 0;
    this.content.y = 0;
    this.updateScrollBar();
  }

  private addAnimationItem(animationName: string, index: number): void {
    const item = new Container();
    item.name = `animation_${animationName}_${index}`;
    
    const bg = new Graphics();
    bg.beginFill(0x34495e);
    bg.drawRoundedRect(0, 0, 290, 45, 6);
    bg.endFill();

    const text = new Text(animationName, {
      fontFamily: "Arial",
      fontSize: 13,
      fill: "#ffffff",
    });
    text.position.set(12, 14);

    item.addChild(bg);
    item.addChild(text);

    item.y = index * 55;
    item.interactive = true;
    item.cursor = "pointer";
    
    // Use pointertap for better click detection
    item.on("pointertap", (event: FederatedPointerEvent) => {
      event.stopPropagation();
      console.log("Animation clicked:", animationName);
      if (this.animationClickCallback) {
        this.animationClickCallback(animationName);
      }
    });

    item.on("pointerover", () => {
      bg.clear();
      bg.beginFill(0x1abc9c);
      bg.drawRoundedRect(0, 0, 290, 45, 6);
      bg.endFill();
      text.style.fill = "#ffffff";
    });

    item.on("pointerout", () => {
      bg.clear();
      bg.beginFill(0x34495e);
      bg.drawRoundedRect(0, 0, 290, 45, 6);
      bg.endFill();
      text.style.fill = "#ffffff";
    });

    this.content.addChild(item);
  }

  private drawScrollBar(scrollPercentage: number): void {
    this.scrollBar.clear();
    
    if (this.scrollHeight <= this.visibleHeight) {
      this.scrollBar.visible = false;
      return;
    }
    
    this.scrollBar.visible = true;
    const thumbHeight = Math.max(40, this.visibleHeight * (this.visibleHeight / this.scrollHeight));
    const thumbY = scrollPercentage * (this.visibleHeight - thumbHeight);
    
    this.scrollBar.beginFill(0x4a6572, 0.7);
    this.scrollBar.drawRoundedRect(0, thumbY, 6, thumbHeight, 3);
    this.scrollBar.endFill();
  }

  private updateScrollBar(): void {
    const maxScroll = Math.max(0, this.scrollHeight - this.visibleHeight);
    const scrollPercentage = maxScroll > 0 ? this.currentScroll / maxScroll : 0;
    this.drawScrollBar(scrollPercentage);
  }

  private setupScrollEvents(): void {
    // Set hit area for scroll container
    this.scrollContainer.hitArea = new Rectangle(0, 0, 310, this.visibleHeight);
    this.scrollContainer.eventMode = "static";

    // Mouse wheel scrolling
    this.scrollContainer.on("wheel", (event: WheelEvent) => {
      const delta = event.deltaY > 0 ? 50 : -50;
      const maxScroll = Math.max(0, this.scrollHeight - this.visibleHeight);
      this.currentScroll = Math.max(0, Math.min(maxScroll, this.currentScroll + delta));
      this.content.y = -this.currentScroll;
      this.updateScrollBar();
      event.preventDefault();
      event.stopPropagation();
    });

    // Drag to scroll functionality
    this.scrollContainer.on("pointerdown", this.onContentDown.bind(this));
    
    // Scroll bar dragging
    this.scrollBar.on("pointerdown", this.onScrollBarDown.bind(this));
  }

  private onContentDown(event: FederatedPointerEvent): void {
    if (this.scrollHeight <= this.visibleHeight) return;
    
    this.isDragging = true;
    this.dragStartY = event.globalY;
    this.scrollStartY = this.currentScroll;
    
    const onPointerMove = (moveEvent: FederatedPointerEvent) => {
      if (!this.isDragging) return;
      
      const deltaY = moveEvent.globalY - this.dragStartY;
      const maxScroll = Math.max(0, this.scrollHeight - this.visibleHeight);
      const newScroll = Math.max(0, Math.min(maxScroll, this.scrollStartY - deltaY));
      
      this.currentScroll = newScroll;
      this.content.y = -this.currentScroll;
      this.updateScrollBar();
    };
    
    const onPointerUp = () => {
      this.isDragging = false;
      this.scrollContainer.off("pointermove", onPointerMove);
      this.scrollContainer.off("pointerup", onPointerUp);
      this.scrollContainer.off("pointerupoutside", onPointerUp);
    };
    
    this.scrollContainer.on("pointermove", onPointerMove);
    this.scrollContainer.on("pointerup", onPointerUp);
    this.scrollContainer.on("pointerupoutside", onPointerUp);
  }

  private onScrollBarDown(event: FederatedPointerEvent): void {
    this.isDragging = true;
    this.dragStartY = event.globalY;
    this.scrollStartY = this.currentScroll;
    
    const onPointerMove = (moveEvent: FederatedPointerEvent) => {
      if (!this.isDragging) return;
      
      const deltaY = moveEvent.globalY - this.dragStartY;
      const maxScroll = Math.max(0, this.scrollHeight - this.visibleHeight);
      const scrollSpeed = maxScroll / this.visibleHeight;
      const newScroll = Math.max(0, Math.min(maxScroll, this.scrollStartY + deltaY * scrollSpeed));
      
      this.currentScroll = newScroll;
      this.content.y = -this.currentScroll;
      this.updateScrollBar();
    };
    
    const onPointerUp = () => {
      this.isDragging = false;
      this.scrollBar.off("pointermove", onPointerMove);
      this.scrollBar.off("pointerup", onPointerUp);
      this.scrollBar.off("pointerupoutside", onPointerUp);
    };
    
    this.scrollBar.on("pointermove", onPointerMove);
    this.scrollBar.on("pointerup", onPointerUp);
    this.scrollBar.on("pointerupoutside", onPointerUp);
  }

  private updateScrollHeight(): void {
    let totalHeight = 0;
    this.content.children.forEach((child) => {
      const childContainer = child as Container;
      totalHeight += 55; // Each item is 55px tall (45px item + 10px spacing)
    });
    this.scrollHeight = totalHeight;
    
    // Update scrollbar visibility
    this.updateScrollBar();
  }

  public show(): void {
    this.isOpen = true;
    this.visible = true;
    this.updateScrollHeight(); // Recalculate height when showing
    this.position.set(window.innerWidth - this.containerWidth, 0);
  }

  public hide(): void {
    this.isOpen = false;
    this.visible = false;
    this.position.set(window.innerWidth, 0);
  }

  public toggle(): void {
    if (this.isOpen) {
      this.hide();
    } else {
      this.show();
    }
  }

  public resize(width: number, height: number): void {
    this.containerHeight = height;
    this.visibleHeight = height - 90;
    
    // Redraw background
    this.background.clear();
    this.background.beginFill(0x2c3e50, 0.95);
    this.background.drawRect(0, 0, this.containerWidth, this.containerHeight);
    this.background.endFill();
    
    // Update close button position
    this.closeButton.position.set(this.containerWidth - 30, 20);
    
    // Update scroll mask
    this.scrollMask.clear();
    this.scrollMask.beginFill(0x000000);
    this.scrollMask.drawRect(0, 0, 310, this.visibleHeight);
    this.scrollMask.endFill();
    
    // Update scroll bar position
    this.scrollBar.position.set(this.containerWidth - 18, 70);
    
    // Update hit area
    if (this.scrollContainer.hitArea) {
      (this.scrollContainer.hitArea as Rectangle).height = this.visibleHeight;
    }
    
    if (this.isOpen) {
      this.position.set(width - this.containerWidth, 0);
    } else {
      this.position.set(width, 0);
    }
    
    this.updateScrollHeight();
  }

  public isContainerOpen(): boolean {
    return this.isOpen;
  }
}