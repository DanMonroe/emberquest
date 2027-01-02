// Feet on the exposed deck, in normalized HD atlas-frame coordinates.
// Heights are proportional to the displayed ship width, not the land avatar.
export const SHIP_DECKS = {
  'hd-ship-boat':       {x: .54, y: .57, height: .34},
  'hd-cutter':          {x: .62, y: .66, height: .24},
  'hd-ship-sailboat':   {x: .31, y: .62, height: .23},
  'hd-ship-corvette':   {x: .42, y: .65, height: .18},
  'hd-ship-caravel':    {x: .68, y: .75, height: .16},
  'hd-ship-galley':     {x: .40, y: .65, height: .18},
  'hd-ship-gunboat':    {x: .43, y: .72, height: .17},
  'hd-ship-swampboat':  {x: .62, y: .69, height: .23},
  'hd-ship-barque':     {x: .66, y: .75, height: .16},
  'hd-ship-frigate':    {x: .43, y: .71, height: .13},
  'hd-ship-galleon':    {x: .46, y: .71, height: .11},
  'hd-ship-lava_boat':  {x: .58, y: .56, height: .18},
  'hd-ship-rhinoreme':  {x: .65, y: .68, height: .15}
};

export function shipPassengerPlacement(hdArtId, ship) {
  const deck = SHIP_DECKS[hdArtId];
  if (!deck || !ship || ship.displayWidth <= 0 || ship.displayHeight <= 0) return null;
  return {
    x: ship.x + (deck.x - .5) * ship.displayWidth,
    y: ship.y + (deck.y - .5) * ship.displayHeight,
    height: deck.height * ship.displayWidth
  };
}

// The ship owns the little deck sprite, so movement and fog are inherited.
// Never hide or resize the player's logical container, body, FOV or camera.
export function syncShipBoarding(player, transport) {
  const avatar = player.phaserAgentSprite;
  if (!avatar) return;
  const previous = player.boardingVisualTransport;
  if (previous && previous === transport && previous.scene && previous.boardedPassenger) return;
  if (previous && previous !== transport) previous.setBoardedPassenger(null);

  const boarded = !!transport?.setBoardedPassenger?.(player);
  player.boardingVisualTransport = boarded ? transport : null;
  avatar.setVisible(!boarded);
  // Stack the player's existing bars above the vessel's own health indicator.
  const basePowerY = player.ember.constants.powerBarOffsetY + player.config.offsets.powerbar.y;
  player.statusBarOffsetY = boarded ? Math.min(0,
    transport.phaserAgentSprite.y - transport.phaserAgentSprite.displayHeight / 2 - 13 - basePowerY) : 0;
  if (player.powerBar) player.updateHealthBar();
}
