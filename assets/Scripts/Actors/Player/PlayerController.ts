import {
  _decorator,
  UITransform,
  Component,
  Collider2D,
  Contact2DType,
  v2,
  v3,
  sys,
  director,
  Prefab,
  instantiate,
  Vec3
} from 'cc';
import { CollisionTag } from "../../Common/enums/CollisionTag";
import { BaseInput } from '../../Input/BaseInput';

const { ccclass, property } = _decorator;

@ccclass('PlayerController')
export class PlayerController extends Component {
  @property
  speed: number = 400;

  @property(Prefab)
  bulletPrefab: Prefab = null;

  @property
  shootInterval: number = 0.2;

  private _shootTimer: number = 0;
  private _lastMoveDir: Vec3 = v3(0, 1, 0);
  private _isMobile: boolean = true;
  // private _isMobile: boolean = sys.isMobile;

  input: BaseInput = null;

  onLoad() {
    this.setupInputByPlatform();
  }

  onEnable() {
    const collider = this.getComponent(Collider2D);
    if (collider) {
      collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
    }
  }

  private onBeginContact(self: Collider2D, other: Collider2D) {
    if (other.tag === CollisionTag.Enemy) {
      this.gameOver();
    }
  }

  private gameOver() {
    director.loadScene('Restart');
  }

  private setupInputByPlatform() {
    const kb = this.getComponent('KeyboardInput') as Component;
    if (kb) kb.enabled = !this._isMobile;

    const scene = this.node.scene;
    const allTransforms = scene.getComponentsInChildren(UITransform);
    const joystickNode = allTransforms.find(t => t.node.name === "Joystick")?.node;

    if (joystickNode) {
      joystickNode.active = this._isMobile;
      if (this._isMobile) this.input = joystickNode.getComponent(BaseInput);
    }

    if (!this._isMobile) this.input = this.getComponent(BaseInput);
  }

  private shootMobile() {
    this.spawnBullet(this._lastMoveDir.clone());
  }

  private shootDesktop() {
    const targetPos = this.input.getLookAt();
    const myPos = v2(this.node.worldPosition.x, this.node.worldPosition.y);
    const dir2d = targetPos.subtract(myPos).normalize();

    this.spawnBullet(v3(dir2d.x, dir2d.y, 0));
  }

  private spawnBullet(direction: Vec3) {
    if (!this.bulletPrefab) return;

    const bullet = instantiate(this.bulletPrefab);
    bullet.setParent(this.node.parent);
    bullet.setPosition(this.node.position);

    const bulletComp = bullet.getComponent('Bullet') as any;
    if (bulletComp) {
      bulletComp.direction = direction;
    }

    const angle = Math.atan2(direction.y, direction.x) * (180 / Math.PI);
    bullet.angle = angle - 90;
  }

  update(dt: number) {
    if (!this.input) return;

    const moveDir = this.input.getMovement();

    // move
    if (moveDir.lengthSqr() > 0) {
      this.node.setPosition(this.node.position.add(v3(moveDir.x * this.speed * dt, moveDir.y * this.speed * dt, 0)));

      if (this._isMobile) {
        this._lastMoveDir.set(moveDir.x, moveDir.y, 0);
        this._lastMoveDir.normalize();
      }
    }

    // shoot
    this._shootTimer += dt;
    if (this._shootTimer >= this.shootInterval) {
      if (this._isMobile) {
        if (moveDir.lengthSqr() > 0) { // На мобилках только при движении
          this.shootMobile();
          this._shootTimer = 0;
        }
      } else {
        this.shootDesktop();
        this._shootTimer = 0;
      }
    }

    // sprite rotate
    let lookAngle = 0;
    if (this._isMobile) {
      lookAngle = Math.atan2(this._lastMoveDir.y, this._lastMoveDir.x) * (180 / Math.PI);
    } else {
      const targetPos = this.input.getLookAt();
      const myPos = v2(this.node.worldPosition.x, this.node.worldPosition.y);
      lookAngle = Math.atan2(targetPos.y - myPos.y, targetPos.x - myPos.x) * (180 / Math.PI);
    }
    this.node.angle = lookAngle - 90;
  }
}