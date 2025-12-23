import {
  _decorator,
  director,
  Component,
  PhysicsSystem2D,
  EPhysics2DDrawFlags,
  v2
} from 'cc';

const { ccclass, property } = _decorator;

@ccclass('PhysicsInitializer')
export class PhysicsInitializer extends Component {

  @property
  debugMode: boolean = false; // границы коллайдеров

  onLoad() {
    director.resume();
    PhysicsSystem2D.instance.enable = true; // физ система

    // 2. Настраиваем гравитацию в 0 (на всякий случай для всего проекта)
    PhysicsSystem2D.instance.gravity = v2(0, 0);

    // 3. Включаем отрисовку коллайдеров для отладки
    if (this.debugMode) {
      PhysicsSystem2D.instance.debugDrawFlags =
        EPhysics2DDrawFlags.Aabb |
        EPhysics2DDrawFlags.Pair |
        EPhysics2DDrawFlags.CenterOfMass |
        EPhysics2DDrawFlags.Shape;
    }
  }
}