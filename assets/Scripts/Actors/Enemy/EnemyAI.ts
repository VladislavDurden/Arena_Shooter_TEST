import {
  _decorator,
  Component,
  Collider2D,
  Contact2DType,
  Node,
  Vec3,
  v3
} from 'cc';
import {CollisionTag} from "db://assets/Scripts/Common/enums/CollisionTag";

const { ccclass } = _decorator;
@ccclass('EnemyAI')
export class EnemyAI extends Component {
  public target: Node = null;
  public speed: number = 50;

  private onBeginContact(self: Collider2D, other: Collider2D) {
    if (other.tag === CollisionTag.Bullet) {
      // Чтобы избежать повторного срабатывания, если пуля уже помечена на удаление
      if (!other.node.isValid || !this.node.isValid) return;

      console.log("Enemy Hit!");

      // чтобы пуля не попала в кого-то еще
      const otherCollider = other.getComponent(Collider2D);
      if (otherCollider) otherCollider.enabled = false;

      const selfCollider = self.getComponent(Collider2D);
      if (selfCollider) selfCollider.enabled = false;

      // обходит ограничение "Can not active RigidBody in contact listener"
      this.scheduleOnce(() => {
        if (other.node && other.node.isValid) {
          other.node.destroy();
        }
        if (this.node && this.node.isValid) {
          this.node.destroy();
        }
      }, 0);
    }
  }

  update(dt: number) {
    if (!this.target) return;

    let dir = v3();
    Vec3.subtract(dir, this.target.position, this.node.position);
    dir.normalize();

    this.node.setPosition(this.node.position.add(dir.multiplyScalar(this.speed * dt)));
  }

  onLoad() {
    const collider = this.getComponent(Collider2D);
    if (collider) {
      // Подписываемся на событие начала контакта
      collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
    } else {
      console.warn("На враге нет коллайдера!");
    }
  }
}