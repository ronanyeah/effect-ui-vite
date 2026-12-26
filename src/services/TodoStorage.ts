import {
  Context,
  Data,
  Effect,
  Layer,
  Queue,
  type Result,
  Schema,
  Stream,
} from "effect";
import { Todo } from "../Todo.ts";

const STORAGE_KEY = "effect-ui-vite.todos.v1";

const StoredTodos = Schema.fromJsonString(Schema.Array(Todo));

export class StorageReadFailed extends Data.TaggedError("StorageReadFailed")<{
  readonly cause: unknown;
}> {}

export class StorageDecodeFailed extends Data.TaggedError(
  "StorageDecodeFailed",
)<{
  readonly cause: unknown;
}> {}

export class StorageEncodeFailed extends Data.TaggedError(
  "StorageEncodeFailed",
)<{
  readonly cause: unknown;
}> {}

export class StorageWriteFailed extends Data.TaggedError("StorageWriteFailed")<{
  readonly cause: unknown;
}> {}

export type StorageLoadError = StorageReadFailed | StorageDecodeFailed;

export type StorageSaveError = StorageEncodeFailed | StorageWriteFailed;

const decodeTodos = (
  raw: string | null,
): Effect.Effect<ReadonlyArray<Todo>, StorageDecodeFailed> =>
  raw === null
    ? Effect.succeed([])
    : Schema.decodeEffect(StoredTodos)(raw).pipe(
        Effect.mapError((cause) => new StorageDecodeFailed({ cause })),
        Effect.tapError((error) => Effect.logError(error.cause)),
      );

export class TodoStorage extends Context.Service<
  TodoStorage,
  {
    readonly load: Effect.Effect<ReadonlyArray<Todo>, StorageLoadError>;
    save(todos: ReadonlyArray<Todo>): Effect.Effect<void, StorageSaveError>;
    readonly changes: Stream.Stream<
      Result.Result<ReadonlyArray<Todo>, StorageDecodeFailed>
    >;
  }
>()("app/TodoStorage") {
  static readonly layerLocalStorage = Layer.succeed(
    TodoStorage,
    TodoStorage.of({
      load: Effect.try({
        try: () => window.localStorage.getItem(STORAGE_KEY),
        catch: (cause) => new StorageReadFailed({ cause }),
      }).pipe(
        Effect.tapError((error) => Effect.logError(error.cause)),
        Effect.flatMap(decodeTodos),
      ),

      save: (todos) =>
        Schema.encodeEffect(StoredTodos)(todos).pipe(
          Effect.mapError((cause) => new StorageEncodeFailed({ cause })),
          Effect.flatMap((encoded) =>
            Effect.try({
              try: () => {
                window.localStorage.setItem(STORAGE_KEY, encoded);
              },
              catch: (cause) => new StorageWriteFailed({ cause }),
            }),
          ),
          Effect.tapError((error) => Effect.logError(error.cause)),
        ),

      changes: Stream.callback<string | null>((queue) => {
        const onStorage = (event: StorageEvent) => {
          if (event.storageArea !== window.localStorage) return;
          if (event.key !== STORAGE_KEY && event.key !== null) return;
          Queue.offerUnsafe(queue, event.newValue);
        };
        return Effect.acquireRelease(
          Effect.sync(() => window.addEventListener("storage", onStorage)),
          () =>
            Effect.sync(() => window.removeEventListener("storage", onStorage)),
        );
      }).pipe(Stream.mapEffect((raw) => Effect.result(decodeTodos(raw)))),
    }),
  );
}
