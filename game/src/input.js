// Mouse and keyboard: clicks mark differences or press buttons; arrows aim a
// crosshair for keyboard-only play; single keys drive hint, lens, pause,
// sound and help. Coordinates are converted to the 1280x720 logical frame.

import { VIEW_W, VIEW_H, PANEL_W, PANEL_H, PANEL_Y } from './config.js';
import { layoutButtons, panelOriginX } from './render.js';
import { clamp } from './random.js';

export function attachInput(canvas, game, nowFn) {
  const toLogical = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  };

  const pressButton = (id, now) => {
    game.sound.wake();
    game.sound.click();
    if (id.startsWith('scene-')) {
      const index = Number(id.slice(6));
      if (index < game.unlocked) game.startScene(index, now);
    } else if (id === 'help') game.helpOpen = true;
    else if (id === 'close-help') game.helpOpen = false;
    else if (id === 'hint') game.useHint(now);
    else if (id === 'lens') game.lensOn = !game.lensOn;
    else if (id === 'pause') game.screen = game.screen === 'paused' ? 'playing' : 'paused';
    else if (id === 'resume') game.screen = 'playing';
    else if (id === 'sound') game.sound.setMuted(!game.sound.muted);
    else if (id === 'menu') { game.screen = 'menu'; game.helpOpen = false; }
    else if (id === 'restart' || id === 'replay') game.startScene(game.sceneIndex, now);
    else if (id === 'next') game.startScene(game.sceneIndex + 1, now);
  };

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    game.pointer.x = p.x;
    game.pointer.y = p.y;
    game.pointer.inside = true;
    if (game.screen === 'menu') {
      game.moth.tx = p.x;
      game.moth.ty = Math.max(40, p.y - 26);
    }
  });
  canvas.addEventListener('pointerleave', () => { game.pointer.inside = false; });

  canvas.addEventListener('pointerdown', (event) => {
    const now = nowFn();
    game.sound.wake();
    const p = toLogical(event);
    game.pointer.x = p.x;
    game.pointer.y = p.y;
    game.pointer.inside = true;
    game.cursor.visible = false;
    const buttons = layoutButtons(game);
    for (let i = buttons.length - 1; i >= 0; i--) {
      const b = buttons[i];
      if (!b.disabled && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        pressButton(b.id, now);
        return;
      }
    }
    if (game.screen === 'playing' && !game.helpOpen) {
      for (const panel of [0, 1]) {
        const lx = p.x - panelOriginX(panel);
        const ly = p.y - PANEL_Y;
        if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
          game.guess(panel, lx, ly, now);
          return;
        }
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    const now = nowFn();
    const key = event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', ' '].includes(key)) {
      event.preventDefault();
    }
    game.sound.wake();
    if (game.screen === 'menu' && ['1', '2', '3'].includes(key)) {
      const index = Number(key) - 1;
      if (index < game.unlocked) game.startScene(index, now);
      return;
    }
    const step = event.shiftKey ? 26 : 11;
    if (key.startsWith('Arrow')) {
      game.cursor.visible = true;
      if (key === 'ArrowLeft') game.cursor.x -= step;
      if (key === 'ArrowRight') game.cursor.x += step;
      if (key === 'ArrowUp') game.cursor.y -= step;
      if (key === 'ArrowDown') game.cursor.y += step;
      game.cursor.x = clamp(game.cursor.x, 8, PANEL_W - 8);
      game.cursor.y = clamp(game.cursor.y, 8, PANEL_H - 8);
      game.moth.tx = panelOriginX(game.cursor.panel) + game.cursor.x;
      game.moth.ty = PANEL_Y + game.cursor.y - 30;
    } else if (key === 'Tab') {
      game.cursor.visible = true;
      game.cursor.panel = game.cursor.panel === 0 ? 1 : 0;
    } else if (key === 'Enter' || key === ' ') {
      if (game.screen === 'playing' && game.cursor.visible) {
        game.guess(game.cursor.panel, game.cursor.x, game.cursor.y, now);
      }
    } else if (key === 'h' || key === 'H') game.useHint(now);
    else if (key === 'z' || key === 'Z') game.lensOn = !game.lensOn;
    else if (key === 'p' || key === 'P') {
      if (game.screen === 'playing') game.screen = 'paused';
      else if (game.screen === 'paused') game.screen = 'playing';
    } else if (key === 'm' || key === 'M') game.sound.setMuted(!game.sound.muted);
    else if (key === '?') game.helpOpen = !game.helpOpen;
    else if (key === 'Escape') {
      if (game.helpOpen) game.helpOpen = false;
      else if (game.screen !== 'menu') game.screen = 'menu';
    }
  });
}
