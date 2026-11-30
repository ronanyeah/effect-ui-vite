import { Context, Data, Effect, Layer } from "effect";

export class ClipboardError extends Data.TaggedError("ClipboardError")<{
  readonly reason: string;
  readonly cause?: unknown;
}> {}

export class Clipboard extends Context.Service<
  Clipboard,
  {
    writeText(text: string): Effect.Effect<void, ClipboardError>;
  }
>()("app/Clipboard") {
  static readonly layerBrowser = Layer.succeed(
    Clipboard,
    Clipboard.of({
      writeText: (text) =>
        Effect.tryPromise({
          try: () => navigator.clipboard.writeText(text),
          catch: (cause) =>
            new ClipboardError({
              reason: "Couldn't copy to clipboard",
              cause,
            }),
        }).pipe(Effect.tapError((error) => Effect.logError(error.cause))),
    }),
  );
}
