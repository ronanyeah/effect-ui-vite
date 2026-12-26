import { Effect, Layer, Result, Stream } from "effect";
import { Component, Head, Subscription, UiStruct } from "effect/ui";
import { CopyHash, CreateTodo, LoadTodos, SaveTodos } from "./app/commands.ts";
import { AppDef, AppMessage } from "./app/model.ts";
import { appView, shortHash } from "./app/view.ts";
import { Clipboard } from "./services/Clipboard.ts";
import { Hasher } from "./services/Hasher.ts";
import { TodoStorage } from "./services/TodoStorage.ts";

export { CopyHash, CreateTodo, LoadTodos, SaveTodos } from "./app/commands.ts";
export { AppMessage } from "./app/model.ts";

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
            onFailure: () =>
              AppMessage.FailedSyncTodos({
                reason: "Saved todos in localStorage were invalid",
              }),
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
