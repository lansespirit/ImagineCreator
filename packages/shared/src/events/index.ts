// Event types for microservices communication

export interface BaseEvent {
  eventId: string;
  timestamp: Date;
  version: string;
}

// User events
export interface UserCreatedEvent extends BaseEvent {
  type: 'user.created';
  payload: {
    userId: string;
    email: string;
    name: string;
  };
}

export interface UserUpdatedEvent extends BaseEvent {
  type: 'user.updated';
  payload: {
    userId: string;
    changes: Record<string, any>;
  };
}

// Template events
export interface TemplateCreatedEvent extends BaseEvent {
  type: 'template.created';
  payload: {
    templateId: string;
    createdBy: string;
    title: string;
  };
}

// Generation events
export interface GenerationStartedEvent extends BaseEvent {
  type: 'generation.started';
  payload: {
    taskId: string;
    userId: string;
    templateId?: string;
  };
}

export interface GenerationCompletedEvent extends BaseEvent {
  type: 'generation.completed';
  payload: {
    taskId: string;
    imageUrl: string;
    metadata: Record<string, any>;
  };
}

export type DomainEvent = 
  | UserCreatedEvent 
  | UserUpdatedEvent 
  | TemplateCreatedEvent 
  | GenerationStartedEvent 
  | GenerationCompletedEvent;