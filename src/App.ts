import "./index.css";

import {
  Command,
  Component,
  Head,
  Subscription,
  UiSchema,
  UiStruct,
} from "@effect/ui";
import { Button, Checkbox } from "@effect/ui-kit";
import { Html } from "@effect/ui/html";
import { Effect, Layer, Result, Schema, Stream } from "effect";
import { Filter, Todo } from "./Todo";
import { Clipboard } from "./services/Clipboard";
import { Hasher } from "./services/Hasher";
import { TodoStorage } from "./services/TodoStorage";

const FILTERS: ReadonlyArray<{ readonly value: Filter; readonly label: string }> = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

const AppModel = Schema.Struct({
  todos: Schema.Array(Todo),
  draft: Schema.String,
  filter: Filter,
  notice: Schema.NullOr(Schema.String),
});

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

export class LoadTodos extends Command.Service<LoadTodos>()("todos/LoadTodos", {
  success: AppMessage,
  mode: "switch",
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const storage = yield* TodoStorage;
      return () =>
        storage.load.pipe(
          Effect.match({
            onSuccess: (todos) => AppMessage.SucceededLoadTodos({ todos }),
            onFailure: ({ reason }) => AppMessage.FailedLoadTodos({ reason }),
          }),
        );
    }),
  );
}

export class SaveTodos extends Command.Service<SaveTodos>()("todos/SaveTodos", {
  args: { todos: Schema.Array(Todo) },
  success: AppMessage,
  mode: "switch",
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const storage = yield* TodoStorage;
      return ({ todos }) =>
        storage.save(todos).pipe(
          Effect.match({
            onSuccess: () => AppMessage.SucceededSaveTodos(),
            onFailure: ({ reason }) => AppMessage.FailedSaveTodos({ reason }),
          }),
        );
    }),
  );
}

export class CreateTodo extends Command.Service<CreateTodo>()(
  "todos/CreateTodo",
  {
    args: { title: Schema.String },
    success: AppMessage,
  },
) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const hasher = yield* Hasher;
      return ({ title }) =>
        hasher.sha256(title).pipe(
          Effect.flatMap((hash) =>
            Effect.sync(() => ({
              id: crypto.randomUUID(),
              title,
              completed: false,
              hash,
            })),
          ),
          Effect.match({
            onSuccess: (todo) => AppMessage.SucceededCreateTodo({ todo }),
            onFailure: ({ reason }) => AppMessage.FailedCreateTodo({ reason }),
          }),
        );
    }),
  );
}

export class CopyHash extends Command.Service<CopyHash>()("todos/CopyHash", {
  args: { hash: Schema.String },
  success: AppMessage,
  mode: "switch",
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const clipboard = yield* Clipboard;
      return ({ hash }) =>
        clipboard.writeText(hash).pipe(
          Effect.match({
            onSuccess: () => AppMessage.SucceededCopyHash({ hash }),
            onFailure: ({ reason }) => AppMessage.FailedCopyHash({ reason }),
          }),
        );
    }),
  );
}

const matchesFilter = (todo: Todo, filter: Filter): boolean => {
  switch (filter) {
    case "all":
      return true;
    case "active":
      return !todo.completed;
    case "completed":
      return todo.completed;
  }
};

const shortHash = (hash: string): string => hash.slice(0, 8);

// Class strings live in `*Class` constants so the Tailwind lint rules check them.
const pageClass =
  "min-h-screen bg-neutral-200 p-10 font-mono text-[17px] text-black";

const containerClass = "mx-auto flex w-full max-w-[540px] flex-col gap-8";

const headerClass = "flex flex-col gap-2";

const titleClass = "text-[25px] font-bold";

const subtitleClass = "text-sm text-neutral-600";

const boxClass = "flex flex-col gap-5 border-2 border-black p-5";

const formClass = "flex gap-3";

const inputClass =
  "w-full border border-neutral-400 bg-white p-2.5 placeholder:text-neutral-400 focus-visible:outline-2 focus-visible:outline-black";

const buttonClass =
  "cursor-pointer border border-black px-3 py-2.5 hover:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:opacity-40";

const activeFilterClass =
  "cursor-pointer border border-black bg-black px-3 py-1.5 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

const filterClass =
  "cursor-pointer border border-black px-3 py-1.5 text-sm hover:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

