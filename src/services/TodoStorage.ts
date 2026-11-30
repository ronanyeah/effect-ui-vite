import { Context, Data, Effect, Layer, Queue, type Result, Schema, Stream } from "effect";
import { Todo } from "../Todo";

const STORAGE_KEY = "effect-ui-vite.todos.v1";

const StoredTodos = Schema.fromJsonString(Schema.Array(Todo));

export class StorageError extends Data.TaggedError("StorageError")<{
  readonly reason: string;
  readonly cause?: unknown;
}> {}

const decodeTodos = (raw: string | null) =>
  raw === null
    ? Effect.succeed([])
    : Schema.decodeUnknownEffect(StoredTodos)(raw).pipe(
        Effect.mapError(
          (cause) =>
            new StorageError({
              reason: "Saved todos in localStorage were invalid",
              cause,
            }),
        ),
        Effect.tapError((error) => Effect.logError(error.cause)),
      );

export class TodoStorage extends Context.Service<
  TodoStorage,
  {
    readonly load: Effect.Effect<ReadonlyArray<Todo>, StorageError>;
    save(todos: ReadonlyArray<Todo>): Effect.Effect<void, StorageError>;
    readonly changes: Stream.Stream<Result.Result<ReadonlyArray<Todo>, StorageError>>;
  }
>()("app/TodoStorage") {
  static readonly layerLocalStorage = Layer.succeed(
    TodoStorage,
    TodoStorage.of({
      load: Effect.try({
        try: () => window.localStorage.getItem(STORAGE_KEY),
        catch: (cause) =>
          new StorageError({
            reason: "Couldn't read todos from localStorage",
            cause,
          }),
      }).pipe(
        Effect.tapError((error) => Effect.logError(error.cause)),
        Effect.flatMap(decodeTodos),
      ),

      save: (todos) =>
        Schema.encodeEffect(StoredTodos)(todos).pipe(
          Effect.mapError(
            (cause) =>
              new StorageError({
                reason: "Couldn't serialize todos",
                cause,
              }),
          ),
          Effect.flatMap((encoded) =>
            Effect.try({
              try: () => {
                window.localStorage.setItem(STORAGE_KEY, encoded);
              },
              catch: (cause) =>
                new StorageError({
                  reason: "Couldn't save todos to localStorage",
                  cause,
                }),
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
          () => Effect.sync(() => window.removeEventListener("storage", onStorage)),
        );
      }).pipe(Stream.mapEffect((raw) => Effect.result(decodeTodos(raw)))),
    }),
  );
}
