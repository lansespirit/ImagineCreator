Introduction Get started with the Agent User Interaction Protocol (AG-UI)

AG-UI standardizes how front-end applications connect to AI agents through an
open protocol. Think of it as a universal translator for AI-driven systems- no
matter what language an agent speaks: AG-UI ensures fluent communication.

​ Why AG-UI? AG-UI helps developers build next-generation AI workflows that need
real-time interactivity, live state streaming and human-in-the-loop
collaboration.

AG-UI provides:

A straightforward approach to integrating AI agents with the front-end through
frameworks such as CopilotKit 🪁 Building blocks for an efficient wire protocol
for human⚡️agent communication Best practices for chat, streaming state
updates, human-in-the-loop and shared state ​ Existing Integrations AG-UI has
been integrated with several popular agent frameworks, making it easy to adopt
regardless of your preferred tooling:

LangGraph: Build agent-native applications with shared state and
human-in-the-loop workflows using LangGraph’s powerful orchestration
capabilities. CrewAI Flows: Create sequential multi-agent workflows with
well-defined stages and process control. CrewAI Crews: Design collaborative
agent teams with specialized roles and inter-agent communication. Mastra:
Leverage TypeScript for building strongly-typed agent implementations with
enhanced developer experience. AG2: Utilize the open-source AgentOS for
scalable, production-ready agent deployments. These integrations make it
straightforward to connect your preferred agent framework with frontend
applications through the AG-UI protocol.

​ Architecture At its core, AG-UI bridges AI agents and front-end applications
using a lightweight, event-driven protocol:

Backend

Frontend

AG-UI Protocol

AG-UI Protocol

AG-UI Protocol

AG-UI Protocol

Front-end

AI Agent A

Secure Proxy

AI Agent B

AI Agent C

Front-end: The application (chat or any AI-enabled app) that communicates over
AG-UI AI Agent A: An agent that the front-end can connect to directly without
going through the proxy Secure Proxy: An intermediary proxy that securely routes
requests from the front-end to multiple AI agents Agents B and C: Agents managed
by the proxy service ​ Technical Overview AG-UI is designed to be lightweight
and minimally opinionated, making it easy to integrate with a wide range of
agent implementations. The protocol’s flexibility comes from its simple
requirements:

Event-Driven Communication: Agents need to emit any of the 16 standardized event
types during execution, creating a stream of updates that clients can process.

Bidirectional Interaction: Agents accept input from users, enabling
collaborative workflows where humans and AI work together seamlessly.

The protocol includes a built-in middleware layer that maximizes compatibility
in two key ways:

Flexible Event Structure: Events don’t need to match AG-UI’s format exactly—they
just need to be AG-UI-compatible. This allows existing agent frameworks to adapt
their native event formats with minimal effort.

Transport Agnostic: AG-UI doesn’t mandate how events are delivered, supporting
various transport mechanisms including Server-Sent Events (SSE), webhooks,
WebSockets, and more. This flexibility lets developers choose the transport that
best fits their architecture.

This pragmatic approach makes AG-UI easy to adopt without requiring major
changes to existing agent implementations or frontend applications.

​ Comparison with other protocols AG-UI focuses explicitly and specifically on
the agent-user interactivity layer. It does not compete with protocols such as
A2A (Agent-to-Agent protocol) and MCP (Model Context Protocol).

For example, the same agent may communicate with another agent via A2A while
communicating with the user via AG-UI, and while calling tools provided by an
MCP server.

These protocols serve complementary purposes in the agent ecosystem:

AG-UI: Handles human-in-the-loop interaction and streaming UI updates A2A:
Facilitates agent-to-agent communication and collaboration MCP: Standardizes
tool calls and context handling across different models

@ag-ui/core Overview Core concepts in the Agent User Interaction Protocol SDK

​ @ag-ui/core The Agent User Interaction Protocol SDK uses a streaming
event-based architecture with strongly typed data structures. This package
provides the foundation for connecting to agent systems.

Copy

Ask AI npm install @ag-ui/core ​ Types Core data structures that represent the
building blocks of the system:

RunAgentInput - Input parameters for running agents Message - User assistant
communication and tool usage Context - Contextual information provided to agents
Tool - Defines functions that agents can call State - Agent state management
Types Reference Complete documentation of all types in the @ag-ui/core package

