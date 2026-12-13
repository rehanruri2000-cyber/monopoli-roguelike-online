# Multiplayer fixes V2

- Host role is assigned before `startGame()`; initial state now reaches the server so guest commands are not rejected due to missing room state.
- Added server-relayed visual events for dice result, each token movement step, movement completion, board-card popup/options/close, skill activation popup, and turn notices.
- Guest clients now replay the visual events while receiving authoritative state snapshots.
- Host controls are blocked when it is not the host player's turn.
- Host disconnect resets the room to lobby instead of leaving a stale host/game session.
- Replace the repository's `server.js` and `public/index.html` with these files, then redeploy on Railway.

- Added editable guest/host display name and token color in the room lobby.
- Added profile update while waiting in the room; changes are broadcast to all lobby participants.
- Selected token colors and names are carried into the started game and synchronized through game state.