const smallButtonClass =
  "cursor-pointer border border-black px-2.5 py-1 text-sm hover:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

const noticeClass = "border border-black bg-white p-2.5";

const spreadRowClass = "flex flex-wrap items-center justify-between gap-3";

const rowClass = "flex flex-wrap items-center gap-2";

const listClass = "flex flex-col divide-y divide-neutral-400";

const itemClass = "flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0";

const todoLabelClass = "flex min-w-0 flex-1 cursor-pointer items-center gap-3";

const checkboxClass =
  "flex size-5 shrink-0 cursor-pointer items-center justify-center border border-black bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

const checkboxTickClass = "text-xs font-bold";

const todoTextClass = "truncate";

const todoDoneTextClass = "truncate text-neutral-500 line-through";

const hashButtonClass =
  "shrink-0 cursor-pointer text-xs text-neutral-500 underline decoration-dotted hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

const emptyClass = "text-sm text-neutral-600";

const AppDef = Html.component({
  name: "App",
  model: AppModel,
  message: AppMessage,
});

const appView = AppDef.view((h, model) => {
  const visibleTodos = model.todos.filter((todo) =>
    matchesFilter(todo, model.filter),
  );
  const remainingCount = model.todos.filter((todo) => !todo.completed).length;
  const completedCount = model.todos.length - remainingCount;
  const isCreating = h.isRunning(CreateTodo);

  return h.div.class(pageClass).children(
    h.div.class(containerClass).children(
      h.header.class(headerClass).children(
        h.h1.class(titleClass).children("Todos"),
        h.p
          .class(subtitleClass)
          .children("Synced across tabs via localStorage · SHA-256 via Web Crypto"),
      ),
      model.notice !== null &&
        h.p.attr("role", "status").class(noticeClass).children(model.notice),
      h.section.class(boxClass).children(
        h.form
          .class(formClass)
          .on("submit", AppMessage.SubmittedDraft())
          .children(
            h.input
              .attrs({
                type: "text",
                placeholder: "What needs doing?",
                "aria-label": "New todo",
              })
              .class(inputClass)
              .value(model.draft)
              .on("input", ({ value }) => AppMessage.UpdatedDraft({ value })),
            Button(h, {
              props: {
                type: "submit",
                disabled: isCreating,
                focusableWhenDisabled: true,
              },
            })
              .class(buttonClass)
              .children(isCreating ? "Hashing…" : "Add"),
          ),
        h.div.class(spreadRowClass).children(
          h.div.class(rowClass).children(
            ...FILTERS.map(({ value, label }) =>
              Button(h, {
                onPress: AppMessage.SelectedFilter({ filter: value }),
              })
                .attr("aria-pressed", model.filter === value ? "true" : "false")
                .class(model.filter === value ? activeFilterClass : filterClass)
                .children(label),
            ),
          ),
          h.span
            .class(subtitleClass)
            .children(
              `${remainingCount} ${remainingCount === 1 ? "item" : "items"} left`,
            ),
        ),
        visibleTodos.length === 0
          ? h.p
              .class(emptyClass)
              .children(
                model.todos.length === 0
                  ? "No todos yet."
                  : "No todos match this filter.",
              )
          : h.ul.class(listClass).children(
              ...visibleTodos.map((todo) =>
                h.li
                  .key(todo.id)
                  .class(itemClass)
                  .children(
                    Checkbox(h, {
                      key: todo.id,
                      props: { checked: todo.completed },
                      onEmit: {
                        Toggled: ({ checked }) =>
                          AppMessage.ToggledTodo({
                            id: todo.id,
                            completed: checked,
                          }),
                      },
                      view: (checkbox) =>
                        h.label
                          .class(todoLabelClass)
                          .children(
                            checkbox
                              .root(h.button.class(checkboxClass))
                              .children(
                                checkbox
                                  .indicator(h.span.class(checkboxTickClass))
                                  .children(checkbox.checked ? "x" : ""),
                              ),
                            h.span
                              .class(
                                todo.completed
                                  ? todoDoneTextClass
                                  : todoTextClass,
                              )
                              .children(todo.title),
                          ),
                    }),
                    h.div.class(rowClass).children(
                      Button(h, {
                        onPress: AppMessage.ClickedCopyHash({
                          hash: todo.hash,
                        }),
                      })
                        .attrs({
                          title: `Copy sha256: ${todo.hash}`,
                          "aria-label": `Copy SHA-256 hash for ${todo.title}`,
                        })
                        .class(hashButtonClass)
                        .children(shortHash(todo.hash)),
                      Button(h, {
                        onPress: AppMessage.ClickedDelete({ id: todo.id }),
                      })
                        .attr("aria-label", `Delete ${todo.title}`)
                        .class(smallButtonClass)
                        .children("Delete"),
                    ),
                  ),
              ),
            ),
        completedCount > 0 &&
          h.div.class(spreadRowClass).children(
            h.span
              .class(subtitleClass)
              .children(`${completedCount} completed`),
            Button(h, { onPress: AppMessage.ClickedClearCompleted() })
              .class(smallButtonClass)
              .children("Clear completed"),
          ),
      ),
    ),
  );
});