​ Events Events that power communication between agents and frontends:

Lifecycle Events - Run and step tracking Text Message Events - Assistant message
streaming Tool Call Events - Function call lifecycle State Management Events -
Agent state updates Special Events - Raw and custom events Types Documentation
for the core types used in the Agent User Interaction Protocol SDK

​ Core Types The Agent User Interaction Protocol SDK is built on a set of core
types that represent the fundamental structures used throughout the system. This
page documents these types and their properties.

​ RunAgentInput Input parameters for running an agent. In the HTTP API, this is
the body of the POST request.

Copy

Ask AI type RunAgentInput = { threadId: string runId: string state: any
messages: Message[] tools: Tool[] context: Context[] forwardedProps: any }
Property Type Description threadId string ID of the conversation thread runId
string ID of the current run state any Current state of the agent messages
Message[] Array of messages in the conversation tools Tool[] Array of tools
available to the agent context Context[] Array of context objects provided to
the agent forwardedProps any Additional properties forwarded to the agent ​
Message Types The SDK includes several message types that represent different
kinds of messages in the system.

​ Role Represents the possible roles a message sender can have.

Copy

Ask AI type Role = "developer" | "system" | "assistant" | "user" | "tool" ​
DeveloperMessage Represents a message from a developer.

Copy

Ask AI type DeveloperMessage = { id: string role: "developer" content: string
name?: string } Property Type Description id string Unique identifier for the
message role "developer" Role of the message sender, fixed as “developer”
content string Text content of the message (required) name string Optional name
of the sender ​ SystemMessage Represents a system message.

Copy

Ask AI type SystemMessage = { id: string role: "system" content: string name?:
string } Property Type Description id string Unique identifier for the message
role "system" Role of the message sender, fixed as “system” content string Text
content of the message (required) name string Optional name of the sender ​
AssistantMessage Represents a message from an assistant.

Copy

Ask AI type AssistantMessage = { id: string role: "assistant" content?: string
name?: string toolCalls?: ToolCall[] } Property Type Description id string
Unique identifier for the message role "assistant" Role of the message sender,
fixed as “assistant” content string (optional) Text content of the message name
string (optional) Name of the sender toolCalls ToolCall[] (optional) Tool calls
made in this message ​ UserMessage Represents a message from a user.

Copy

Ask AI type UserMessage = { id: string role: "user" content: string name?:
string } Property Type Description id string Unique identifier for the message
role "user" Role of the message sender, fixed as “user” content string Text
content of the message (required) name string Optional name of the sender ​
ToolMessage Represents a message from a tool.

Copy

Ask AI type ToolMessage = { id: string content: string role: "tool" toolCallId:
string } Property Type Description id string Unique identifier for the message
content string Text content of the message role "tool" Role of the message
sender, fixed as “tool” toolCallId string ID of the tool call this message
responds to ​ Message A union type representing any type of message in the
system.

Copy

Ask AI type Message = | DeveloperMessage | SystemMessage | AssistantMessage |
UserMessage | ToolMessage ​ ToolCall Represents a tool call made by an agent.

Copy

Ask AI type ToolCall = { id: string type: "function" function: FunctionCall }
Property Type Description id string Unique identifier for the tool call type
"function" Type of the tool call, always “function” function FunctionCall
Details about the function being called ​ FunctionCall Represents function name
and arguments in a tool call.

Copy

Ask AI type FunctionCall = { name: string arguments: string } Property Type
Description name string Name of the function to call arguments string
JSON-encoded string of arguments to the function ​ Context Represents a piece of
contextual information provided to an agent.

Copy

Ask AI type Context = { description: string value: string } Property Type
Description description string Description of what this context represents value
string The actual context value ​ Tool Defines a tool that can be called by an
agent.

Copy

Ask AI type Tool = { name: string description: string parameters: any // JSON
Schema } Property Type Description name string Name of the tool description
string Description of what the tool does parameters any JSON Schema defining the
parameters for the tool ​ State Represents the state of an agent during
execution.

Copy

Ask AI type State = any The state type is flexible and can hold any data
structure needed by the agent implementation.

Events Documentation for the events used in the Agent User Interaction Protocol
SDK

