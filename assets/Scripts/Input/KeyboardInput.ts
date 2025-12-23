import {
  _decorator,
  input,
  Input,
  EventMouse,
  KeyCode,
  v2,
  Vec2,
  Camera,
  Vec3,
  EventKeyboard
} from 'cc';

import { BaseInput } from './BaseInput';

const { ccclass, property } = _decorator;

@ccclass('KeyboardInput')
export class KeyboardInput extends BaseInput {
  @property(Camera)
  mainCamera: Camera = null;

  private _keys: Set<KeyCode> = new Set();
  private _mousePos: Vec2 = v2(0, 0);
  private _isFiring: boolean = false;

  onLoad() {
    input.on(Input.EventType.KEY_DOWN, (e: EventKeyboard) => this._keys.add(e.keyCode), this);
    input.on(Input.EventType.KEY_UP, (e: EventKeyboard) => this._keys.delete(e.keyCode), this);

    input.on(Input.EventType.MOUSE_MOVE, (e: EventMouse) => {
      this._mousePos.set(e.getLocationX(), e.getLocationY());
    }, this);

    input.on(Input.EventType.MOUSE_DOWN, () => this._isFiring = true, this);
    input.on(Input.EventType.MOUSE_UP, () => this._isFiring = false, this);
  }

  getMovement(): Vec2 {
    let x = 0, y = 0;
    if (this._keys.has(KeyCode.KEY_W)) y += 1;
    if (this._keys.has(KeyCode.KEY_S)) y -= 1;
    if (this._keys.has(KeyCode.KEY_A)) x -= 1;
    if (this._keys.has(KeyCode.KEY_D)) x += 1;
    return new Vec2(x, y).normalize();
  }

  getLookAt(): Vec2 {
    if (!this.mainCamera) return new Vec2(0, 0);
    let out = new Vec3();
    // Важно: переводим экранные пиксели в координаты мира
    this.mainCamera.screenToWorld(new Vec3(this._mousePos.x, this._mousePos.y, 0), out);
    return v2(out.x, out.y);
  }

  isFiring(): boolean { return this._isFiring; }
}