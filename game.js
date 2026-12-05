(() => {
  'use strict';

  const WORLD_W = 900;
  const WORLD_H = 540;
  const TILE = 60;
  const COLS = 15; // 15 * 60 = 900
  const ROWS = 9;  // 9 * 60 = 540
  const MAX_WAVES = 15;
  const MAX_TOWER_LEVEL = 4;
  const EVOLVE_MATERIAL_COST = 3;

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // HUD & Controls
  const goldEl = document.getElementById('goldVal');
  const materialsEl = document.getElementById('materialsVal');
  const livesEl = document.getElementById('livesVal');
  const waveEl = document.getElementById('waveVal');
  const scoreEl = document.getElementById('scoreVal');
  const speedBtn = document.getElementById('speedBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const muteBtn = document.getElementById('muteBtn');
  const lobbyBtn = document.getElementById('lobbyBtn');

  const alertBanner = document.getElementById('alertBanner');
  const modeBanner = document.getElementById('modeBanner');

  const startOverlay = document.getElementById('startOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const endOverlay = document.getElementById('endOverlay');
  const startGameBtn = document.getElementById('startGameBtn');
  const resumeBtn = document.getElementById('resumeBtn');
  const restartBtn = document.getElementById('restartBtn');
  const playAgainBtn = document.getElementById('playAgainBtn');
  const chooseMapBtn = document.getElementById('chooseMapBtn');

  const endEyebrowEl = document.getElementById('endEyebrow');
  const endTitleEl = document.getElementById('endTitle');
  const endDescEl = document.getElementById('endDesc');
  const endWaveEl = document.getElementById('endWave');
  const endKillsEl = document.getElementById('endKills');
  const endScoreEl = document.getElementById('endScore');

  const nextWaveBtn = document.getElementById('nextWaveBtn');
  const nextWaveInfoEl = document.getElementById('nextWaveInfo');
  const waveTimerBoxEl = document.getElementById('waveTimerBox');
  const autoWaveChk = document.getElementById('autoWaveChk');
  const battleLogEl = document.getElementById('battleLog');

  // Inspector
  const inspectorTitleEl = document.getElementById('inspectorTitle');
  const inspectorLevelEl = document.getElementById('inspectorLevel');
  const inspectorEmptyEl = document.getElementById('inspectorEmpty');
  const inspectorBodyEl = document.getElementById('inspectorBody');
  const inspDmgEl = document.getElementById('inspDmg');
  const inspRangeEl = document.getElementById('inspRange');
  const inspRateEl = document.getElementById('inspRate');
  const inspKillsEl = document.getElementById('inspKills');
  const inspSpecialEl = document.getElementById('inspSpecial');
  const priorityBtn = document.getElementById('priorityBtn');
  const upgradeBtn = document.getElementById('upgradeBtn');
  const sellBtn = document.getElementById('sellBtn');

  // Skills
  const skillStrikeBtn = document.getElementById('skillStrikeBtn');
  const skillStrikeCdEl = document.getElementById('skillStrikeCd');
  const skillOverclockBtn = document.getElementById('skillOverclockBtn');
  const skillOverclockCdEl = document.getElementById('skillOverclockCd');

  // Map Definitions
  const MAPS = {
    canyon: {
      id: 'canyon',
      name: '네온 캐니언',
      startGold: 240,
      lives: 20,
      lanes: [
        [
          [0, 2],
          [4, 2],
          [4, 6],
          [9, 6],
          [9, 2],
          [14, 2],
        ],
      ],
    },
    crossroad: {
      id: 'crossroad',
      name: '크로스로드 요새',
      startGold: 260,
      lives: 20,
      lanes: [
        [
          [0, 1],
          [4, 1],
          [4, 4],
          [14, 4],
        ],
        [
          [0, 7],
          [4, 7],
          [4, 4],
          [14, 4],
        ],
      ],
    },
    spiral: {
      id: 'spiral',
      name: '스파이럴 코어',
      startGold: 280,
      lives: 18,
      lanes: [
        [
          [0, 1],
          [13, 1],
          [13, 7],
          [2, 7],
          [2, 3],
          [10, 3],
          [10, 5],
          [6, 5],
        ],
      ],
    },
  };

  // Tower Blueprints
  const TOWER_TYPES = {
    pulse: {
      id: 'pulse',
      name: '펄스 캐논',
      cost: 70,
      color: '#38bdf8',
      range: 145,
      damage: 18,
      fireRate: 2.6,
      special: '빠른 연사 속도로 단일 목표를 제압합니다.',
      upgradeCost: [0, 63, 105, 158],
    },
    cryo: {
      id: 'cryo',
      name: '크라이오 타워',
      cost: 90,
      color: '#67e8f9',
      range: 128,
      damage: 10,
      fireRate: 1.05,
      slowFactor: 0.32,
      slowDuration: 2.2,
      special: '주변 모든 적에게 냉기 파동과 이동속도 감속(32~50%)을 적용합니다.',
      upgradeCost: [0, 79, 121, 179],
    },
    mortar: {
      id: 'mortar',
      name: '플라즈마 박격포',
      cost: 120,
      color: '#fb923c',
      range: 205,
      damage: 48,
      fireRate: 0.65,
      splashRadius: 68,
      special: '장거리 포격으로 착탄 지점 광역 폭발 피해를 입힙니다.',
      upgradeCost: [0, 100, 152, 226],
    },
    tesla: {
      id: 'tesla',
      name: '테슬라 코일',
      cost: 140,
      color: '#c084fc',
      range: 155,
      damage: 30,
      fireRate: 1.2,
      chains: 3,
      special: '고압 전류로 최대 3~6명의 인접한 적에게 연쇄 타격합니다.',
      upgradeCost: [0, 116, 173, 252],
    },
    railgun: {
      id: 'railgun',
      name: '레일 저격탑',
      cost: 175,
      color: '#f43f5e',
      range: 285,
      damage: 98,
      fireRate: 0.52,
      special: '장갑을 관통하는 초장거리 고화력 레일건을 발사합니다.',
      upgradeCost: [0, 137, 200, 289],
    },
  };

  const PRIORITIES = [
    { id: 'first', label: '선두' },
    { id: 'strong', label: '체력 높음' },
    { id: 'weak', label: '체력 낮음' },
    { id: 'close', label: '가까움' },
  ];

  // Enemy Templates
  const ENEMY_TYPES = {
    scout: { name: '스카웃', hp: 48, speed: 96, reward: 7, radius: 11, color: '#38bdf8', armor: 0, shield: 0, score: 15, materialDrop: 0 },
    trooper: { name: '솔저 봇', hp: 92, speed: 68, reward: 10, radius: 13, color: '#34d399', armor: 0.08, shield: 0, score: 22, materialDrop: 0 },
    swarm: { name: '스웜', hp: 36, speed: 108, reward: 5, radius: 9, color: '#fde047', armor: 0, shield: 0, score: 10, materialDrop: 0 },
    shield: { name: '실드 러너', hp: 110, speed: 82, reward: 13, radius: 14, color: '#a78bfa', armor: 0.1, shield: 55, score: 35, materialDrop: 0 },
    tank: { name: '헤비 탱크', hp: 290, speed: 44, reward: 19, radius: 17, color: '#fb923c', armor: 0.32, shield: 0, score: 55, materialDrop: 0 },
    midBoss: { name: '엘리트 보스', hp: 640, speed: 44, reward: 55, radius: 19, color: '#ec4899', armor: 0.22, shield: 140, score: 150, isBoss: true, materialDrop: 2 },
    boss: { name: '오버로드 보스', hp: 1250, speed: 36, reward: 96, radius: 23, color: '#f43f5e', armor: 0.28, shield: 260, score: 300, isBoss: true, materialDrop: 3 },
  };

  // Web Audio Sound Engine
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }

    tone(f1, f2, dur, type = 'sine', vol = 0.08) {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(25, f2), now + dur);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur);
    }

    build() { this.tone(320, 640, 0.12, 'triangle', 0.1); }
    upgrade() { this.tone(440, 920, 0.16, 'triangle', 0.11); }
    sell() { this.tone(520, 240, 0.12, 'sine', 0.09); }
    shoot(kind) {
      if (kind === 'pulse') this.tone(680, 280, 0.06, 'triangle', 0.04);
      else if (kind === 'cryo') this.tone(460, 260, 0.11, 'sine', 0.045);
      else if (kind === 'mortar') this.tone(220, 80, 0.14, 'sawtooth', 0.06);
      else if (kind === 'tesla') this.tone(860, 420, 0.09, 'square', 0.045);
      else if (kind === 'railgun') this.tone(980, 180, 0.15, 'sawtooth', 0.075);
    }
    explosion() { this.tone(150, 45, 0.2, 'sawtooth', 0.09); }
    waveStart() { this.tone(330, 660, 0.2, 'triangle', 0.1); }
    evolve() {
      this.tone(440, 880, 0.16, 'triangle', 0.13);
      setTimeout(() => this.tone(660, 1320, 0.26, 'sine', 0.14), 100);
    }
    victory() {
      this.tone(523, 784, 0.18, 'triangle', 0.12);
      setTimeout(() => this.tone(784, 1046, 0.25, 'triangle', 0.12), 140);
    }
    defeat() { this.tone(280, 75, 0.4, 'sawtooth', 0.12); }
  }

  const sfx = new SoundEngine();

  // Game State
  const state = {
    screen: 'lobby', // 'lobby' | 'playing' | 'paused' | 'ended'
    mapId: 'canyon',
    gold: 240,
    materials: 0,
    lives: 20,
    maxLives: 20,
    wave: 0,
    score: 0,
    kills: 0,
    speedMul: 1,
    selectedBuildType: null,
    selectedTowerId: null,
    targetingSkill: null, // null | 'strike'
    strikeCd: 0,
    overclockCd: 0,
    overclockTimer: 0,
    waveActive: false,
    waveTimer: 0,
    waveTimeLimit: 0,
    spawnQueue: [],
    spawnTimer: 0,
    autoWaveDelay: 0,
    hoverTile: null,
    alertTimer: 0,
    shakeTimer: 0,
    nextId: 1,
  };

  let grid = []; // [row][col] = 'buildable' | 'path' | 'occupied'
  let lanesWorld = []; // array of waypoint arrays [{x,y}, ...]
  let towers = [];
  let enemies = [];
  let projectiles = [];
  let beams = [];
  let rings = [];
  let particles = [];
  let popups = [];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function addLog(msg) {
    const li = document.createElement('li');
    li.textContent = msg;
    battleLogEl.prepend(li);
    while (battleLogEl.children.length > 24) {
      battleLogEl.removeChild(battleLogEl.lastChild);
    }
  }

  function showAlert(msg, duration = 2.4) {
    alertBanner.textContent = msg;
    alertBanner.classList.add('show');
    state.alertTimer = duration;
  }

  function buildGridForMap(mapId) {
    const map = MAPS[mapId] || MAPS.canyon;
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill('buildable'));
    lanesWorld = map.lanes.map((lane) => {
      for (let i = 0; i < lane.length - 1; i++) {
        const [c1, r1] = lane[i];
        const [c2, r2] = lane[i + 1];
        const dc = Math.sign(c2 - c1);
        const dr = Math.sign(r2 - r1);
        let c = c1;
        let r = r1;
        grid[r][c] = 'path';
        while (c !== c2 || r !== r2) {
          c += dc;
          r += dr;
          grid[r][c] = 'path';
        }
      }
      return lane.map(([c, r]) => ({ x: c * TILE + TILE / 2, y: r * TILE + TILE / 2 }));
    });
  }

  function getWaveDifficulty(waveNum) {
    const w = Math.max(1, waveNum);
    return {
      hpScale: Math.pow(1.16, w - 1) * (1 + (w - 1) * 0.08),
      speedScale: 1 + Math.min(0.65, (w - 1) * 0.04),
      armorBonus: w >= 4 ? Math.min(0.24, (w - 3) * 0.015) : 0,
      intervalFactor: Math.max(0.45, 1 - (w - 1) * 0.04),
      rewardScale: 1 + (w - 1) * 0.04,
    };
  }

  function buildWaveComposition(waveNum) {
    const groups = [];
    const { intervalFactor } = getWaveDifficulty(waveNum);
    if (waveNum === 1) {
      groups.push({ type: 'trooper', count: 8, interval: 0.85 });
    } else if (waveNum === 2) {
      groups.push({ type: 'scout', count: 12, interval: 0.58 });
      groups.push({ type: 'trooper', count: 6, interval: 0.78 });
    } else if (waveNum === 3) {
      groups.push({ type: 'swarm', count: 20, interval: 0.32 });
      groups.push({ type: 'trooper', count: 8, interval: 0.72 });
      groups.push({ type: 'midBoss', count: 1, interval: 1.5 });
    } else if (waveNum === 4) {
      groups.push({ type: 'trooper', count: 10, interval: 0.65 });
      groups.push({ type: 'tank', count: 4, interval: 1.25 });
      groups.push({ type: 'scout', count: 8, interval: 0.5 });
    } else {
      const scale = Math.floor(waveNum * 1.75);
      groups.push({ type: 'swarm', count: 8 + Math.floor(waveNum * 1.3), interval: +(0.34 * intervalFactor).toFixed(2) });
      groups.push({ type: 'scout', count: 6 + Math.floor(waveNum * 1.05), interval: +(0.52 * intervalFactor).toFixed(2) });
      groups.push({ type: 'trooper', count: 6 + scale, interval: +(0.68 * intervalFactor).toFixed(2) });
      if (waveNum >= 5) {
        groups.push({ type: 'shield', count: Math.floor(waveNum * 0.9), interval: +(0.82 * intervalFactor).toFixed(2) });
      }
      groups.push({ type: 'tank', count: Math.floor(waveNum * 0.75), interval: +(1.15 * intervalFactor).toFixed(2) });
      if (waveNum % 5 === 0) {
        groups.push({ type: 'boss', count: 1, interval: 2.0 });
      } else if ([6, 9, 12].includes(waveNum)) {
        groups.push({ type: 'midBoss', count: 1, interval: 1.8 });
      }
    }
    return groups;
  }

  function formatWavePreview(waveNum) {
    if (waveNum > MAX_WAVES) return '모든 웨이브 완료!';
    const groups = buildWaveComposition(waveNum);
    const diff = getWaveDifficulty(waveNum);
    const threatTag = `[체력 x${diff.hpScale.toFixed(1)} · 속도 +${Math.round((diff.speedScale - 1) * 100)}%]`;
    return `다음 웨이브 (${waveNum}/${MAX_WAVES}) ${threatTag}: ` + groups.map((g) => `${ENEMY_TYPES[g.type].name} x${g.count}`).join(', ');
  }

  function startMatch() {
    sfx.ensure();
    const map = MAPS[state.mapId] || MAPS.canyon;
    buildGridForMap(map.id);

    state.screen = 'playing';
    state.gold = map.startGold;
    state.materials = 0;
    state.lives = map.lives;
    state.maxLives = map.lives;
    state.wave = 0;
    state.score = 0;
    state.kills = 0;
    state.selectedBuildType = null;
    state.selectedTowerId = null;
    state.targetingSkill = null;
    state.strikeCd = 0;
    state.overclockCd = 0;
    state.overclockTimer = 0;
    state.waveActive = false;
    state.waveTimer = 0;
    state.waveTimeLimit = 0;
    state.spawnQueue = [];
    state.spawnTimer = 0;
    state.autoWaveDelay = 0;
    state.alertTimer = 0;
    state.shakeTimer = 0;

    towers = [];
    enemies = [];
    projectiles = [];
    beams = [];
    rings = [];
    particles = [];
    popups = [];

    battleLogEl.innerHTML = '';
    addLog(`[${map.name}] 방어 작전을 시작합니다.`);

    startOverlay.classList.remove('visible');
    pauseOverlay.classList.remove('visible');
    endOverlay.classList.remove('visible');
    updateUI();
  }

  function launchNextWave() {
    if (state.screen !== 'playing') return;
    if (state.wave >= MAX_WAVES) return;
    if (state.waveActive && state.spawnQueue.length > 0) return;

    if (state.waveActive && state.spawnQueue.length === 0) {
      // Early call bonus!
      state.gold += 20;
      addLog('조기 웨이브 호출 보너스 +20G!');
    }

    state.wave += 1;
    state.waveActive = true;
    state.autoWaveDelay = 0;
    const groups = buildWaveComposition(state.wave);
    const queue = [];
    let laneCounter = 0;
    for (const g of groups) {
      for (let i = 0; i < g.count; i++) {
        queue.push({
          type: g.type,
          delay: g.interval,
          laneIdx: laneCounter % lanesWorld.length,
        });
        laneCounter += 1;
      }
    }
    state.spawnQueue.push(...queue);
    state.spawnTimer = 0.2;
    const spawnDuration = queue.reduce((sum, q) => sum + q.delay, 0);
    state.waveTimeLimit = Math.round(spawnDuration + 20);
    state.waveTimer = state.waveTimeLimit;
    sfx.waveStart();

    const hasMajorBoss = groups.some((g) => g.type === 'boss');
    const hasMidBoss = groups.some((g) => g.type === 'midBoss');
    if (hasMajorBoss) {
      showAlert(`⚠️ 웨이브 ${state.wave}: 오버로드 보스 출현! (처치 시 🧬+3)`, 3.2);
      addLog(`⚠️ 웨이브 ${state.wave} — 오버로드 보스 접근 중! (처치 시 재료 +3)`);
    } else if (hasMidBoss) {
      showAlert(`⚠️ 웨이브 ${state.wave}: 엘리트 보스 출현! (처치 시 🧬+2)`, 3.0);
      addLog(`⚠️ 웨이브 ${state.wave} — 엘리트 보스 접근 중! (처치 시 재료 +2)`);
    } else {
      addLog(`웨이브 ${state.wave} 시작! (제한 ${state.waveTimeLimit}초)`);
    }
    updateUI();
  }

  function spawnEnemy(item) {
    const tpl = ENEMY_TYPES[item.type];
    const lane = lanesWorld[item.laneIdx] || lanesWorld[0];
    const diff = getWaveDifficulty(state.wave);
    const maxHp = Math.round(tpl.hp * diff.hpScale);
    const maxShield = Math.round(tpl.shield * diff.hpScale);

    enemies.push({
      id: state.nextId++,
      type: item.type,
      name: tpl.name,
      lane,
      wpIndex: 1,
      x: lane[0].x,
      y: lane[0].y,
      progress: 0,
      hp: maxHp,
      maxHp,
      shield: maxShield,
      maxShield,
      baseSpeed: Math.round(tpl.speed * diff.speedScale),
      armor: Math.min(0.55, tpl.armor + diff.armorBonus),
      reward: Math.round(tpl.reward * diff.rewardScale),
      radius: tpl.radius,
      color: tpl.color,
      score: Math.round(tpl.score * diff.rewardScale),
      isBoss: Boolean(tpl.isBoss),
      materialDrop: tpl.materialDrop || 0,
      slowTimer: 0,
      slowFactor: 0,
      hitFlash: 0,
    });
  }

  function getTowerStats(tower) {
    const bp = TOWER_TYPES[tower.type];
    const lvMul = 1 + (tower.level - 1) * 0.45;
    const rateMul = (1 + (tower.level - 1) * 0.18) * (state.overclockTimer > 0 ? 1.45 : 1);
    const evoDmgMul = tower.evolved ? 1.75 : 1;
    const evoRangeMul = tower.evolved ? 1.25 : 1;
    const evoRateMul = tower.evolved ? 1.35 : 1;

    let slowFactor = bp.slowFactor ? Math.min(0.5, +(bp.slowFactor + (tower.level - 1) * 0.06).toFixed(2)) : 0;
    if (tower.evolved && slowFactor > 0) {
      slowFactor = Math.min(0.65, +(slowFactor + 0.12).toFixed(2));
    }

    return {
      damage: Math.round(bp.damage * lvMul * evoDmgMul),
      range: Math.round(bp.range * (1 + (tower.level - 1) * 0.12) * evoRangeMul),
      fireRate: +(bp.fireRate * rateMul * evoRateMul).toFixed(2),
      splashRadius: bp.splashRadius
        ? Math.round(bp.splashRadius * (1 + (tower.level - 1) * 0.15) * (tower.evolved ? 1.35 : 1))
        : 0,
      chains: bp.chains ? bp.chains + (tower.level - 1) + (tower.evolved ? 2 : 0) : 0,
      slowFactor,
      slowDuration: bp.slowDuration ? +(bp.slowDuration * (tower.evolved ? 1.4 : 1)).toFixed(1) : 0,
    };
  }

  function selectBuildTower(typeId) {
    if (state.screen !== 'playing') return;
    state.targetingSkill = null;
    if (state.selectedBuildType === typeId) {
      state.selectedBuildType = null;
    } else {
      state.selectedBuildType = typeId;
      state.selectedTowerId = null;
    }
    updateUI();
  }

  function getSelectedTower() {
    return towers.find((t) => t.id === state.selectedTowerId) || null;
  }

  function placeTowerAt(col, row) {
    const typeId = state.selectedBuildType;
    if (!typeId) return;
    const bp = TOWER_TYPES[typeId];
    if (!bp) return;

    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return;
    if (grid[row][col] !== 'buildable') {
      showAlert('경로나 기존 타워 위에는 설치할 수 없습니다.', 1.4);
      return;
    }
    if (state.gold < bp.cost) {
      showAlert(`골드가 부족합니다! (${bp.cost}G 필요)`, 1.5);
      return;
    }

    state.gold -= bp.cost;
    grid[row][col] = 'occupied';
    const newTower = {
      id: state.nextId++,
      type: typeId,
      col,
      row,
      x: col * TILE + TILE / 2,
      y: row * TILE + TILE / 2,
      level: 1,
      evolved: false,
      invested: bp.cost,
      cooldown: 0,
      angle: 0,
      kills: 0,
      priorityIdx: 0,
    };
    towers.push(newTower);
    state.selectedTowerId = newTower.id;
    sfx.build();
    spawnParticles(newTower.x, newTower.y, bp.color, 12, 40, 140);
    addLog(`${bp.name} 배치 (-${bp.cost}G)`);
    updateUI();
  }

  function upgradeSelectedTower() {
    const tower = getSelectedTower();
    if (!tower) return;
    const bp = TOWER_TYPES[tower.type];

    if (tower.level < MAX_TOWER_LEVEL) {
      const cost = bp.upgradeCost[tower.level];
      if (state.gold < cost) {
        showAlert(`업그레이드 골드 부족 (${cost}G 필요)`, 1.4);
        return;
      }
      state.gold -= cost;
      tower.invested += cost;
      tower.level += 1;
      sfx.upgrade();
      spawnParticles(tower.x, tower.y, '#34d399', 16, 50, 170);
      addPopup(tower.x, tower.y - 20, `Lv.${tower.level}!`, '#34d399');
      addLog(`${bp.name} Lv.${tower.level} 업그레이드 (-${cost}G)`);
      updateUI();
      return;
    }

    if (!tower.evolved) {
      if (state.materials < EVOLVE_MATERIAL_COST) {
        showAlert(`진화 재료가 부족합니다! (🧬 ${EVOLVE_MATERIAL_COST}개 필요)`, 1.6);
        return;
      }
      state.materials -= EVOLVE_MATERIAL_COST;
      tower.evolved = true;
      sfx.evolve();
      spawnParticles(tower.x, tower.y, '#e879f9', 26, 60, 220);
      addPopup(tower.x, tower.y - 24, '★ EVOLVED!', '#fde047');
      addLog(`🌟 ${bp.name} 진화 완료! 전체 능력이 대폭 강화되었습니다!`);
      updateUI();
    }
  }

  function sellSelectedTower() {
    const tower = getSelectedTower();
    if (!tower) return;
    const bp = TOWER_TYPES[tower.type];
    const refund = Math.round(tower.invested * 0.7);
    state.gold += refund;
    grid[tower.row][tower.col] = 'buildable';
    towers = towers.filter((t) => t.id !== tower.id);
    state.selectedTowerId = null;
    sfx.sell();
    addPopup(tower.x, tower.y - 16, `+${refund}G`, '#fbbf24');
    addLog(`${bp.name} 판매 (+${refund}G)`);
    updateUI();
  }

  function cyclePriority() {
    const tower = getSelectedTower();
    if (!tower) return;
    tower.priorityIdx = (tower.priorityIdx + 1) % PRIORITIES.length;
    updateUI();
  }

  function triggerOrbitalStrike(x, y) {
    const radius = 96;
    const dmg = 175 + state.wave * 18;
    state.strikeCd = 22;
    state.targetingSkill = null;
    state.shakeTimer = 0.28;
    sfx.explosion();

    rings.push({ x, y, r: 10, maxR: radius, color: '#f43f5e', life: 0.42, maxLife: 0.42 });
    spawnParticles(x, y, '#fb923c', 28, 70, 260);

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (Math.hypot(e.x - x, e.y - y) <= radius + e.radius) {
        damageEnemy(e, dmg, true, null);
        e.slowTimer = Math.max(e.slowTimer, 1.5);
        e.slowFactor = Math.max(e.slowFactor, 0.5);
      }
    }
    addLog('☄️ 오비탈 폭격이 명중했습니다!');
    updateUI();
  }

  function triggerOverclock() {
    if (state.screen !== 'playing' || state.overclockCd > 0) return;
    state.overclockCd = 26;
    state.overclockTimer = 8.0;
    sfx.upgrade();
    showAlert('⚡ 오버클럭 발동! 8초간 모든 타워 공격 속도 +45%', 2.2);
    addLog('⚡ 오버클럭 활성화 (+45% 공속)');
    updateUI();
  }

  function damageEnemy(enemy, rawDmg, ignoreArmor = false, sourceTower = null) {
    if (enemy.hp <= 0) return;
    let dmg = ignoreArmor ? rawDmg : rawDmg * (1 - enemy.armor);
    dmg = Math.max(1, dmg);

    if (enemy.shield > 0) {
      const absorbed = Math.min(enemy.shield, dmg);
      enemy.shield -= absorbed;
      dmg -= absorbed;
    }

    enemy.hp -= dmg;
    enemy.hitFlash = 0.1;

    if (enemy.hp <= 0) {
      state.gold += enemy.reward;
      state.score += enemy.score;
      state.kills += 1;
      if (sourceTower) sourceTower.kills += 1;
      addPopup(enemy.x, enemy.y - 14, `+${enemy.reward}G`, '#fbbf24');
      if (enemy.materialDrop > 0) {
        state.materials += enemy.materialDrop;
        addPopup(enemy.x, enemy.y - 32, `+${enemy.materialDrop}🧬`, '#e879f9');
        addLog(`🧬 ${enemy.name} 처치! 진화 재료 +${enemy.materialDrop}개 획득`);
      }
      spawnParticles(enemy.x, enemy.y, enemy.color, enemy.isBoss ? 26 : 10, 40, 170);

      const idx = enemies.indexOf(enemy);
      if (idx !== -1) enemies.splice(idx, 1);
    }
  }

  function pickTarget(tower, stats) {
    const inRange = enemies.filter((e) => Math.hypot(e.x - tower.x, e.y - tower.y) <= stats.range + e.radius);
    if (inRange.length === 0) return null;

    const prio = PRIORITIES[tower.priorityIdx].id;
    if (prio === 'first') {
      return inRange.reduce((best, cur) => (cur.progress > best.progress ? cur : best));
    }
    if (prio === 'strong') {
      return inRange.reduce((best, cur) => (cur.hp + cur.shield > best.hp + best.shield ? cur : best));
    }
    if (prio === 'weak') {
      return inRange.reduce((best, cur) => (cur.hp + cur.shield < best.hp + best.shield ? cur : best));
    }
    return inRange.reduce((best, cur) => {
      const d1 = Math.hypot(cur.x - tower.x, cur.y - tower.y);
      const d2 = Math.hypot(best.x - tower.x, best.y - tower.y);
      return d1 < d2 ? cur : best;
    });
  }

  function fireTower(tower, stats, target) {
    const dx = target.x - tower.x;
    const dy = target.y - tower.y;
    tower.angle = Math.atan2(dy, dx);
    sfx.shoot(tower.type);

    if (tower.type === 'pulse') {
      projectiles.push({
        kind: 'pulse',
        x: tower.x + Math.cos(tower.angle) * 16,
        y: tower.y + Math.sin(tower.angle) * 16,
        targetId: target.id,
        tx: target.x,
        ty: target.y,
        speed: 520,
        damage: stats.damage,
        color: '#38bdf8',
        sourceTower: tower,
      });
    } else if (tower.type === 'cryo') {
      rings.push({ x: tower.x, y: tower.y, r: 12, maxR: stats.range, color: '#67e8f9', life: 0.35, maxLife: 0.35 });
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        if (Math.hypot(e.x - tower.x, e.y - tower.y) <= stats.range + e.radius) {
          e.slowTimer = Math.max(e.slowTimer, stats.slowDuration);
          e.slowFactor = Math.max(e.slowFactor, stats.slowFactor);
          damageEnemy(e, stats.damage, false, tower);
        }
      }
    } else if (tower.type === 'mortar') {
      projectiles.push({
        kind: 'mortar',
        x: tower.x,
        y: tower.y,
        tx: target.x,
        ty: target.y,
        speed: 280,
        damage: stats.damage,
        splashRadius: stats.splashRadius,
        color: '#fb923c',
        sourceTower: tower,
      });
    } else if (tower.type === 'tesla') {
      const hitSet = new Set();
      let cur = target;
      let prevX = tower.x;
      let prevY = tower.y;
      let dmg = stats.damage;

      for (let c = 0; c < stats.chains && cur; c++) {
        hitSet.add(cur.id);
        beams.push({ x1: prevX, y1: prevY, x2: cur.x, y2: cur.y, color: '#c084fc', width: 3, life: 0.16, maxLife: 0.16, jagged: true });
        prevX = cur.x;
        prevY = cur.y;
        const nextCandidate = enemies.find(
          (e) => !hitSet.has(e.id) && e.hp > 0 && Math.hypot(e.x - cur.x, e.y - cur.y) <= 105
        );
        damageEnemy(cur, dmg, false, tower);
        dmg = Math.round(dmg * 0.78);
        cur = nextCandidate;
      }
    } else if (tower.type === 'railgun') {
      beams.push({
        x1: tower.x + Math.cos(tower.angle) * 18,
        y1: tower.y + Math.sin(tower.angle) * 18,
        x2: target.x,
        y2: target.y,
        color: '#f43f5e',
        width: 4,
        life: 0.18,
        maxLife: 0.18,
        jagged: false,
      });
      damageEnemy(target, stats.damage, true, tower);
    }
  }

  function addPopup(x, y, text, color) {
    popups.push({ x, y, text, color, life: 0.75, maxLife: 0.75 });
  }

  function spawnParticles(x, y, color, count, minS, maxS) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = minS + Math.random() * (maxS - minS);
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        size: 2 + Math.random() * 3,
        color,
      });
    }
  }

  function endMatch(victory) {
    state.screen = 'ended';
    if (victory) {
      sfx.victory();
      endEyebrowEl.textContent = 'VICTORY';
      endTitleEl.textContent = '기지 방어 성공!';
      endDescEl.textContent = `${MAX_WAVES}개의 모든 침공 웨이브를 완벽하게 막아냈습니다.`;
    } else {
      sfx.defeat();
      endEyebrowEl.textContent = 'DEFEAT';
      endTitleEl.textContent = '코어가 파괴되었습니다';
      endDescEl.textContent = `웨이브 ${state.wave}에서 코어 내구도가 0이 되었습니다.`;
    }
    endWaveEl.textContent = `${state.wave} / ${MAX_WAVES}`;
    endKillsEl.textContent = state.kills.toLocaleString('ko-KR');
    endScoreEl.textContent = state.score.toLocaleString('ko-KR');
    endOverlay.classList.add('visible');
    updateUI();
  }

  function update(rawDt) {
    if (state.alertTimer > 0) {
      state.alertTimer = Math.max(0, state.alertTimer - rawDt);
      if (state.alertTimer === 0) alertBanner.classList.remove('show');
    }

    if (state.screen !== 'playing') return;

    const dt = rawDt * state.speedMul;

    if (state.strikeCd > 0) state.strikeCd = Math.max(0, state.strikeCd - dt);
    if (state.overclockCd > 0) state.overclockCd = Math.max(0, state.overclockCd - dt);
    if (state.overclockTimer > 0) state.overclockTimer = Math.max(0, state.overclockTimer - dt);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - rawDt);

    if (state.waveActive && state.waveTimer > 0) {
      state.waveTimer = Math.max(0, state.waveTimer - dt);
    }

    // Wave spawning
    if (state.waveActive && state.spawnQueue.length > 0) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        const next = state.spawnQueue.shift();
        spawnEnemy(next);
        state.spawnTimer = state.spawnQueue.length > 0 ? state.spawnQueue[0].delay : 0;
      }
    }

    // Check wave completion
    if (state.waveActive && state.spawnQueue.length === 0 && enemies.length === 0) {
      state.waveActive = false;
      const clearBonus = 30 + state.wave * 8;
      state.gold += clearBonus;
      state.score += state.wave * 50;
      if (state.waveTimer > 0) {
        state.materials += 1;
        addLog(`⏱ 제한 시간 내 웨이브 ${state.wave} 클리어! (+${clearBonus}G · 🧬재료 +1)`);
        showAlert(`⏱ 시간 내 클리어! 진화 재료 +1🧬`, 2.0);
      } else {
        addLog(`웨이브 ${state.wave} 클리어! (+${clearBonus}G · 시간 초과)`);
      }

      if (state.wave >= MAX_WAVES) {
        endMatch(true);
        return;
      }

      if (autoWaveChk.checked) {
        state.autoWaveDelay = 1.6;
      }
      updateUI();
    }

    if (!state.waveActive && autoWaveChk.checked && state.wave < MAX_WAVES) {
      state.autoWaveDelay -= dt;
      if (state.autoWaveDelay <= 0) {
        launchNextWave();
      }
    }

    // Move enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);

      const speedMul = e.slowTimer > 0 ? 1 - e.slowFactor : 1;
      let moveDist = e.baseSpeed * speedMul * dt;

      while (moveDist > 0 && e.wpIndex < e.lane.length) {
        const wp = e.lane[e.wpIndex];
        const dx = wp.x - e.x;
        const dy = wp.y - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= moveDist) {
          e.x = wp.x;
          e.y = wp.y;
          e.progress += dist;
          moveDist -= dist;
          e.wpIndex += 1;
        } else {
          e.x += (dx / dist) * moveDist;
          e.y += (dy / dist) * moveDist;
          e.progress += moveDist;
          moveDist = 0;
        }
      }

      // Reached core!
      if (e.wpIndex >= e.lane.length) {
        const lifeLoss = e.isBoss ? 5 : 1;
        state.lives = Math.max(0, state.lives - lifeLoss);
        state.shakeTimer = 0.25;
        enemies.splice(i, 1);
        addLog(`⚠️ ${e.name}이(가) 코어에 침투했습니다! (-${lifeLoss} ❤️)`);
        if (state.lives <= 0) {
          endMatch(false);
          return;
        }
        updateUI();
      }
    }

    // Update towers
    for (const t of towers) {
      const stats = getTowerStats(t);
      if (t.cooldown > 0) t.cooldown -= dt;
      if (t.cooldown <= 0) {
        const target = pickTarget(t, stats);
        if (target) {
          fireTower(t, stats, target);
          t.cooldown = 1 / stats.fireRate;
        }
      }
    }

    // Update projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      if (p.kind === 'pulse') {
        const target = enemies.find((e) => e.id === p.targetId);
        if (target) {
          p.tx = target.x;
          p.ty = target.y;
        }
      }

      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const dist = Math.hypot(dx, dy);
      const step = p.speed * dt;

      if (dist <= step) {
        if (p.kind === 'pulse') {
          const target = enemies.find((e) => e.id === p.targetId);
          if (target) damageEnemy(target, p.damage, false, p.sourceTower);
          spawnParticles(p.tx, p.ty, p.color, 4, 25, 80);
        } else if (p.kind === 'mortar') {
          sfx.explosion();
          rings.push({ x: p.tx, y: p.ty, r: 8, maxR: p.splashRadius, color: '#fb923c', life: 0.3, maxLife: 0.3 });
          spawnParticles(p.tx, p.ty, '#fb923c', 16, 40, 180);
          for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (Math.hypot(e.x - p.tx, e.y - p.ty) <= p.splashRadius + e.radius) {
              damageEnemy(e, p.damage, false, p.sourceTower);
            }
          }
        }
        projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
      }
    }

    // Visual effects decay
    for (let i = beams.length - 1; i >= 0; i--) {
      beams[i].life -= dt;
      if (beams[i].life <= 0) beams.splice(i, 1);
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life -= dt;
      r.r = r.maxR * (1 - r.life / r.maxLife);
      if (r.life <= 0) rings.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 28 * dt;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    updateLiveHUD();
  }

  function updateLiveHUD() {
    goldEl.textContent = state.gold.toLocaleString('ko-KR');
    materialsEl.textContent = String(state.materials);
    livesEl.textContent = String(state.lives);
    waveEl.textContent = `${state.wave} / ${MAX_WAVES}`;
    scoreEl.textContent = state.score.toLocaleString('ko-KR');

    if (!state.waveActive) {
      waveTimerBoxEl.textContent = '⏱ 시간 내 처치 시 🧬 재료 +1';
      waveTimerBoxEl.classList.remove('urgent');
    } else if (state.waveTimer > 0) {
      waveTimerBoxEl.textContent = `⏱ 남은 시간: ${state.waveTimer.toFixed(1)}초 (성공 시 🧬+1)`;
      waveTimerBoxEl.classList.toggle('urgent', state.waveTimer <= 8);
    } else {
      waveTimerBoxEl.textContent = '⏱ 제한 시간 초과 (재료 보상 없음)';
      waveTimerBoxEl.classList.add('urgent');
    }

    skillStrikeBtn.disabled = state.strikeCd > 0 || state.screen !== 'playing';
    skillStrikeBtn.classList.toggle('active-target', state.targetingSkill === 'strike');
    skillStrikeCdEl.textContent = state.strikeCd > 0 ? `${Math.ceil(state.strikeCd)}초` : '준비 완료';

    skillOverclockBtn.disabled = state.overclockCd > 0 || state.screen !== 'playing';
    skillOverclockCdEl.textContent =
      state.overclockTimer > 0
        ? `활성 ${state.overclockTimer.toFixed(1)}s`
        : state.overclockCd > 0
        ? `${Math.ceil(state.overclockCd)}초`
        : '준비 완료';

    // Update affordable styling on dock
    document.querySelectorAll('#towerDock .tower-btn').forEach((btn) => {
      const bp = TOWER_TYPES[btn.dataset.tower];
      btn.classList.toggle('cant-afford', bp ? state.gold < bp.cost : false);
    });
  }

  function updateUI() {
    updateLiveHUD();

    // Tower dock active state
    document.querySelectorAll('#towerDock .tower-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tower === state.selectedBuildType);
    });

    // Mode banner
    if (state.targetingSkill === 'strike') {
      modeBanner.textContent = '☄️ 폭격할 지점을 클릭하세요 (Esc: 취소)';
      modeBanner.classList.remove('hidden');
    } else if (state.selectedBuildType) {
      const bp = TOWER_TYPES[state.selectedBuildType];
      modeBanner.textContent = `배치 모드: ${bp.name} (${bp.cost}G) — 빈 타일 클릭 (Esc: 취소)`;
      modeBanner.classList.remove('hidden');
    } else {
      modeBanner.classList.add('hidden');
    }

    // Wave button & preview
    if (state.wave >= MAX_WAVES && state.waveActive) {
      nextWaveBtn.disabled = true;
      nextWaveBtn.textContent = '최종 웨이브 진행 중';
      nextWaveInfoEl.textContent = '최종 방어선! 모든 적을 섬멸하세요.';
    } else if (state.waveActive && state.spawnQueue.length > 0) {
      nextWaveBtn.disabled = true;
      nextWaveBtn.textContent = `웨이브 ${state.wave} 진행 중...`;
      nextWaveInfoEl.textContent = formatWavePreview(state.wave + 1);
    } else if (state.waveActive && state.spawnQueue.length === 0) {
      nextWaveBtn.disabled = false;
      nextWaveBtn.textContent = '다음 웨이브 조기 호출 (+20G)';
      nextWaveInfoEl.textContent = formatWavePreview(state.wave + 1);
    } else {
      nextWaveBtn.disabled = false;
      nextWaveBtn.textContent = `웨이브 ${state.wave + 1} 시작 (Space)`;
      nextWaveInfoEl.textContent = formatWavePreview(state.wave + 1);
    }

    // Inspector panel
    const tower = getSelectedTower();
    if (!tower) {
      inspectorTitleEl.textContent = '전술 정보';
      inspectorLevelEl.classList.add('hidden');
      inspectorEmptyEl.classList.remove('hidden');
      inspectorBodyEl.classList.add('hidden');
    } else {
      const bp = TOWER_TYPES[tower.type];
      const stats = getTowerStats(tower);
      inspectorTitleEl.textContent = tower.evolved ? `★ ${bp.name}` : bp.name;
      inspectorLevelEl.textContent = tower.evolved ? 'Lv.4 ★ 진화' : `Lv.${tower.level}`;
      inspectorLevelEl.classList.toggle('evolved', tower.evolved);
      inspectorLevelEl.classList.remove('hidden');
      inspectorEmptyEl.classList.add('hidden');
      inspectorBodyEl.classList.remove('hidden');

      inspDmgEl.textContent = String(stats.damage);
      inspRangeEl.textContent = `${stats.range}px`;
      inspRateEl.textContent = `${stats.fireRate}/s`;
      inspKillsEl.textContent = String(tower.kills);
      inspSpecialEl.textContent = tower.evolved ? `[진화 강화] ${bp.special}` : bp.special;
      priorityBtn.textContent = PRIORITIES[tower.priorityIdx].label;

      if (tower.evolved) {
        upgradeBtn.disabled = true;
        upgradeBtn.textContent = '진화 완료 (MAX)';
        upgradeBtn.classList.remove('evolve-btn');
      } else if (tower.level >= MAX_TOWER_LEVEL) {
        upgradeBtn.disabled = state.materials < EVOLVE_MATERIAL_COST;
        upgradeBtn.textContent = `진화하기 (🧬 ${EVOLVE_MATERIAL_COST}개)`;
        upgradeBtn.classList.add('evolve-btn');
      } else {
        const upCost = bp.upgradeCost[tower.level];
        upgradeBtn.disabled = state.gold < upCost;
        upgradeBtn.textContent = `업그레이드 (${upCost}G)`;
        upgradeBtn.classList.remove('evolve-btn');
      }

      const refund = Math.round(tower.invested * 0.7);
      sellBtn.textContent = `판매 (+${refund}G)`;
    }
  }

  function render() {
    ctx.save();
    if (state.shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    }

    // Background grid
    ctx.fillStyle = '#090f22';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = c * TILE;
        const y = r * TILE;
        const cell = grid[r][c];
        if (cell === 'path') {
          ctx.fillStyle = '#131d3b';
          ctx.fillRect(x, y, TILE, TILE);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
          ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
        } else {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#0c142a' : '#0b1226';
          ctx.fillRect(x, y, TILE, TILE);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
          ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
        }
      }
    }

    // Draw glowing path lines & directional chevrons
    for (const lane of lanesWorld) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      lane.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      // Spawn portal indicator
      const startPt = lane[0];
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(startPt.x, startPt.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '800 10px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('IN', startPt.x, startPt.y);
      ctx.restore();
    }

    // Draw Core at end of lane 0
    if (lanesWorld.length > 0) {
      const corePt = lanesWorld[0][lanesWorld[0].length - 1];
      ctx.save();
      ctx.fillStyle = 'rgba(52, 211, 153, 0.22)';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(corePt.x, corePt.y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ecfdf5';
      ctx.font = '900 10px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('CORE', corePt.x, corePt.y);
      ctx.restore();
    }

    // Hover placement or Orbital Strike preview
    if (state.hoverTile && state.screen === 'playing') {
      const { col, row, px, py } = state.hoverTile;
      if (state.targetingSkill === 'strike') {
        ctx.save();
        ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 96, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (state.selectedBuildType && row >= 0 && row < ROWS && col >= 0 && col < COLS) {
        const bp = TOWER_TYPES[state.selectedBuildType];
        const valid = grid[row][col] === 'buildable' && state.gold >= bp.cost;
        const cx = col * TILE + TILE / 2;
        const cy = row * TILE + TILE / 2;
        ctx.save();
        ctx.fillStyle = valid ? 'rgba(52, 211, 153, 0.22)' : 'rgba(244, 63, 94, 0.25)';
        ctx.fillRect(col * TILE + 2, row * TILE + 2, TILE - 4, TILE - 4);
        ctx.strokeStyle = valid ? 'rgba(56, 189, 248, 0.55)' : 'rgba(244, 63, 94, 0.55)';
        ctx.fillStyle = valid ? 'rgba(56, 189, 248, 0.08)' : 'rgba(244, 63, 94, 0.08)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, bp.range, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Selected tower range circle
    const selectedTower = getSelectedTower();
    if (selectedTower) {
      const stats = getTowerStats(selectedTower);
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.09)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(selectedTower.x, selectedTower.y, stats.range, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Draw Towers
    for (const t of towers) {
      drawTower(t, t.id === state.selectedTowerId);
    }

    // Draw Rings (Cryo / Explosions)
    for (const r of rings) {
      ctx.save();
      ctx.globalAlpha = clamp(r.life / r.maxLife, 0, 1);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw Enemies
    for (const e of enemies) {
      drawEnemy(e);
    }

    // Draw Projectiles
    for (const p of projectiles) {
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.kind === 'mortar' ? 6 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw Beams & Lightning
    for (const b of beams) {
      ctx.save();
      ctx.globalAlpha = clamp(b.life / b.maxLife, 0, 1);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      if (b.jagged) {
        const midX = (b.x1 + b.x2) / 2 + (Math.random() - 0.5) * 18;
        const midY = (b.y1 + b.y2) / 2 + (Math.random() - 0.5) * 18;
        ctx.lineTo(midX, midY);
      }
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      ctx.restore();
    }

    // Floating popups
    for (const pop of popups) {
      ctx.save();
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      ctx.fillStyle = pop.color;
      ctx.font = '800 13px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawTower(t, isSelected) {
    const bp = TOWER_TYPES[t.type];
    ctx.save();
    ctx.translate(t.x, t.y);

    // Overclock aura
    if (state.overclockTimer > 0) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Evolution aura
    if (t.evolved) {
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#e879f9';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(0, 0, 27, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Base platform
    ctx.fillStyle = t.evolved ? '#2e1065' : '#1e293b';
    ctx.strokeStyle = isSelected ? '#ffffff' : t.evolved ? '#fde047' : bp.color;
    ctx.lineWidth = isSelected ? 2.5 : t.evolved ? 2.2 : 1.8;
    ctx.beginPath();
    ctx.roundRect(-20, -20, 40, 40, 9);
    ctx.fill();
    ctx.stroke();

    // Turret body
    ctx.rotate(t.angle);
    ctx.fillStyle = bp.color;
    if (t.type === 'pulse') {
      ctx.fillRect(0, -4, 20, 8);
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
    } else if (t.type === 'cryo') {
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ecfeff';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (t.type === 'mortar') {
      ctx.fillRect(-4, -7, 22, 14);
      ctx.beginPath();
      ctx.arc(-2, 0, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (t.type === 'tesla') {
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f3e8ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.stroke();
    } else if (t.type === 'railgun') {
      ctx.fillRect(0, -3, 25, 6);
      ctx.fillStyle = '#ffe4e6';
      ctx.fillRect(4, -1.5, 20, 3);
      ctx.fillStyle = bp.color;
      ctx.beginPath();
      ctx.arc(-2, 0, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // Level pips (unrotated)
    ctx.rotate(-t.angle);
    if (t.evolved) {
      ctx.fillStyle = '#fde047';
      ctx.font = '900 10px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ EVO', 0, -11);
    }
    const pipStartX = -((t.level - 1) * 7) / 2;
    for (let i = 0; i < t.level; i++) {
      ctx.fillStyle = t.evolved ? '#e879f9' : t.level >= MAX_TOWER_LEVEL ? '#fde047' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(pipStartX + i * 7, 15, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawEnemy(e) {
    ctx.save();
    ctx.translate(e.x, e.y);

    // Slow frost aura
    if (e.slowTimer > 0) {
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Shield ring
    if (e.shield > 0) {
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.color;
    ctx.beginPath();
    if (e.isBoss) {
      // Hexagonal boss body
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = Math.cos(a) * e.radius;
        const py = Math.sin(a) * e.radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else {
      ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
    }
    ctx.fill();

    // HP Bar
    const barW = e.radius * 2.2;
    const barH = 4;
    const hpPct = clamp(e.hp / e.maxHp, 0, 1);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(-barW / 2, -e.radius - 10, barW, barH);
    ctx.fillStyle = hpPct > 0.5 ? '#34d399' : hpPct > 0.25 ? '#fbbf24' : '#f43f5e';
    ctx.fillRect(-barW / 2, -e.radius - 10, barW * hpPct, barH);

    if (e.maxShield > 0 && e.shield > 0) {
      const shPct = clamp(e.shield / e.maxShield, 0, 1);
      ctx.fillStyle = '#a78bfa';
      ctx.fillRect(-barW / 2, -e.radius - 14, barW * shPct, 2.5);
    }

    ctx.restore();
  }

  function setupCanvasDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = WORLD_W * dpr;
    canvas.height = WORLD_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * WORLD_W;
    const py = ((e.clientY - rect.top) / rect.height) * WORLD_H;
    return { px, py, col: Math.floor(px / TILE), row: Math.floor(py / TILE) };
  }

  // Event Listeners
  document.querySelectorAll('#mapGrid .map-card').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.dataset.map;
      if (!MAPS[id]) return;
      state.mapId = id;
      document.querySelectorAll('#mapGrid .map-card').forEach((c) => c.classList.toggle('selected', c === card));
      buildGridForMap(id);
    });
  });

  document.querySelectorAll('#towerDock .tower-btn').forEach((btn) => {
    btn.addEventListener('click', () => selectBuildTower(btn.dataset.tower));
  });

  canvas.addEventListener('mousemove', (e) => {
    state.hoverTile = getCanvasCoords(e);
  });

  canvas.addEventListener('mouseleave', () => {
    state.hoverTile = null;
  });

  canvas.addEventListener('click', (e) => {
    if (state.screen !== 'playing') return;
    const { px, py, col, row } = getCanvasCoords(e);

    if (state.targetingSkill === 'strike') {
      triggerOrbitalStrike(px, py);
      return;
    }

    // Check if clicking an existing tower first
    const clickedTower = towers.find((t) => t.col === col && t.row === row);
    if (clickedTower) {
      state.selectedBuildType = null;
      state.selectedTowerId = clickedTower.id;
      updateUI();
      return;
    }

    if (state.selectedBuildType) {
      placeTowerAt(col, row);
    } else {
      state.selectedTowerId = null;
      updateUI();
    }
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    state.selectedBuildType = null;
    state.targetingSkill = null;
    updateUI();
  });

  startGameBtn.addEventListener('click', startMatch);
  restartBtn.addEventListener('click', startMatch);
  playAgainBtn.addEventListener('click', startMatch);

  const openMapSelect = () => {
    state.screen = 'lobby';
    pauseOverlay.classList.remove('visible');
    endOverlay.classList.remove('visible');
    startOverlay.classList.add('visible');
  };

  lobbyBtn.addEventListener('click', openMapSelect);
  chooseMapBtn.addEventListener('click', openMapSelect);

  pauseBtn.addEventListener('click', () => {
    if (state.screen === 'playing') {
      state.screen = 'paused';
      pauseOverlay.classList.add('visible');
    } else if (state.screen === 'paused') {
      state.screen = 'playing';
      pauseOverlay.classList.remove('visible');
    }
  });

  resumeBtn.addEventListener('click', () => {
    if (state.screen === 'paused') {
      state.screen = 'playing';
      pauseOverlay.classList.remove('visible');
    }
  });

  speedBtn.addEventListener('click', () => {
    state.speedMul = state.speedMul === 1 ? 2 : state.speedMul === 2 ? 3 : 1;
    speedBtn.textContent = `${state.speedMul}x`;
  });

  muteBtn.addEventListener('click', () => {
    sfx.muted = !sfx.muted;
    muteBtn.textContent = sfx.muted ? '🔇' : '🔊';
  });

  nextWaveBtn.addEventListener('click', launchNextWave);
  priorityBtn.addEventListener('click', cyclePriority);
  upgradeBtn.addEventListener('click', upgradeSelectedTower);
  sellBtn.addEventListener('click', sellSelectedTower);

  skillStrikeBtn.addEventListener('click', () => {
    if (state.screen !== 'playing' || state.strikeCd > 0) return;
    state.selectedBuildType = null;
    state.targetingSkill = state.targetingSkill === 'strike' ? null : 'strike';
    updateUI();
  });

  skillOverclockBtn.addEventListener('click', triggerOverclock);

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (['Space'].includes(e.code)) e.preventDefault();

    if (e.code === 'Digit1') selectBuildTower('pulse');
    else if (e.code === 'Digit2') selectBuildTower('cryo');
    else if (e.code === 'Digit3') selectBuildTower('mortar');
    else if (e.code === 'Digit4') selectBuildTower('tesla');
    else if (e.code === 'Digit5') selectBuildTower('railgun');
    else if (e.code === 'Space' && !e.repeat) {
      if (state.screen === 'playing') launchNextWave();
    } else if (e.code === 'Escape') {
      state.selectedBuildType = null;
      state.targetingSkill = null;
      state.selectedTowerId = null;
      updateUI();
    } else if (e.code === 'KeyU' && !e.repeat) {
      upgradeSelectedTower();
    } else if ((e.code === 'Delete' || e.code === 'Backspace') && !e.repeat) {
      sellSelectedTower();
    } else if (e.code === 'KeyP' && !e.repeat) {
      pauseBtn.click();
    } else if (e.code === 'KeyM' && !e.repeat) {
      muteBtn.click();
    }
  });

  // Main loop
  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', setupCanvasDPI);
  setupCanvasDPI();
  buildGridForMap(state.mapId);
  updateUI();
  requestAnimationFrame(frame);
})();