​ Events The Agent User Interaction Protocol SDK uses a streaming event-based
architecture. Events are the fundamental units of communication between agents
and the frontend. This section documents the event types and their properties.

​ EventType Enum The EventType enum defines all possible event types in the
system:

Copy

Ask AI enum EventType { TEXT_MESSAGE_START = "TEXT_MESSAGE_START",
TEXT_MESSAGE_CONTENT = "TEXT_MESSAGE_CONTENT", TEXT_MESSAGE_END =
"TEXT_MESSAGE_END", TOOL_CALL_START = "TOOL_CALL_START", TOOL_CALL_ARGS =
"TOOL_CALL_ARGS", TOOL_CALL_END = "TOOL_CALL_END", TOOL_CALL_RESULT =
"TOOL_CALL_RESULT", STATE_SNAPSHOT = "STATE_SNAPSHOT", STATE_DELTA =
"STATE_DELTA", MESSAGES_SNAPSHOT = "MESSAGES_SNAPSHOT", RAW = "RAW", CUSTOM =
"CUSTOM", RUN_STARTED = "RUN_STARTED", RUN_FINISHED = "RUN_FINISHED", RUN_ERROR
= "RUN_ERROR", STEP_STARTED = "STEP_STARTED", STEP_FINISHED = "STEP_FINISHED", }
​ BaseEvent All events inherit from the BaseEvent type, which provides common
properties shared across all event types.

Copy

Ask AI type BaseEvent = { type: EventType // Discriminator field timestamp?:
number rawEvent?: any } Property Type Description type EventType The type of
event (discriminator field for the union) timestamp number (optional) Timestamp
when the event was created rawEvent any (optional) Original event data if this
event was transformed ​ Lifecycle Events These events represent the lifecycle of
an agent run.

​ RunStartedEvent Signals the start of an agent run.

Copy

Ask AI type RunStartedEvent = BaseEvent & { type: EventType.RUN_STARTED
threadId: string runId: string } Property Type Description threadId string ID of
the conversation thread runId string ID of the agent run ​ RunFinishedEvent
Signals the successful completion of an agent run.

Copy

Ask AI type RunFinishedEvent = BaseEvent & { type: EventType.RUN_FINISHED
threadId: string runId: string result?: any } Property Type Description threadId
string ID of the conversation thread runId string ID of the agent run result any
(optional) Result data from the agent run ​ RunErrorEvent Signals an error
during an agent run.

Copy

Ask AI type RunErrorEvent = BaseEvent & { type: EventType.RUN_ERROR message:
string code?: string } Property Type Description message string Error message
code string (optional) Error code ​ StepStartedEvent Signals the start of a step
within an agent run.

Copy

Ask AI type StepStartedEvent = BaseEvent & { type: EventType.STEP_STARTED
stepName: string } Property Type Description stepName string Name of the step ​
StepFinishedEvent Signals the completion of a step within an agent run.

Copy

Ask AI type StepFinishedEvent = BaseEvent & { type: EventType.STEP_FINISHED
stepName: string } Property Type Description stepName string Name of the step ​
Text Message Events These events represent the lifecycle of text messages in a
conversation.

​ TextMessageStartEvent Signals the start of a text message.

Copy

Ask AI type TextMessageStartEvent = BaseEvent & { type:
EventType.TEXT_MESSAGE_START messageId: string role: "assistant" } Property Type
Description messageId string Unique identifier for the message role "assistant"
Role is always “assistant” ​ TextMessageContentEvent Represents a chunk of
content in a streaming text message.

Copy

Ask AI type TextMessageContentEvent = BaseEvent & { type:
EventType.TEXT_MESSAGE_CONTENT messageId: string delta: string // Non-empty
string } Property Type Description messageId string Matches the ID from
TextMessageStartEvent delta string Text content chunk (non-empty) ​
TextMessageEndEvent Signals the end of a text message.

Copy

Ask AI type TextMessageEndEvent = BaseEvent & { type: EventType.TEXT_MESSAGE_END
messageId: string } Property Type Description messageId string Matches the ID
from TextMessageStartEvent ​ Tool Call Events These events represent the
lifecycle of tool calls made by agents.

​ ToolCallStartEvent Signals the start of a tool call.

Copy

