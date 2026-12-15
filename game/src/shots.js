// Screenshot staging: ?shot=1..4 (or ?shot=menu) freezes the game in a
// composed mid-hunt moment — markers on found differences, several still
// hidden, the remaining counter up top — so screenshots are real renders of
// this code in a state a player actually reaches.

import { PANEL_Y, PANEL_RIGHT_X } from './config.js';

function markFound(game, ids, now, lastAgeMs = 200) {
  ids.forEach((id, i) => {
    game.found.add(id);
    const age = i === ids.length - 1 ? lastAgeMs : 4000 + i * 700;
    game.foundAt.set(id, now - age);
  });
}

export function stageShot(game, name, now) {
  game.helpOpen = false;
  game.cursor.visible = false;
  game.lensOn = false;
  if (name === 'menu') {
    game.screen = 'menu';
    game.unlocked = 3;
    game.stars = [3, 2, 0];
    game.moth.x = 308; game.moth.y = 82;
    game.moth.tx = 308; game.moth.ty = 82;
    game.pointer.x = 476; game.pointer.y = 400; game.pointer.inside = true;
    return;
  }
  if (name === '1') {
    // Harbour, three found, the cat's scarf just ringed with its +300 floater
    game.startScene(0, now);
    markFound(game, ['stripe', 'gull', 'scarf'], now);
    game.score = 600;
    game.combo = 3;
    game.comboExpiresAt = now + 5200;
    game.mistakes = 1;
    game.timeLeftMs = 96000;
    const scarf = game.scene.differences.find((d) => d.id === 'scarf');
    game.floaters.push({ x: scarf.x, y: scarf.y - 34, panel: 1, at: now - 260, text: '+300  ×3', color: '#ffe9b8' });
    game.burst(scarf.x, scarf.y, 1, now - 200);
    game.moth.x = PANEL_RIGHT_X + scarf.x + 34;
    game.moth.y = PANEL_Y + scarf.y - 42;
    game.moth.tx = game.moth.x; game.moth.ty = game.moth.y;
    game.pointer.x = PANEL_RIGHT_X + scarf.x;
    game.pointer.y = PANEL_Y + scarf.y;
    game.pointer.inside = true;
    return;
  }
  if (name === '2') {
    // Night Market, five found, hint shimmering on the sign, lens over the jars
    game.startScene(1, now);
    markFound(game, ['bulb', 'clock', 'lantern', 'apple', 'hat'], now);
    game.score = 1250;
    game.combo = 2;
    game.comboExpiresAt = now + 6100;
    game.mistakes = 1;
    game.hintsLeft = 2;
    game.hintsUsed = 1;
    game.timeLeftMs = 74000;
    const sign = game.scene.differences.find((d) => d.id === 'sign');
    game.hintTarget = { id: 'sign', x: sign.x, y: sign.y, at: now - 950, until: now + 1650 };
    game.lensOn = true;
    game.pointer.x = PANEL_RIGHT_X + 489;
    game.pointer.y = PANEL_Y + 322;
    game.pointer.inside = true;
    game.moth.x = PANEL_RIGHT_X + sign.x - 52;
    game.moth.y = PANEL_Y + sign.y - 58;
    game.moth.tx = game.moth.x; game.moth.ty = game.moth.y;
    return;
  }
  if (name === '3') {
    // Observatory Garden, eight found, moonlight low and the frame breathing
    game.startScene(2, now);
    markFound(game, ['planet-moon', 'constellation', 'window', 'tree-lantern',
      'topiary', 'fountain', 'roses', 'armillary'], now);
    game.score = 2400;
    game.combo = 4;
    game.comboExpiresAt = now + 4300;
    game.mistakes = 2;
    game.hintsLeft = 1;
    game.hintsUsed = 2;
    game.timeLeftMs = 24000;
    const owl = game.scene.differences.find((d) => d.id === 'owl');
    game.moth.x = PANEL_RIGHT_X + owl.x - 44;
    game.moth.y = PANEL_Y + owl.y - 52;
    game.moth.tx = game.moth.x; game.moth.ty = game.moth.y;
    game.pointer.x = PANEL_RIGHT_X + owl.x;
    game.pointer.y = PANEL_Y + owl.y;
    game.pointer.inside = true;
    return;
  }
  if (name === '4') {
    // Night Market complete: three stars over the fully ringed plates
    game.startScene(1, now);
    markFound(game, game.scene.differences.map((d) => d.id), now, 9000);
    game.screen = 'complete';
    game.finishedAt = now - 1700;
    game.earnedStars = 3;
    game.timeBonus = 640;
    game.score = 2890;
    game.mistakes = 1;
    game.hintsUsed = 0;
    game.hintsLeft = 3;
    game.timeLeftMs = 64000;
    game.moth.x = 640; game.moth.y = 118;
    game.moth.tx = 640; game.moth.ty = 118;
    game.pointer.x = 640; game.pointer.y = 540; game.pointer.inside = true;
  }
}
