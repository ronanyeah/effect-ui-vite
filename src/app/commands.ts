import { Effect, Random, Schema } from "effect";
import { Command } from "effect/ui";
import { Todo } from "../Todo.ts";
import { Clipboard } from "../services/Clipboard.ts";
import { Hasher } from "../services/Hasher.ts";
import {
  type StorageLoadError,
  type StorageSaveError,
  TodoStorage,
} from "../services/TodoStorage.ts";
import { AppMessage } from "./model.ts";

const formatLoadError = (error: StorageLoadError): string => {
  switch (error._tag) {
    case "StorageReadFailed":
      return "Couldn't read todos from localStorage";
    case "StorageDecodeFailed":
      return "Saved todos in localStorage were invalid";
  }
};

const formatSaveError = (error: StorageSaveError): string => {
  switch (error._tag) {
    case "StorageEncodeFailed":
      return "Couldn't serialize todos";
    case "StorageWriteFailed":
      return "Couldn't save todos to localStorage";
  }
};

const nextId = Effect.all([
  Random.nextIntBetween(0, 0xffff_ffff),
  Random.nextIntBetween(0, 0xffff_ffff),
  Random.nextIntBetween(0, 0xffff_ffff),
  Random.nextIntBetween(0, 0xffff_ffff),
]).pipe(
  Effect.map((parts) =>
    parts.map((part) => part.toString(16).padStart(8, "0")).join("-"),
  ),
);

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
            onFailure: (error) =>
              AppMessage.FailedLoadTodos({ reason: formatLoadError(error) }),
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
            onFailure: (error) =>
              AppMessage.FailedSaveTodos({ reason: formatSaveError(error) }),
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
        Effect.all({ id: nextId, hash: hasher.sha256(title) }).pipe(
          Effect.map(({ id, hash }) => ({
            id,
            title,
            completed: false,
            hash,
          })),
          Effect.match({
            onSuccess: (todo) => AppMessage.SucceededCreateTodo({ todo }),
            onFailure: () =>
              AppMessage.FailedCreateTodo({
                reason: "Couldn't hash todo with Web Crypto",
              }),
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
            onFailure: () =>
              AppMessage.FailedCopyHash({
                reason: "Couldn't copy to clipboard",
              }),
          }),
        );
    }),
  );
}
