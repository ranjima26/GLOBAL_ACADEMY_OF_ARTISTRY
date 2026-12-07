export type RobotState =
  | "idle"
  | "welcoming"
  | "talking"
  | "waving"
  | "thinking"
  | "pointing"
  | "courseIntroduction"
  | "formInteraction"
  | "validationError"
  | "submitting"
  | "success"
  | "error"
  | "sleeping";

export type RobotExpression =
  | "happy"
  | "neutral"
  | "excited"
  | "thinking"
  | "curious"
  | "talking"
  | "sad"
  | "celebrating"
  | "sleeping";

export type RobotBodyAnimation =
  | "idle"
  | "wave"
  | "pointChest"
  | "openArms"
  | "headTilt"
  | "pointFloating"
  | "pointRight"
  | "thumbsUp"
  | "nod"
  | "thinking"
  | "celebrate"
  | "concerned"
  | "sleeping";

export type FloatingObjectType =
  | "cube"
  | "clapperboard"
  | "palette"
  | "uiCard"
  | "sparkle"
  | "cursor"
  | "chart"
  | "pencil";

export type MessagePriority = 1 | 2 | 3;

export interface RobotMessage {
  id: string;
  text: string;
  expression: RobotExpression;
  animation: RobotBodyAnimation;
  duration: number;
  priority: MessagePriority;
  floatingObjects?: FloatingObjectType[];
  nextState: RobotState;
  tone?: "light" | "yellow";
  showTypingDots?: boolean;
  icon?: string;
}

export interface SpeechBubbleItem {
  key: string;
  id: string;
  text: string;
  tone: "light" | "yellow";
  showTypingDots?: boolean;
  icon?: string;
}

export interface CourseReaction {
  courseKey: string;
  courseTitle: string;
  message: RobotMessage;
}