export const AppNoDeps = AppDef.make({
  init: ($) =>
    $.set({
      todos: [],
      draft: "",
      filter: "all",
      notice: null,
    }).run(LoadTodos.make()),
  subscriptions: () => [
    Subscription.make(
      "storage-sync",
      Stream.unwrap(
        Effect.gen(function* () {
          const storage = yield* TodoStorage;
          return storage.changes;
        }),
      ).pipe(
        Stream.map(
          Result.match({
            onSuccess: (todos) => AppMessage.SyncedTodos({ todos }),
            onFailure: ({ reason }) => AppMessage.FailedSyncTodos({ reason }),
          }),
        ),
      ),
    ),
  ],
  update: {
    UpdatedDraft: ($, { value }) => $.evolve({ draft: value }),
    SubmittedDraft: ($) => {
      const title = $.model.draft.trim();
      return title === ""
        ? $.evolve({ notice: "Enter a todo" })
        : $.evolve({ notice: null }).run(CreateTodo.make({ title }));
    },
    SucceededCreateTodo: ($, { todo }) => {
      const todos = [...$.model.todos, todo];
      return $.evolve({ todos, draft: "", notice: null }).run(
        SaveTodos.make({ todos }),
      );
    },
    FailedCreateTodo: ($, { reason }) => $.evolve({ notice: reason }),
    ToggledTodo: ($, { id, completed }) => {
      const todos = $.model.todos.map((todo) =>
        todo.id === id ? UiStruct.evolve(todo, { completed }) : todo,
      );
      return $.evolve({ todos, notice: null }).run(SaveTodos.make({ todos }));
    },
    ClickedDelete: ($, { id }) => {
      const todos = $.model.todos.filter((todo) => todo.id !== id);
      return $.evolve({ todos, notice: null }).run(SaveTodos.make({ todos }));
    },
    ClickedClearCompleted: ($) => {
      const todos = $.model.todos.filter((todo) => !todo.completed);
      return $.evolve({ todos, notice: null }).run(SaveTodos.make({ todos }));
    },
    SelectedFilter: ($, { filter }) => $.evolve({ filter }),
    ClickedCopyHash: ($, { hash }) => $.run(CopyHash.make({ hash })),
    SucceededCopyHash: ($, { hash }) =>
      $.evolve({ notice: `Copied sha256: ${shortHash(hash)}` }),
    FailedCopyHash: ($, { reason }) => $.evolve({ notice: reason }),
    SucceededLoadTodos: ($, { todos }) => $.evolve({ todos, notice: null }),
    FailedLoadTodos: ($, { reason }) => $.evolve({ notice: reason }),
    SucceededSaveTodos: ($) => $.model,
    FailedSaveTodos: ($, { reason }) => $.evolve({ notice: reason }),
    SyncedTodos: ($, { todos }) => $.evolve({ todos, notice: null }),
    FailedSyncTodos: ($, { reason }) => $.evolve({ notice: reason }),
  },
  head: () => [Head.title("Todos")],
  view: appView,
});

export const App = AppNoDeps.pipe(
  Component.provide(
    Layer.mergeAll(
      LoadTodos.layer,
      SaveTodos.layer,
      CreateTodo.layer,
      CopyHash.layer,
    ).pipe(
      Layer.provideMerge(TodoStorage.layerLocalStorage),
      Layer.provide(
        Layer.mergeAll(Hasher.layerBrowser, Clipboard.layerBrowser),
      ),
    ),
  ),
);
