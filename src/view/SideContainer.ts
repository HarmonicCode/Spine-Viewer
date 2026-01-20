import { Container, Graphics, Text, TextStyle, Sprite, Rectangle, FederatedPointerEvent } from "pixi.js";

export class SideContainer extends Container {
  [x: string]: any;
  private background: Graphics;
  private isOpen: boolean = false;
  private content: Container;
  private title: Text;
  private closeButton: Container;
  private scrollContainer: Container;
  private scrollMask: Graphics;
  private scrollBar: Graphics;
  private isDragging: boolean = false;
  private dragStartY: number = 0;
  private scrollStartY: number = 0;
  private scrollHeight: number = 0;
  private visibleHeight: number = 10;
  private currentScroll: number = 0;
  
  private folderMap: Map<string, Container> = new Map();
  private folderItemsMap: Map<string, Container[]> = new Map();
  
  private containerWidth: number = 350; 
  private containerHeight: number = 600;

  constructor() {
    super();

    this.background = new Graphics();
    this.background.beginFill(0x2c3e50, 0.95);
    this.background.endFill();
    this.addChild(this.background);

    const titleStyle = new TextStyle({
      fontFamily: 'Arial',
      fontSize: 18,
      fill: '#ffffff',
      fontWeight: 'bold'
    });
    this.title = new Text('All Assets', titleStyle);
    this.title.position.set(20, 15);
    this.addChild(this.title);

    this.closeButton = new Container();
    this.closeButton.position.set(this.containerWidth - 30, 15);
    this.closeButton.interactive = true;
    this.closeButton.cursor = 'pointer';
    this.closeButton.on('pointerdown', () => this.hide());
    
    this.closeButton.on('pointerover', () => {
      const circle = this.closeButton.getChildAt(0) as Graphics;
      circle.clear();
      circle.beginFill(0xff7777);
      circle.drawCircle(0, 0, 12);
      circle.endFill();
    });
    
    this.closeButton.on('pointerout', () => {
      const circle = this.closeButton.getChildAt(0) as Graphics;
      circle.clear();
      circle.beginFill(0xff5555);
      circle.drawCircle(0, 0, 12);
      circle.endFill();
    });

    const circleBackground = new Graphics();
    circleBackground.beginFill(0xff5555);
    circleBackground.drawCircle(0, 0, 12);
    circleBackground.endFill();
    this.closeButton.addChild(circleBackground);

    const closeText = new Text('×', new TextStyle({
      fontFamily: 'Arial',
      fontSize: 16,
      fill: '#ffffff',
      fontWeight: 'bold'
    }));
    closeText.anchor.set(0.5);
    closeText.position.set(0, 0);
    this.closeButton.addChild(closeText);

    this.addChild(this.closeButton);

    const separator = new Graphics();
    separator.beginFill(0x4a6572);
    separator.drawRect(0, 50, this.containerWidth, 1);
    separator.endFill();
    this.addChild(separator);

    this.scrollContainer = new Container();
    this.scrollContainer.position.set(0, 55);
    this.addChild(this.scrollContainer);

    this.scrollMask = new Graphics();
    this.scrollMask.beginFill(0x000000);
    this.scrollMask.drawRect(0, 0, this.containerWidth, this.visibleHeight);
    this.scrollMask.endFill();
    this.scrollMask.position.set(0, 55);
    this.addChild(this.scrollMask);
    
    this.scrollContainer.mask = this.scrollMask;

    this.content = new Container();
    this.scrollContainer.addChild(this.content);

    this.scrollBar = new Graphics();
    this.drawScrollBar(0);
    this.scrollBar.position.set(this.containerWidth - 8, 55);
    this.scrollBar.interactive = true;
    this.scrollBar.cursor = 'pointer';
    this.addChild(this.scrollBar);

    this.setupScrollEvents();

    this.visible = false;
    this.position.set(window.innerWidth, 0);
  }

