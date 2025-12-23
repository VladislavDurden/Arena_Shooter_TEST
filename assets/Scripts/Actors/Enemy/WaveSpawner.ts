import {
  _decorator,
  Component,
  Prefab,
  instantiate,
  Node,
  Vec3,
  v3
} from 'cc';
import { EnemyAI } from './EnemyAI';

const { ccclass, property } = _decorator;

@ccclass('WaveSpawner')
export class WaveSpawner extends Component {
  @property(Prefab)
  enemyPrefab: Prefab = null;

  @property(Node)
  player: Node = null;

  @property
  spawnInterval: number = 20;

  @property
  spawnRadius: number = 500;

  @property
  enemiesPerWave: number = 5;

  start() {
    if (!this.enemyPrefab) {
      console.error("WaveSpawner: Enemy Prefab не назначен!");
      return;
    }

    this.schedule(this.spawn, this.spawnInterval);
  }

  spawn() {
    if (!this.player) return;

    console.log(`--- Starting wave: spawning ${this.enemiesPerWave} enemies ---`);

    for (let i = 0; i < this.enemiesPerWave; i++) {
      this.createEnemy();
    }
  }

  private createEnemy() {
    const enemy = instantiate(this.enemyPrefab);
    enemy.setParent(this.player.parent);

    // 1. Вычисляем позицию вокруг игрока
    const angle = Math.random() * Math.PI * 2;

    // Добавим небольшой разброс по радиусу (от 90% до 110%),
    // чтобы враги не стояли в идеальном круге
    const randomRadius = this.spawnRadius * (0.9 + Math.random() * 0.2);

    const enemyX = this.player.position.x + Math.cos(angle) * randomRadius;
    const enemyY = this.player.position.y + Math.sin(angle) * randomRadius;

    enemy.setPosition(enemyX, enemyY, 0);

    // 2. Передаем цель в скрипт AI
    const ai = enemy.getComponent(EnemyAI);
    if (ai) {
      ai.target = this.player;
    }
  }
}