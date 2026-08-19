export enum TwillioRoomEvent {
  /**
   * Room created.
   */
  "room-created",
  /**
   * Room completed. (Note: Rooms created by the REST API will fire room-ended event when room is empty for 5 minutes.)
   */
  "room-ended",
  /**
   * Participant joined the Room.
   */
  "participant-connected",
  /**
   * articipant left the Room.
   */
  "participant-disconnected",
  /**
   * Participant added a Track.
   */
  "track-added",
  /**
   * Participant removed a Track.
   */
  "track-removed",
  /**
   * Participant unpaused a Track.
   */
  "track-enabled",
  /**
   * Participant paused a Track.
   */
  "track-disabled",
  /**
   * Recording for a Track began
   */
  "recording-started",
  /**
   * Recording for a Track completed
   */
  "recording-completed",
  /**
   * Failure during a recording operation request
   */
  "recording-failed",
}

export interface ITwillioStatus {
  /**
   * The Status of the Room generating this event.
   */
  RoomStatus: "completed" | "in-progress";
  /**
   * The Type of the Room generating this event.
   */
  RoomType: "group";
  /**
   * The Sid of the Room generating this event.
   */
  RoomSid: string;
  /**
   * The UniqueName of the Room generating this event.
   */
  RoomName: string;
  /** The total duration of the Room, in seconds.
   * Only on TwillioRoomEvent 'room-ended'
   */
  RoomDuration?: string;
  /**
   * The total duration the Participant remained connected to the Room.
   * Only on participant-disconnected event
   */
  ParticipantDuration?: "1";
  /**
   * The current Status of the Participant generating this event
   * either connected or disconnected.
   */
  ParticipantStatus?: "connected" | "disconnected";
  /**
   * The Identity of the Participant generating this event.
   * Participant identities are set via the Participant's (Twilio) Access Token
   */
  ParticipantIdentity?: string;
  /**
   * The Sid for the Participant generating this event.
   */
  ParticipantSid?: string;
  /**
   * An incrementing integer representing the order of the events in the Room.
   */
  SequenceNumber: string;
  /**
   * The Room event.
   */
  StatusCallbackEvent: TwillioRoomEvent;
  /**
   * Time of the event, conformant to UTC ISO 8601 Timestamp.
   */
  Timestamp: string;
  /**
   * The AccountSid associated with this Room
   */
  AccountSid: string;
}

export interface IVideoCall {
  /**
   * Twillio room name
   */
  callRoom: string;
  /**
   * Consulation reference key
   */
  consultationId: string;
  /**
   * Callee user id
   */
  destId: string;
  /**
   * Caller user id
   */
  userId: string;
  /**
   * Caller display name
   */
  userName: string;
}