  private drawScrollBar(scrollPercentage: number): void {
    this.scrollBar.clear();
    
    if (this.scrollHeight <= this.visibleHeight) {
      return; 
    }
    
    const thumbHeight = Math.max(40, this.visibleHeight * (this.visibleHeight / this.scrollHeight));
    const thumbY = scrollPercentage * (this.visibleHeight - thumbHeight);
    
    this.scrollBar.beginFill(0x4a6572, 0.7);
    this.scrollBar.drawRoundedRect(0, thumbY, 6, thumbHeight, 3);
    this.scrollBar.endFill();
  }

  private setupScrollEvents(): void {
    this.scrollContainer.hitArea = new Rectangle(0, 0, this.containerWidth, this.visibleHeight);
    this.scrollContainer.eventMode = 'static';

    this.scrollContainer.on('wheel', (event: WheelEvent) => {
      this.handleMouseWheel(event);
    });

    this.scrollBar.on('pointerdown', this.onScrollBarDown.bind(this));
    
    this.scrollContainer.on('pointerdown', this.onContentDown.bind(this));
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
      
      this.updateScrollPosition(newScroll);
    };
    
    const onPointerUp = () => {
      this.isDragging = false;
      this.scrollContainer.off('pointermove', onPointerMove);
      this.scrollContainer.off('pointerup', onPointerUp);
      this.scrollContainer.off('pointerupoutside', onPointerUp);
    };
    
