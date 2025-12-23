import {
  _decorator,
  Node,
  v3,
  v2,
  Vec2,
  UITransform,
  EventTouch,
} from 'cc';

import { BaseInput } from './BaseInput';

const { ccclass, property } = _decorator;

@ccclass('JoystickInput')
export class JoystickInput extends BaseInput {
  @property(Node)
  center: Node = null;

  @property(Node)
  bg: Node = null;

  @property
  radius: number = 100;

  // Используем Vec2 для соответствия BaseInput
  private _direction: Vec2 = v2(0, 0);

  private _uiTransform: UITransform = null;
  private _bgTransform: UITransform = null;

  public getMovement(): Vec2 {
    return this._direction;
  }

  onLoad() {
    // дебажил почему чел не двигается джойтиком
    console.log(`Checking nodes on: ${this.node.name}`);
    // и это
    if (!this.bg || !this.center) {
      console.error(`JoystickInput на узле [${this.node.name}] не имеет назначенных Bg или Center!`);
      return;
    }

    this._uiTransform = this.getComponent(UITransform);
    this._bgTransform = this.bg.getComponent(UITransform);

    if (!this._bgTransform) {
      console.error("JoystickInput: На узле Bg отсутствует компонент UITransform!");
      return;
    }

    this.node.on(Node.EventType.TOUCH_START, this.onTouchMove, this);
    this.node.on(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
    this.node.on(Node.EventType.TOUCH_END, this.onTouchEnd, this);
    this.node.on(Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
  }

  private onTouchMove(event: EventTouch) {
    const touchPos = event.getUILocation();
    const localTouchPos = this._bgTransform.convertToNodeSpaceAR(v3(touchPos.x, touchPos.y, 0));

    let distance = localTouchPos.length();

    if (distance > this.radius) {
      localTouchPos.multiplyScalar(this.radius / distance);
    }

    this.center.setPosition(localTouchPos);

    this._direction.x = localTouchPos.x / this.radius;
    this._direction.y = localTouchPos.y / this.radius;
  }

  private onTouchEnd() {
    this.center.setPosition(0, 0, 0);
    this._direction = v2(0, 0);
  }
}