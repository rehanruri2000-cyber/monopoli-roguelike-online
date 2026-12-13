const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
const PORT = process.env.PORT || 3000;
const rooms = new Map();

app.use(express.static('public'));
app.get('/health', (_req,res)=>res.json({ok:true,rooms:rooms.size}));

function code(){return crypto.randomBytes(3).toString('hex').toUpperCase();}
function safeColor(value){
 const color=String(value||'#ff6b6b');
 return /^#[0-9a-fA-F]{6}$/.test(color)?color:'#ff6b6b';
}
function publicRoom(room){
 return {roomCode:room.code,maxPlayers:room.maxPlayers,players:room.players.map(p=>({id:p.id,name:p.name,color:p.color,ready:p.ready}))};
}
function emitRoom(room){io.to(room.code).emit('room-update',publicRoom(room));}
function findRoom(code){return rooms.get(String(code||'').toUpperCase());}

io.on('connection',socket=>{
 socket.on('create-room',({name,color,maxPlayers=10}={})=>{
  let roomCode;do{roomCode=code()}while(rooms.has(roomCode));
  const room={code:roomCode,hostId:socket.id,maxPlayers:Math.max(2,Math.min(10,+maxPlayers||10)),players:[],started:false,state:null};
  room.players.push({id:socket.id,name:String(name||'Player').trim().slice(0,16)||'Player',color:safeColor(color),ready:true});
  rooms.set(roomCode,room);socket.join(roomCode);
  socket.data.roomCode=roomCode;socket.data.playerIndex=0;
  socket.emit('room-created',{...publicRoom(room),playerId:socket.id,myIndex:0,isHost:true});
  emitRoom(room);
 });
 socket.on('join-room',({roomCode,name,color}={})=>{
  const room=findRoom(roomCode);
  if(!room)return socket.emit('room-error','Room tidak ditemukan.');
  if(room.started)return socket.emit('room-error','Game sudah dimulai.');
  if(room.players.length>=room.maxPlayers)return socket.emit('room-error','Room sudah penuh.');
  const player={id:socket.id,name:String(name||'Player').trim().slice(0,16)||'Player',color:safeColor(color),ready:true};
  room.players.push(player);socket.join(room.code);
  socket.data.roomCode=room.code;socket.data.playerIndex=room.players.length-1;
  socket.emit('room-joined',{...publicRoom(room),playerId:socket.id,myIndex:socket.data.playerIndex,isHost:false});
  emitRoom(room);
 });
 socket.on('update-player-profile',({roomCode,name,color}={})=>{
  const room=findRoom(roomCode);
  if(!room||room.started||room.code!==socket.data.roomCode)return;
  const player=room.players.find(p=>p.id===socket.id);
  if(!player)return;
  player.name=String(name||'Player').trim().slice(0,16)||'Player';
  player.color=safeColor(color);
  emitRoom(room);
 });
 socket.on('start-game',()=>{
  const room=findRoom(socket.data.roomCode);
  if(!room||room.hostId!==socket.id||room.started)return;
  if(room.players.length<2)return socket.emit('room-error','Minimal 2 pemain untuk memulai.');
  room.started=true;
  room.players.forEach((p,i)=>io.to(p.id).emit('game-started',{roomCode:room.code,players:room.players.map(x=>({name:x.name,color:x.color})),myIndex:i,hostId:room.hostId}));
 });
 socket.on('player-command',data=>{
  const room=findRoom(data?.roomCode);
  if(!room||!room.started)return;
  const playerIndex=room.players.findIndex(p=>p.id===socket.id);
  if(playerIndex<0||playerIndex!==Number(data.playerIndex))return;
  if(!room.state||room.state.turn!==playerIndex)return socket.emit('room-error','Belum giliranmu.');
  if(!['roll','buy','upgrade','end','skill','popup-choice'].includes(data.command))return;
  io.to(room.hostId).emit('game-command',{command:data.command,choice:data.choice,skill:data.skill,target:data.target,from:playerIndex});
 });
 socket.on('host-event',({roomCode,event}={})=>{
  const room=findRoom(roomCode);
  if(!room||room.hostId!==socket.id||!room.started||!event||typeof event.type!=='string')return;
  const allowed=['dice-result','token-step','movement-end','card-popup','card-close','skill-activated','turn-notice','notice','portal-start'];
  if(!allowed.includes(event.type))return;
  socket.to(room.code).emit('game-event',event);
 });
 socket.on('host-state',({roomCode,state}={})=>{
  const room=findRoom(roomCode);
  if(!room||room.hostId!==socket.id||!room.started||!state)return;
  room.state=state;
  socket.to(room.code).emit('game-state',state);
 });
 socket.on('leave-room',()=>{
  const room=findRoom(socket.data.roomCode);if(!room)return;
  room.players=room.players.filter(p=>p.id!==socket.id);
  socket.leave(room.code);
  if(!room.players.length)rooms.delete(room.code);
  else if(room.hostId===socket.id){room.hostId=room.players[0].id;room.started=false;room.state=null;io.to(room.code).emit('room-error','Host keluar. Room dikembalikan ke lobby; host baru dapat memulai ulang.');emitRoom(room)}
  else emitRoom(room);
 });
 socket.on('disconnect',()=>{
  const room=findRoom(socket.data.roomCode);if(!room)return;
  room.players=room.players.filter(p=>p.id!==socket.id);
  if(!room.players.length)rooms.delete(room.code);
  else {if(room.hostId===socket.id){room.hostId=room.players[0].id;room.started=false;room.state=null;io.to(room.code).emit('room-error','Koneksi Host terputus. Room dikembalikan ke lobby.')}emitRoom(room)}
 });
});
server.listen(PORT,()=>console.log(`Monopoli Roguelike online server: http://localhost:${PORT}`));