Ask AI type ToolCallStartEvent = BaseEvent & { type: EventType.TOOL_CALL_START
toolCallId: string toolCallName: string parentMessageId?: string } Property Type
Description toolCallId string Unique identifier for the tool call toolCallName
string Name of the tool being called parentMessageId string (optional) ID of the
parent message ​ ToolCallArgsEvent Represents a chunk of argument data for a
tool call.

Copy

Ask AI type ToolCallArgsEvent = BaseEvent & { type: EventType.TOOL_CALL_ARGS
toolCallId: string delta: string } Property Type Description toolCallId string
Matches the ID from ToolCallStartEvent delta string Argument data chunk ​
ToolCallEndEvent Signals the end of a tool call.

Copy

Ask AI type ToolCallEndEvent = BaseEvent & { type: EventType.TOOL_CALL_END
toolCallId: string } Property Type Description toolCallId string Matches the ID
from ToolCallStartEvent ​ ToolCallResultEvent Provides the result of a tool call
execution.

Copy

Ask AI type ToolCallResultEvent = BaseEvent & { type: EventType.TOOL_CALL_RESULT
messageId: string toolCallId: string content: string role?: "tool" } Property
Type Description messageId string ID of the conversation message this result
belongs to toolCallId string Matches the ID from the corresponding
ToolCallStartEvent content string The actual result/output content from the tool
execution role "tool" (optional) Optional role identifier, typically “tool” for
tool results ​ State Management Events These events are used to manage agent
state.

​ StateSnapshotEvent Provides a complete snapshot of an agent’s state.

Copy

