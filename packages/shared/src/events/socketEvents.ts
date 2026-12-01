/**
 * Canonical Socket.io Event Definitions for Clearfeed
 * Shared across Web, Android (React Native), and Windows Desktop (Tauri).
 */

export const SOCKET_EVENTS = {
  // Authentication & Presence
  AUTH_IDENTIFY: 'auth:identify',
  PRESENCE_ONLINE: 'presence:online',
  PRESENCE_OFFLINE: 'presence:offline',
  PRESENCE_SYNC: 'presence:sync',

  // Messaging (1:1 & Direct)
  MESSAGE_SEND: 'message:send',
  MESSAGE_RECEIVE: 'message:receive',
  MESSAGE_READ: 'message:read',
  MESSAGE_REACTION: 'message:reaction',
  TYPING_START: 'typing:start',
  TYPING_STOP: 'typing:stop',
  CONVERSATION_UPDATE: 'conversation:update',

  // 1-on-1 Audio/Video Calling
  CALL_INITIATE: 'call:initiate',
  CALL_RINGING: 'call:ringing',
  CALL_ACCEPT: 'call:accept',
  CALL_ACCEPTED: 'call:accepted',
  CALL_REJECT: 'call:reject',
  CALL_REJECTED: 'call:rejected',
  CALL_END: 'call:end',
  CALL_ENDED: 'call:ended',
  CALL_SIGNAL: 'call:signal',
  CALL_BUSY: 'call:busy',
  CALL_HEARTBEAT: 'call:heartbeat',

  // Spaces Live Audio Rooms
  SPACE_CREATE: 'space:create',
  SPACE_JOIN: 'space:join',
  SPACES_JOIN: 'spaces:join',
  SPACE_LEAVE: 'space:leave',
  SPACES_LEAVE: 'spaces:leave',
  SPACE_USER_JOINED: 'space:user_joined',
  SPACE_USER_LEFT: 'space:user_left',
  SPACE_SPEAKING_STATE: 'space:speaking_state',
  SPACES_SPEAKING_STATE: 'spaces:speaking_state',
  SPACE_RAISE_HAND: 'space:raise_hand',
  SPACES_REQUEST_SPEAK: 'spaces:request_speak',
  SPACES_CANCEL_REQUEST: 'spaces:cancel_request',
  SPACES_APPROVE_SPEAK: 'spaces:approve_speak',
  SPACES_REJECT_SPEAK: 'spaces:reject_speak',
  SPACE_SET_ROLE: 'space:set_role',
  SPACE_TOGGLE_MUTE: 'space:toggle_mute',
  SPACES_TOGGLE_MUTE: 'spaces:toggle_mute',
  SPACES_FORCE_MUTE: 'spaces:force_mute',
  SPACES_DEMOTE: 'spaces:demote_to_listener',
  SPACES_PROMOTE_COHOST: 'spaces:promote_cohost',
  SPACES_TRANSFER_HOST: 'spaces:transfer_host',
  SPACES_KICK: 'spaces:kick_participant',
  SPACES_HOST_DISCONNECTED: 'space:host_disconnected',
  SPACES_HOST_RECONNECTED: 'space:host_reconnected',
  SPACES_HOST_TRANSFERRED: 'space:host_transferred',
  SPACE_REACTION: 'space:reaction',
  SPACES_REACTION: 'spaces:reaction',
  SPACE_SIGNAL: 'space:signal',
  SPACES_SIGNAL: 'spaces:signal',
  SPACE_ENDED: 'space:ended',

  // Notifications
  NOTIFICATION_RECEIVE: 'notification:receive',
  NOTIFICATION_COUNT: 'notification:count',

  // Typing Arena & Supercar Races
  TYPING_CHALLENGE_INVITE: 'typing:challenge_invite',
  TYPING_CHALLENGE_ACCEPTED: 'typing:challenge_accepted',
  TYPING_CHALLENGE_PROGRESS: 'typing:challenge_progress',
  TYPING_CHALLENGE_FINISHED: 'typing:challenge_finished',
  TYPING_ROOM_UPDATE: 'typing:room_update',

  // Real-Time 3D Multiplayer Typing Race Rooms
  RACE_CREATE_ROOM: 'race:create_room',
  RACE_JOIN_ROOM: 'race:join_room',
  RACE_LEAVE_ROOM: 'race:leave_room',
  RACE_REJOIN_ROOM: 'race:rejoin_room',
  RACE_ROOM_STATE: 'race:room_state',
  RACE_READY: 'race:ready',
  RACE_UPDATE_CONFIG: 'race:update_config',
  RACE_UPDATE_GARAGE: 'race:update_garage',
  RACE_KICK_PLAYER: 'race:kick_player',
  RACE_KICKED: 'race:kicked',
  RACE_CLOSE_ROOM: 'race:close_room',
  RACE_ROOM_CLOSED: 'race:room_closed',
  RACE_START: 'race:start',
  RACE_COUNTDOWN: 'race:countdown',
  RACE_STARTED: 'race:started',
  RACE_PROGRESS_DELTA: 'race:progress_delta',
  RACE_STATE_TICK: 'race:state_tick',
  RACE_PLAYER_FINISHED: 'race:player_finished',
  RACE_FINISHED: 'race:finished',
  RACE_RETURN_TO_LOBBY: 'race:return_to_lobby',
  RACE_MATCHMAKE_JOIN: 'race:matchmake_join',
  RACE_MATCHMAKE_LEAVE: 'race:matchmake_leave',
  RACE_MATCHMAKE_STATUS: 'race:matchmake_status',
  RACE_MATCH_FOUND: 'race:match_found',
  RACE_INVITE_FRIEND: 'race:invite_friend',
  RACE_INVITED: 'race:invited',
  RACE_ERROR: 'race:error',
} as const;

export type SocketEventType = typeof SOCKET_EVENTS[keyof typeof SOCKET_EVENTS];
