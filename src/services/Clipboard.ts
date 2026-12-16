import { Context, Data, Effect, Layer } from "effect";

export class ClipboardWriteFailed extends Data.TaggedError(
  "ClipboardWriteFailed",
)<{
  readonly cause: unknown;
}> {}

export class Clipboard extends Context.Service<
  Clipboard,
  {
    writeText(text: string): Effect.Effect<void, ClipboardWriteFailed>;
  }
>()("app/Clipboard") {
  static readonly layerBrowser = Layer.succeed(
    Clipboard,
    Clipboard.of({
      writeText: (text) =>
        Effect.tryPromise({
          try: () => navigator.clipboard.writeText(text),
          catch: (cause) => new ClipboardWriteFailed({ cause }),
        }).pipe(Effect.tapError((error) => Effect.logError(error.cause))),
    }),
  );
}
