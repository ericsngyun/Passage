// Wave-based enemy spawning system
import type { EnemyType } from './enemytypes';
import { pickWord } from '../data/wordpool';

export interface SpawnCommand {
  word: string;
  fromLeft: boolean;
  rowFraction: number; // 0-1 of screen height
  type: EnemyType;
}

interface WaveStep {
  delay: number;        // seconds before this step fires
  spawns: SpawnTemplate[];
}

interface SpawnTemplate {
  type: EnemyType;
  side: 'left' | 'right' | 'random';
  rowFraction: number;
  wordTier?: number;    // force a specific tier
}

interface ActiveWave {
  steps: WaveStep[];
  stepIndex: number;
  timer: number;
}

export class WaveManager {
  private level: number = 1;
  private chapterTimer: number = 0;
  private chapterDuration: number = 30;
  private lullTimer: number = 0;
  private inLull: boolean = false;
  private activeWaves: ActiveWave[] = [];
  private waveQueue: WaveStep[][] = [];
  private queueTimer: number = 0;
  private queueInterval: number = 3.5;
  private heat: number = 0;

  reset(level: number) {
    this.level = level;
    this.chapterTimer = 0;
    this.lullTimer = 0;
    this.inLull = false;
    this.activeWaves = [];
    this.waveQueue = [];
    this.queueTimer = 1.5; // initial delay
    this.queueInterval = Math.max(1.2, 3.5 - level * 0.2);
    this.heat = 0;
    this.fillQueue();
  }

  setLevel(level: number) {
    this.level = level;
    this.queueInterval = Math.max(1.2, 3.5 - level * 0.2);
    this.fillQueue();
  }

  setAliveCount(count: number) {
    this.heat = Math.min(1, count / (8 + this.level));
  }

  tick(dt: number): SpawnCommand[] {
    const commands: SpawnCommand[] = [];

    // Lull between chapters
    if (this.inLull) {
      this.lullTimer -= dt;
      if (this.lullTimer <= 0) {
        this.inLull = false;
        this.fillQueue();
      }
      return commands;
    }

    // Chapter progression
    this.chapterTimer += dt;
    if (this.chapterTimer >= this.chapterDuration) {
      this.chapterTimer = 0;
      this.inLull = true;
      this.lullTimer = 2.0;
      return commands;
    }

    // Throttle spawns when heat is high
    const heatDelay = this.heat > 0.7 ? this.heat * 1.5 : 0;

    // Queue new waves
    this.queueTimer -= dt;
    if (this.queueTimer <= 0 && this.waveQueue.length > 0) {
      const wave = this.waveQueue.shift()!;
      this.activeWaves.push({ steps: wave, stepIndex: 0, timer: 0 });
      this.queueTimer = this.queueInterval + heatDelay;
      if (this.waveQueue.length < 3) this.fillQueue();
    }

    // Process active waves
    for (let i = this.activeWaves.length - 1; i >= 0; i--) {
      const aw = this.activeWaves[i];
      aw.timer += dt;

      while (aw.stepIndex < aw.steps.length) {
        const step = aw.steps[aw.stepIndex];
        if (aw.timer >= step.delay) {
          for (const tmpl of step.spawns) {
            commands.push(this.resolveSpawn(tmpl));
          }
          aw.stepIndex++;
        } else {
          break;
        }
      }

      if (aw.stepIndex >= aw.steps.length) {
        this.activeWaves.splice(i, 1);
      }
    }

    return commands;
  }

  private resolveSpawn(tmpl: SpawnTemplate): SpawnCommand {
    const fromLeft = tmpl.side === 'random'
      ? Math.random() < 0.5
      : tmpl.side === 'left';

    return {
      word: pickWord(this.level, tmpl.type, tmpl.wordTier),
      fromLeft,
      rowFraction: tmpl.rowFraction + (Math.random() - 0.5) * 0.1,
      type: tmpl.type,
    };
  }

  private fillQueue() {
    const count = 5;
    for (let i = 0; i < count; i++) {
      this.waveQueue.push(this.generateWave());
    }
  }

  private generateWave(): WaveStep[] {
    const roll = Math.random();
    const lvl = this.level;

    // Boss wave (rare, level 4+)
    if (lvl >= 4 && roll < 0.08) {
      return this.bossWave();
    }

    // Splitter wave (level 7+)
    if (lvl >= 7 && roll < 0.15) {
      return this.splitterWave();
    }

    // Heavy wave (level 5+)
    if (lvl >= 5 && roll < 0.25) {
      return this.heavyWave();
    }

    // Fast burst (level 3+)
    if (lvl >= 3 && roll < 0.40) {
      return this.burstWave();
    }

    // Symmetric pair (level 2+)
    if (lvl >= 2 && roll < 0.55) {
      return this.symmetricWave();
    }

    // Cascade (level 2+)
    if (lvl >= 2 && roll < 0.70) {
      return this.cascadeWave();
    }

    // Single
    return this.singleWave();
  }

  private singleWave(): WaveStep[] {
    return [{
      delay: 0,
      spawns: [{ type: 'normal', side: 'random', rowFraction: 0.2 + Math.random() * 0.5 }],
    }];
  }

  private symmetricWave(): WaveStep[] {
    const row = 0.25 + Math.random() * 0.4;
    return [{
      delay: 0,
      spawns: [
        { type: 'normal', side: 'left', rowFraction: row },
        { type: 'normal', side: 'right', rowFraction: row + (Math.random() - 0.5) * 0.15 },
      ],
    }];
  }

  private cascadeWave(): WaveStep[] {
    const count = 3 + Math.floor(Math.random() * 2);
    const side = Math.random() < 0.5 ? 'left' : 'right' as const;
    const steps: WaveStep[] = [];
    for (let i = 0; i < count; i++) {
      steps.push({
        delay: i * 0.4,
        spawns: [{ type: 'normal', side, rowFraction: 0.15 + i * 0.12 }],
      });
    }
    return steps;
  }

  private burstWave(): WaveStep[] {
    const count = 3 + Math.floor(Math.random() * 2);
    const spawns: SpawnTemplate[] = [];
    for (let i = 0; i < count; i++) {
      spawns.push({
        type: Math.random() < 0.4 ? 'fast' : 'normal',
        side: 'random',
        rowFraction: 0.15 + Math.random() * 0.55,
      });
    }
    return [{ delay: 0, spawns }];
  }

  private heavyWave(): WaveStep[] {
    return [{
      delay: 0,
      spawns: [
        { type: 'heavy', side: 'random', rowFraction: 0.3 + Math.random() * 0.3 },
        { type: 'normal', side: 'random', rowFraction: 0.2 + Math.random() * 0.5 },
      ],
    }];
  }

  private splitterWave(): WaveStep[] {
    return [{
      delay: 0,
      spawns: [{ type: 'splitter', side: 'random', rowFraction: 0.3 + Math.random() * 0.3 }],
    }];
  }

  private bossWave(): WaveStep[] {
    return [{
      delay: 0,
      spawns: [{ type: 'normal', side: 'random', rowFraction: 0.45, wordTier: 3 }],
    }];
  }
}