    this.scrollContainer.on('pointermove', onPointerMove);
    this.scrollContainer.on('pointerup', onPointerUp);
    this.scrollContainer.on('pointerupoutside', onPointerUp);
  }

  private onContentDown(event: FederatedPointerEvent): void {
    if (this.scrollHeight <= this.visibleHeight) return;
    
    this.isDragging = true;
    this.dragStartY = event.globalY;
    this.scrollStartY = this.currentScroll;
    
    const onPointerMove = (moveEvent: FederatedPointerEvent) => {
      if (!this.isDragging) return;
      
      const deltaY = moveEvent.globalY - this.dragStartY;
      const newScroll = Math.max(0, Math.min(
        this.scrollHeight - this.visibleHeight,
        this.scrollStartY - deltaY
      ));
      
      this.updateScrollPosition(newScroll);
    };
    
    const onPointerUp = () => {
      this.isDragging = false;
      this.scrollContainer.off('pointermove', onPointerMove);
      this.scrollContainer.off('pointerup', onPointerUp);
      this.scrollContainer.off('pointerupoutside', onPointerUp);
    };
    
    this.scrollContainer.on('pointermove', onPointerMove);
    this.scrollContainer.on('pointerup', onPointerUp);
    this.scrollContainer.on('pointerupoutside', onPointerUp);
  }

  private handleMouseWheel(event: WheelEvent): void {
    const delta = event.deltaY > 0 ? 50 : -50;
    const newScroll = Math.max(0, Math.min(
      this.scrollHeight - this.visibleHeight,
      this.currentScroll + delta
    ));
    
    this.updateScrollPosition(newScroll);
    event.preventDefault();
  }

  private updateScrollPosition(scrollY: number): void {
    const maxScroll = Math.max(0, this.scrollHeight - this.visibleHeight);
    this.currentScroll = Math.max(0, Math.min(maxScroll, scrollY));
    
    this.content.y = -this.currentScroll;
    const scrollPercentage = maxScroll > 0 ? this.currentScroll / maxScroll : 0;
    this.drawScrollBar(scrollPercentage);
  }

  private calculateTotalHeight(): void {
    this.recalculatePositions(this.content, 0);
    
    this.scrollHeight = this.getContainerHeight(this.content);
    
    if (this.scrollHeight <= this.visibleHeight) {
      this.currentScroll = 0;
      this.content.y = 0;
      this.drawScrollBar(0);
    }
    
    this.scrollBar.visible = this.scrollHeight > this.visibleHeight;
  }

  private recalculatePositions(container: Container, startY: number): number {
    let currentY = startY;
    
    for (const child of container.children) {
      const childContainer = child as Container;
      childContainer.y = currentY;
      
      if (childContainer.getChildByName('itemsContainer')) {
        const itemsContainer = childContainer.getChildByName('itemsContainer') as Container;
        if (itemsContainer && itemsContainer.visible) {
          this.recalculatePositions(itemsContainer, 0);
          
          itemsContainer.position.set(0, 32); 
          
          const itemsHeight = this.getContainerHeight(itemsContainer);
          childContainer.height = 32 + itemsHeight;
        } else {
          childContainer.height = 32;
        }
      } else {
        childContainer.height = 32;
      }
      
      currentY += childContainer.height;
    }
    
    return currentY - startY;
  }

  private getContainerHeight(container: Container): number {
    let totalHeight = 0;
    
    for (const child of container.children) {
      const childContainer = child as Container;
      totalHeight += childContainer.height || 32;
    }
    
    return totalHeight;
  }

  public toggle(): void {
    if (this.isOpen) {
      this.hide();
    } else {
      this.show();
    }
  }

  public show(): void {
    this.isOpen = true;
    this.visible = true;
    
    const windowWidth = window.innerWidth;
    const targetX = Math.max(0, windowWidth - this.containerWidth);
    this.position.x = targetX;
  }

  public hide(): void {
    this.isOpen = false;
    this.visible = false;
    this.position.set(window.innerWidth, 0);
  }

  public addArtItem(texture: any, name: string): void {
    const pathParts = name.split('/');
    const folderPath = pathParts.slice(0, -1).join('/');
    const fileName = pathParts[pathParts.length - 1];
    
    if (!folderPath) {
      this.addFileItem(texture, fileName, null);
      this.calculateTotalHeight();
      return;
    }
    
    this.processFolderStructure(folderPath, fileName, texture);
  }

  private processFolderStructure(folderPath: string, fileName: string, texture: any): void {
    const folderParts = folderPath.split('/');
    
    let parentFolder: Container | null = null;
    let currentPath = '';
    
    for (let i = 0; i < folderParts.length; i++) {
      const folderName = folderParts[i];
      currentPath = currentPath ? `${currentPath}/${folderName}` : folderName;
      
      if (!this.folderMap.has(currentPath)) {
        parentFolder = this.createFolderItem(currentPath, folderName, parentFolder);
        this.folderMap.set(currentPath, parentFolder);
        this.folderItemsMap.set(currentPath, []);
      } else {
        parentFolder = this.folderMap.get(currentPath)!;
      }
    }
    
    if (parentFolder) {
      this.addFileItem(texture, fileName, parentFolder);
    }
    
    this.calculateTotalHeight();
  }

  private createFolderItem(fullPath: string, folderName: string, parentFolder: Container | null): Container {
    const folderContainer = new Container();
    
    const depth = fullPath.split('/').length - 1;
    const indent = 10 + (depth * 20);
    
    const expandIndicator = new Text('▶', new TextStyle({
      fontFamily: 'Arial',
      fontSize: 10,
      fill: '#95a5a6'
    }));
    expandIndicator.position.set(indent, 10);
    expandIndicator.name = 'expandIndicator';
    folderContainer.addChild(expandIndicator);
    
    const folderIcon = new Graphics();
    folderIcon.beginFill(0x3498db, 0.8);
    folderIcon.drawRoundedRect(indent + 15, 7, 18, 18, 3);
    folderIcon.endFill();
    
    const folderIconDetail = new Graphics();
    folderIconDetail.beginFill(0x2980b9);
    folderIconDetail.drawRect(indent + 18, 7, 12, 5);
    folderIconDetail.endFill();
    folderContainer.addChild(folderIcon);
    folderContainer.addChild(folderIconDetail);
    
    const folderStyle = new TextStyle({
      fontFamily: 'Arial',
      fontSize: 13,
      fill: '#ffffff',
      fontWeight: 'normal'
    });
    
    const folderText = new Text(folderName, folderStyle);
    folderText.position.set(indent + 40, 10);
    folderContainer.addChild(folderText);
    
    const itemsContainer = new Container();
    itemsContainer.position.set(0, 32);
    itemsContainer.name = 'itemsContainer';
    itemsContainer.visible = false;
    folderContainer.addChild(itemsContainer);
    
    folderContainer.interactive = true;
    folderContainer.eventMode = 'static';
    folderContainer.cursor = 'pointer';
    
    let isExpanded = false;
    folderContainer.on('pointerdown', (event: FederatedPointerEvent) => {
      event.stopPropagation();
      isExpanded = !isExpanded;
      itemsContainer.visible = isExpanded;
      expandIndicator.text = isExpanded ? '▼' : '▶';
      folderIconDetail.visible = isExpanded;
      
      this.calculateTotalHeight();
    });
    
    folderContainer.on('pointerover', () => {
      folderText.style = new TextStyle({
        ...folderStyle,
        fill: '#1abc9c'
      });
      folderIcon.alpha = 0.9;
    });
    
    folderContainer.on('pointerout', () => {
      folderText.style = new TextStyle({
        ...folderStyle,
        fill: '#ffffff'
      });
      folderIcon.alpha = 1;
    });
    
    if (parentFolder) {
      const parentItemsContainer = parentFolder.getChildByName('itemsContainer') as Container;
      parentItemsContainer.addChild(folderContainer);
      
      const parentPath = this.getFolderPath(parentFolder);
      const folderItems = this.folderItemsMap.get(parentPath) || [];
      folderItems.push(folderContainer);
      this.folderItemsMap.set(parentPath, folderItems);
    } else {
      this.content.addChild(folderContainer);
    }
    
    return folderContainer;
  }

  private addFileItem(texture: any, fileName: string, parentFolder: Container | null): void {
    const itemContainer = new Container();
    
    let indent = 10;
    if (parentFolder) {
      const folderPath = this.getFolderPath(parentFolder);
      const depth = folderPath.split('/').length;
      indent = 10 + (depth * 20);
    }
    
    const sprite = new Sprite(texture);
    const scale = Math.min(24 / sprite.width, 24 / sprite.height);
    sprite.width = sprite.width * scale;
    sprite.height = sprite.height * scale;
    sprite.anchor.set(0.5);
    sprite.position.set(indent + 20, 16);
    itemContainer.addChild(sprite);
    
    const fileNameStyle = new TextStyle({
      fontFamily: 'Arial',
      fontSize: 12,
      fill: '#bdc3c7',
      fontWeight: 'normal',
      wordWrap: true,
      wordWrapWidth: this.containerWidth - indent - 45,
      breakWords: true
    });
    
    const fileText = new Text(fileName, fileNameStyle);
    fileText.position.set(indent + 40, 10);
    itemContainer.addChild(fileText);
    
    const extension = fileName.split('.').pop()?.toLowerCase() || '';
    if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(extension)) {
      const extensionBadge = new Graphics();
      extensionBadge.beginFill(0x34495e);
      extensionBadge.drawRoundedRect(indent + 40, 24, 30, 14, 3);
      extensionBadge.endFill();
      
      const extensionText = new Text(extension.toUpperCase(), new TextStyle({
        fontFamily: 'Arial',
        fontSize: 8,
        fill: '#7f8c8d',
        fontWeight: 'bold'
      }));
      extensionText.position.set(indent + 45, 26);
      itemContainer.addChild(extensionBadge);
      itemContainer.addChild(extensionText);
    }
    
    itemContainer.interactive = true;
    itemContainer.eventMode = 'static';
    itemContainer.cursor = 'pointer';
    
    itemContainer.on('pointerdown', (event: FederatedPointerEvent) => {
      event.stopPropagation();
      
      const fullPath = parentFolder ? 
        `${this.getFolderPath(parentFolder)}/${fileName}` : 
        fileName;
      
      const navigateEvent = new CustomEvent('navigate-to-file', {
        detail: { 
          fileName: fileName.toLowerCase(),
          fullPath: fullPath
        }
      });
      window.dispatchEvent(navigateEvent);
    });
    
    itemContainer.on('pointerover', () => {
      sprite.alpha = 0.2;
      fileText.style = new TextStyle({
        ...fileNameStyle,
        fill: '#ffffff'
      });
    });
    
    itemContainer.on('pointerout', () => {
      sprite.alpha = 1;
      fileText.style = new TextStyle({
        ...fileNameStyle,
        fill: '#bdc3c7'
      });
    });
    
    if (parentFolder) {
      const itemsContainer = parentFolder.getChildByName('itemsContainer') as Container;
      itemsContainer.addChild(itemContainer);
      
      const parentPath = this.getFolderPath(parentFolder);
      const folderItems = this.folderItemsMap.get(parentPath) || [];
      folderItems.push(itemContainer);
      this.folderItemsMap.set(parentPath, folderItems);
    } else {
      this.content.addChild(itemContainer);
    }
  }

  private getFolderPath(folderContainer: Container): string {
    for (const [path, container] of this.folderMap.entries()) {
      if (container === folderContainer) {
        return path;
      }
    }
    return '';
  }

  public resize(width: number, height: number): void {
    this.containerHeight = height;
    this.visibleHeight = height - 55;
    
    const newWidth = Math.min(this.containerWidth, width - 20);
    
    this.background.clear();
    this.background.beginFill(0x2c3e50, 0.95);
    this.background.drawRect(0, 0, newWidth, this.containerHeight);
    this.background.endFill();
    
    this.closeButton.position.set(newWidth - 30, 15);
    
    this.scrollMask.clear();
    this.scrollMask.beginFill(0x000000);
    this.scrollMask.drawRect(0, 0, newWidth, this.visibleHeight);
    this.scrollMask.endFill();
    
    this.scrollBar.position.set(newWidth - 8, 55);
    
    if (this.scrollContainer.hitArea) {
      (this.scrollContainer.hitArea as Rectangle).width = newWidth;
      (this.scrollContainer.hitArea as Rectangle).height = this.visibleHeight;
    }
    
    this.updateAllTextWrap(newWidth);
    
    const maxScroll = Math.max(0, this.scrollHeight - this.visibleHeight);
    const scrollPercentage = maxScroll > 0 ? this.currentScroll / maxScroll : 0;
    this.drawScrollBar(scrollPercentage);
    
    if (this.isOpen) {
      const targetX = Math.max(0, width - newWidth);
      this.position.set(targetX, 0);
    } else {
      this.position.set(width, 0);
    }
  }

  private updateAllTextWrap(newWidth: number): void {
    this.updateTextWrapRecursive(this.content, newWidth, 0);
  }

  private updateTextWrapRecursive(container: Container, newWidth: number, depth: number): void {
    for (const child of container.children) {
      const childContainer = child as Container;
      
      if (childContainer.children.length >= 2) {
        const textElement = childContainer.children[2] as Text;
        if (textElement && textElement.style && textElement.style.wordWrapWidth) {
          const indent = 10 + (depth * 20);
          textElement.style.wordWrapWidth = newWidth - indent - 45;
        }
      }
      
      const itemsContainer = childContainer.getChildByName('itemsContainer') as Container;
      if (itemsContainer) {
        this.updateTextWrapRecursive(itemsContainer, newWidth, depth + 1);
      }
    }
  }

  public isContainerOpen(): boolean {
    return this.isOpen;
  }
  
  public clearItems(): void {
    this.content.removeChildren();
    this.folderMap.clear();
    this.folderItemsMap.clear();
    this.scrollHeight = 0;
    this.currentScroll = 0;
    this.drawScrollBar(0);
  }

  public addFoldersFromStructure(structure: any): void {
    for (const [folderName, files] of Object.entries(structure)) {
      const folderPath = folderName;
      
      if (!this.folderMap.has(folderPath)) {
        this.createFolderItem(folderPath, folderName, null);
        this.folderMap.set(folderPath, this.folderMap.get(folderPath)!);
        this.folderItemsMap.set(folderPath, []);
      }
      
      const folderContainer = this.folderMap.get(folderPath);
      if (folderContainer && Array.isArray(files)) {
        files.forEach((fileName: string) => {
          this.addFileItem(null, fileName, folderContainer);
        });
      }
    }
    
    this.calculateTotalHeight();
  }
}