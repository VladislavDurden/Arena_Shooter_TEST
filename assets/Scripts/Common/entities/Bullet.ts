import {
  _decorator,
  Component,
  v2,
  Vec3,
  RigidBody2D,
  Collider2D,
  Contact2DType
} from 'cc';

import { CollisionTag } from "../../Common/enums/CollisionTag";

const { ccclass, property } = _decorator;

@ccclass('Bullet')
export class Bullet extends Component {
  @property
  speed: number = 800;

  private _rb: RigidBody2D = null;

  set direction(value: Vec3) {
    this.init(value);
  }

  onLoad() {
    this._rb = this.getComponent(RigidBody2D);
    const collider = this.getComponent(Collider2D);
    if (collider) {
      collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
    }
  }

  public init(direction: Vec3) {
    if (!this._rb) this._rb = this.getComponent(RigidBody2D);

    if (this._rb) {
      // Для пуль лучше использовать тип Dynamic или Kinematic (в зависимости от настроек проекта)
      this._rb.enabledContactListener = true;

      const velocity = v2(direction.x * this.speed, direction.y * this.speed);
      this._rb.linearVelocity = velocity;

      console.log("Bullet velocity set to:", velocity);
    } else {
      // Если физики нет, будем двигать через update (как запасной вариант)
      this._fallbackDirection = direction.clone();
    }
  }

  private _fallbackDirection: Vec3 = null;

  update(dt: number) {
    // Удаление по дистанции
    if (this.node.position.length() > 3000) {
      this.node.destroy();
      return;
    }

    // Если RigidBody по какой-то причине не сработал (например, тип Static)
    if (!this._rb && this._fallbackDirection) {
      const step = this._fallbackDirection.clone().multiplyScalar(this.speed * dt);
      this.node.setPosition(this.node.position.add(step));
    }
  }

  private onBeginContact(self: Collider2D, other: Collider2D) {
    // Если попали во врага или другую пулю
    if (other.tag === CollisionTag.Enemy || other.tag === CollisionTag.Bullet) {
      // Уничтожение через scheduleOnce, чтобы избежать ошибок во время расчета физики
      this.scheduleOnce(() => {
        if (this.node.isValid) this.node.destroy();
      }, 0);
    }
  }
}