import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Filter, Todo } from "../Todo.ts";

export const AppModel = Schema.Struct({
  todos: Schema.Array(Todo),
  draft: Schema.String,
  filter: Filter,
  notice: Schema.NullOr(Schema.String),
});

export type AppModel = typeof AppModel.Type;

export const AppMessage = UiSchema.TaggedEnum({
  UpdatedDraft: { value: Schema.String },
  SubmittedDraft: {},
  SucceededCreateTodo: { todo: Todo },
  FailedCreateTodo: { reason: Schema.String },
  ToggledTodo: { id: Schema.String, completed: Schema.Boolean },
  ClickedDelete: { id: Schema.String },
  ClickedClearCompleted: {},
  SelectedFilter: { filter: Filter },
  ClickedCopyHash: { hash: Schema.String },
  SucceededCopyHash: { hash: Schema.String },
  FailedCopyHash: { reason: Schema.String },
  SucceededLoadTodos: { todos: Schema.Array(Todo) },
  FailedLoadTodos: { reason: Schema.String },
  SucceededSaveTodos: {},
  FailedSaveTodos: { reason: Schema.String },
  SyncedTodos: { todos: Schema.Array(Todo) },
  FailedSyncTodos: { reason: Schema.String },
});

export type AppMessage = typeof AppMessage.Type;

export const AppDef = Html.component({
  name: "App",
  model: AppModel,
  message: AppMessage,
});