Ask AI type StateSnapshotEvent = BaseEvent & { type: EventType.STATE_SNAPSHOT
snapshot: any // StateSchema } Property Type Description snapshot any Complete
state snapshot ​ StateDeltaEvent Provides a partial update to an agent’s state
using JSON Patch.

Copy

Ask AI type StateDeltaEvent = BaseEvent & { type: EventType.STATE_DELTA delta:
any[] // JSON Patch operations (RFC 6902) } Property Type Description delta
any[] Array of JSON Patch operations ​ MessagesSnapshotEvent Provides a snapshot
of all messages in a conversation.

Copy

Ask AI type MessagesSnapshotEvent = BaseEvent & { type:
EventType.MESSAGES_SNAPSHOT messages: Message[] } Property Type Description
messages Message[] Array of message objects ​ Special Events ​ RawEvent Used to
pass through events from external systems.

Copy

Ask AI type RawEvent = BaseEvent & { type: EventType.RAW event: any source?:
string } Property Type Description event any Original event data source string
(optional) Source of the event ​ CustomEvent Used for application-specific
custom events.

Copy

Ask AI type CustomEvent = BaseEvent & { type: EventType.CUSTOM name: string
value: any } Property Type Description name string Name of the custom event
value any Value associated with the event ​ Event Schemas The SDK uses Zod
schemas to validate events:

Copy

Ask AI const EventSchemas = z.discriminatedUnion("type", [
TextMessageStartEventSchema, TextMessageContentEventSchema,
TextMessageEndEventSchema, ToolCallStartEventSchema, ToolCallArgsEventSchema,
ToolCallEndEventSchema, ToolCallResultEventSchema, StateSnapshotEventSchema,
StateDeltaEventSchema, MessagesSnapshotEventSchema, RawEventSchema,
CustomEventSchema, RunStartedEventSchema, RunFinishedEventSchema,
RunErrorEventSchema, StepStartedEventSchema, StepFinishedEventSchema, ]) This
allows for runtime validation of events and provides TypeScript type inference.

@ag-ui/client Overview Client package overview

​ @ag-ui/client The Agent User Interaction Protocol Client SDK provides agent
connectivity options for AI systems. This package builds on the core types and
events to deliver flexible connection methods to agent implementations.

Copy

Ask AI npm install @ag-ui/client ​ AbstractAgent AbstractAgent is the base agent
class for implementing custom agent connectivity. Extending this class and
implementing run() lets you bridge your own service or agent implementation to
AG-UI.

Configuration - Setup with agent ID, messages, and state Core Methods - Run,
abort, and clone functionality Protected Methods - Extensible hooks for custom
implementations Properties - State and message tracking AbstractAgent Reference
Base class for creating custom agent connections

​ HttpAgent Concrete implementation for HTTP-based agent connectivity:

Configuration - URL and header setup Methods - HTTP-specific execution and
cancellation Protected Methods - Customizable HTTP request handling Properties -
Connection management HttpAgent Reference Ready-to-use HTTP implementation for
agent connectivity, using a highly efficient event encoding format

​ AgentSubscriber Event-driven subscriber system for handling agent lifecycle
events and state mutations during agent execution:

Event Handlers - Lifecycle, message, tool call, and state events State
Management - Mutation control and propagation handling Usage Examples - Logging,
persistence, and error handling patterns Integration - Registering and using
subscribers with agents

@ag-ui/client AbstractAgent Base agent implementation with core event handling

​ AbstractAgent The AbstractAgent class provides the foundation for all agent
implementations in the Agent User Interaction Protocol. It handles the core
event stream processing, state management, and message history.

Copy

Ask AI import { AbstractAgent } from "@ag-ui/client" ​ Configuration By default,
all agents are configured by providing an optional AgentConfig object to the
constructor.

Copy

Ask AI interface AgentConfig { agentId?: string // The identifier of the agent
description?: string // A description of the agent, used by the LLM threadId?:
string // The conversation thread identifier initialMessages?: Message[] // An
array of initial messages initialState?: State // The initial state of the agent
} ​ Adding Configuration Options in your Subclass To add additional
configuration options, it is recommended to extend the AgentConfig interface and
call the super constructor with the extended config from your subclass like
this:

Copy

Ask AI interface MyAgentConfig extends AgentConfig { myConfigOption: string }

class MyAgent extends AbstractAgent { private myConfigOption: string

constructor(config: MyAgentConfig) { super(config) this.myConfigOption =
config.myConfigOption } } ​ Core Methods ​ runAgent() The primary method for
executing an agent and processing the result.

Copy

Ask AI runAgent(parameters?: RunAgentParameters, subscriber?: AgentSubscriber):
Promise<RunAgentResult> ​ Parameters

Copy

Ask AI interface RunAgentParameters { runId?: string // Unique ID for this
execution run tools?: Tool[] // Available tools for the agent context?:
Context[] // Contextual information forwardedProps?: Record<string, any> //
Additional properties to forward } The optional subscriber parameter allows you
to provide an AgentSubscriber for handling events during this specific run.

​ Return Value

Copy

Ask AI interface RunAgentResult { result: any // The final result returned by
the agent newMessages: Message[] // New messages added during this run } ​
subscribe() Adds an AgentSubscriber to handle events across multiple agent runs.

Copy

Ask AI subscribe(subscriber: AgentSubscriber): { unsubscribe: () => void }
Returns an object with an unsubscribe() method to remove the subscriber when no
longer needed.

​ abortRun() Cancels the current agent execution.

Copy

Ask AI abortRun(): void ​ clone() Creates a deep copy of the agent instance.

Copy

Ask AI clone(): AbstractAgent ​ Properties agentId: Unique identifier for the
agent instance description: Human-readable description threadId: Conversation
thread identifier messages: Array of conversation messages state: Current agent
state object ​ Protected Methods These methods are meant to be implemented or
extended by subclasses:

​ run() Executes the agent and returns an observable event stream.

Copy

Ask AI protected abstract run(input: RunAgentInput): RunAgent ​ apply()
Processes events from the run and updates the agent state.

Copy

Ask AI protected apply(input: RunAgentInput): ApplyEvents ​
prepareRunAgentInput() Prepares the input parameters for the agent execution.

Copy

Ask AI protected prepareRunAgentInput(parameters?: RunAgentParameters):
RunAgentInput ​ onError() and onFinalize() Lifecycle hooks for error handling
and cleanup operations.

Copy

Ask AI protected onError(error: Error): void protected onFinalize(): void

@ag-ui/client HttpAgent HTTP-based agent for connecting to remote AI agents

​ HttpAgent The HttpAgent extends AbstractAgent to provide HTTP-based
connectivity to remote AI agents. It handles the request/response cycle and
transforms the HTTP event stream into standard Agent User Interaction Protocol
events.

Copy

Ask AI import { HttpAgent } from "@ag-ui/client" ​ Configuration When creating
an HTTP agent, you need to provide an HttpAgentConfig object:

Copy

Ask AI interface HttpAgentConfig extends AgentConfig { url: string // Endpoint
URL for the agent service headers?: Record<string, string> // Optional HTTP
headers } ​ Creating an HttpAgent

Copy

Ask AI const agent = new HttpAgent({ url: "https://api.example.com/v1/agent",
headers: { Authorization: "Bearer your-api-key", }, }) ​ Methods ​ runAgent()
Executes the agent by making an HTTP request to the configured endpoint.

Copy

Ask AI runAgent(parameters?: RunAgentParameters, subscriber?: AgentSubscriber):
Promise<RunAgentResult> ​ Parameters The parameters argument follows the
standard RunAgentParameters interface. The optional subscriber parameter allows
you to provide an AgentSubscriber for handling events during this specific run.

​ Return Value

Copy

Ask AI interface RunAgentResult { result: any // The final result returned by
the agent newMessages: Message[] // New messages added during this run } ​
subscribe() Adds an AgentSubscriber to handle events across multiple agent runs.

Copy

Ask AI subscribe(subscriber: AgentSubscriber): { unsubscribe: () => void }
Returns an object with an unsubscribe() method to remove the subscriber when no
longer needed.

​ abortRun() Cancels the current HTTP request using the AbortController.

Copy

Ask AI abortRun(): void ​ Protected Methods ​ requestInit() Configures the HTTP
request. Override this method to customize how requests are made.

Copy

Ask AI protected requestInit(input: RunAgentInput): RequestInit Default
implementation:

Copy

Ask AI { method: "POST", headers: { ...this.headers, "Content-Type":
"application/json", Accept: "text/event-stream", }, body: JSON.stringify(input),
signal: this.abortController.signal, } ​ run() Implements the abstract run()
method from AbstractAgent using HTTP requests.

Copy

Ask AI protected run(input: RunAgentInput): RunAgent ​ Properties url: The
endpoint URL for the agent service headers: HTTP headers to include with
requests abortController: AbortController instance for request cancellation

@ag-ui/client AgentSubscriber Event-driven subscriber system for agent lifecycle
and event handling

​ AgentSubscriber The AgentSubscriber interface provides a comprehensive
event-driven system for handling agent lifecycle events, message updates, and
state mutations during agent execution. It allows you to hook into various
stages of the agent’s operation and modify its behavior.

Copy

Ask AI import { AgentSubscriber } from "@ag-ui/client" ​ Overview
AgentSubscriber defines a collection of optional event handlers and lifecycle
hooks that can respond to different stages of agent execution. All methods in
the interface are optional, allowing you to implement only the events you need
to handle.

All subscriber methods can be either synchronous or asynchronous - if they
return a Promise, the agent will await their completion before proceeding.

​ Adding Subscribers to Agents Subscribers can be added to agents in two ways:

​ Permanent Subscription Use the subscribe() method to add a subscriber that
will persist across multiple agent runs:

Copy

Ask AI const agent = new HttpAgent({ url: "https://api.example.com/agent" })

const subscriber: AgentSubscriber = { onTextMessageContentEvent: ({
textMessageBuffer }) => { console.log("Streaming text:", textMessageBuffer) }, }

// Add permanent subscriber const subscription = agent.subscribe(subscriber)

// Later, remove the subscriber if needed subscription.unsubscribe() ​ Temporary
Subscription Pass a subscriber directly to runAgent() for one-time use:

Copy

Ask AI const temporarySubscriber: AgentSubscriber = { onRunFinishedEvent: ({
result }) => { console.log("Run completed with result:", result) }, }

// Use subscriber for this run only await agent.runAgent({ tools: [myTool] },
temporarySubscriber) ​ Core Interfaces ​ AgentSubscriber The main interface that
defines all available event handlers and lifecycle hooks. All methods in the
interface are optional, allowing you to implement only the events you need to
handle.

​ AgentStateMutation Event handlers can return an AgentStateMutation object to
modify the agent’s state and control event processing:

Copy

Ask AI interface AgentStateMutation { messages?: Message[] // Update the message
history state?: State // Update the agent state stopPropagation?: boolean //
Prevent further subscribers from processing this event } When a subscriber
returns a mutation:

messages: Replaces the current message history state: Replaces the current agent
state stopPropagation: If true, prevents subsequent subscribers from handling
the event (useful for overriding default behavior) ​ AgentSubscriberParams
Common parameters passed to most subscriber methods:

Copy

Ask AI interface AgentSubscriberParams { messages: Message[] // Current message
history state: State // Current agent state agent: AbstractAgent // The agent
instance input: RunAgentInput // The original input parameters } ​ Event
Handlers ​ Lifecycle Events ​ onRunInitialized() Called when the agent run is
first initialized, before any processing begins.

Copy

Ask AI onRunInitialized?(params: AgentSubscriberParams):
MaybePromise<Omit<AgentStateMutation, "stopPropagation"> | void> ​ onRunFailed()
Called when the agent run encounters an error.

Copy

Ask AI onRunFailed?(params: { error: Error } & AgentSubscriberParams):
MaybePromise<Omit<AgentStateMutation, "stopPropagation"> | void> ​
onRunFinalized() Called when the agent run completes, regardless of success or
failure.

Copy

Ask AI onRunFinalized?(params: AgentSubscriberParams):
MaybePromise<Omit<AgentStateMutation, "stopPropagation"> | void> ​ Event
Handlers ​ onEvent() General event handler that receives all events during agent
execution.

Copy

Ask AI onEvent?(params: { event: BaseEvent } & AgentSubscriberParams):
MaybePromise<AgentStateMutation | void> ​ onRunStartedEvent() Triggered when an
agent run begins execution.

Copy

Ask AI onRunStartedEvent?(params: { event: RunStartedEvent } &
AgentSubscriberParams): MaybePromise<AgentStateMutation | void> ​
onRunFinishedEvent() Called when an agent run completes successfully.

Copy

Ask AI onRunFinishedEvent?(params: { event: RunFinishedEvent; result?: any } &
AgentSubscriberParams): MaybePromise<AgentStateMutation | void> ​
onRunErrorEvent() Triggered when an agent run encounters an error.

Copy

Ask AI onRunErrorEvent?(params: { event: RunErrorEvent } &
AgentSubscriberParams): MaybePromise<AgentStateMutation | void> ​
onStepStartedEvent() Called when a step within an agent run begins.

Copy

Ask AI onStepStartedEvent?(params: { event: StepStartedEvent } &
AgentSubscriberParams): MaybePromise<AgentStateMutation | void> ​
onStepFinishedEvent() Triggered when a step within an agent run completes.

Copy

Ask AI onStepFinishedEvent?(params: { event: StepFinishedEvent } &
AgentSubscriberParams): MaybePromise<AgentStateMutation | void> ​ Message Events
​ onTextMessageStartEvent() Triggered when a text message starts being
generated.

Copy

Ask AI onTextMessageStartEvent?(params: { event: TextMessageStartEvent } &
AgentSubscriberParams): MaybePromise<AgentStateMutation | void> ​
onTextMessageContentEvent() Called for each chunk of text content as it’s
generated.

Copy

Ask AI onTextMessageContentEvent?(params: { event: TextMessageContentEvent;
textMessageBuffer: string } & AgentSubscriberParams):
MaybePromise<AgentStateMutation | void> ​ onTextMessageEndEvent() Called when a
text message generation is complete.

Copy

Ask AI onTextMessageEndEvent?(params: { event: TextMessageEndEvent;
textMessageBuffer: string } & AgentSubscriberParams):
MaybePromise<AgentStateMutation | void> ​ Tool Call Events ​
onToolCallStartEvent() Triggered when a tool call begins.

Copy

Ask AI onToolCallStartEvent?(params: { event: ToolCallStartEvent } &
AgentSubscriberParams): MaybePromise<AgentStateMutation | void> ​
onToolCallArgsEvent() Called as tool call arguments are being parsed, providing
both raw and parsed argument data.

Copy

Ask AI onToolCallArgsEvent?(params: { event: ToolCallArgsEvent; toolCallBuffer:
string; toolCallName: string; partialToolCallArgs: Record<string, any> } &
AgentSubscriberParams): MaybePromise<AgentStateMutation | void> ​
onToolCallEndEvent() Called when a tool call is complete with final arguments.

Copy

Ask AI onToolCallEndEvent?(params: { event: ToolCallEndEvent; toolCallName:
string; toolCallArgs: Record<string, any> } & AgentSubscriberParams):
MaybePromise<AgentStateMutation | void> ​ onToolCallResultEvent() Triggered when
a tool call result is received.

Copy

Ask AI onToolCallResultEvent?(params: { event: ToolCallResultEvent } &
AgentSubscriberParams): MaybePromise<AgentStateMutation | void> ​ State Events ​
onStateSnapshotEvent() Called when a complete state snapshot is provided.

Copy

Ask AI onStateSnapshotEvent?(params: { event: StateSnapshotEvent } &
AgentSubscriberParams): MaybePromise<AgentStateMutation | void> ​
onStateDeltaEvent() Triggered when partial state changes are applied.

Copy

Ask AI onStateDeltaEvent?(params: { event: StateDeltaEvent } &
AgentSubscriberParams): MaybePromise<AgentStateMutation | void> ​
onMessagesSnapshotEvent() Called when a complete message history snapshot is
provided.

Copy

Ask AI onMessagesSnapshotEvent?(params: { event: MessagesSnapshotEvent } &
AgentSubscriberParams): MaybePromise<AgentStateMutation | void> ​ onRawEvent()
Handler for raw, unprocessed events.

Copy

Ask AI onRawEvent?(params: { event: RawEvent } & AgentSubscriberParams):
MaybePromise<AgentStateMutation | void> ​ onCustomEvent() Handler for custom
application-specific events.

Copy

Ask AI onCustomEvent?(params: { event: CustomEvent } & AgentSubscriberParams):
MaybePromise<AgentStateMutation | void> ​ State Change Handlers ​
onMessagesChanged() Called when the agent’s message history is updated.

Copy

Ask AI onMessagesChanged?(params: Omit<AgentSubscriberParams, "input"> & {
input?: RunAgentInput }): MaybePromise<void> ​ onStateChanged() Triggered when
the agent’s state is modified.

Copy

Ask AI onStateChanged?(params: Omit<AgentSubscriberParams, "input"> & { input?:
RunAgentInput }): MaybePromise<void> ​ onNewMessage() Called when a new message
is added to the conversation.

Copy

Ask AI onNewMessage?(params: { message: Message } & Omit<AgentSubscriberParams,
"input"> & { input?: RunAgentInput }): MaybePromise<void> ​ onNewToolCall()
Triggered when a new tool call is added to a message.

Copy

Ask AI onNewToolCall?(params: { toolCall: ToolCall } &
Omit<AgentSubscriberParams, "input"> & { input?: RunAgentInput }):
MaybePromise<void> ​ Async Support All subscriber methods support both
synchronous and asynchronous execution:

Copy

Ask AI const subscriber: AgentSubscriber = { // Synchronous handler
onTextMessageContentEvent: ({ textMessageBuffer }) => {
updateUI(textMessageBuffer) },

// Asynchronous handler onStateChanged: async ({ state }) => { await
saveStateToDatabase(state) },

// Async handler with mutation onRunInitialized: async ({ messages, state }) =>
{ const enrichedState = await loadUserPreferences() return { state: { ...state,
...enrichedState }, } }, } ​ Multiple Subscribers Agents can have multiple
subscribers, which are processed in the order they were added:

Copy

Ask AI // First subscriber modifies state const stateEnricher: AgentSubscriber =
{ onRunInitialized: ({ state }) => ({ state: { ...state, timestamp: new
Date().toISOString() }, }), }

// Second subscriber sees the modified state const logger: AgentSubscriber = {
onRunInitialized: ({ state }) => { console.log("State after enrichment:", state)
}, }

agent.subscribe(stateEnricher) agent.subscribe(logger) ​ Integration with Agents
Basic usage pattern:

Copy

Ask AI const agent = new HttpAgent({ url: "https://api.example.com/agent" })

// Add persistent subscriber agent.subscribe({ onTextMessageContentEvent: ({
textMessageBuffer }) => { updateStreamingUI(textMessageBuffer) },
onRunFinishedEvent: ({ result }) => { displayFinalResult(result) }, })

// Run agent (subscriber will be called automatically) const result = await
agent.runAgent({ tools: [myTool], })
