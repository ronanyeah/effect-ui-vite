import { Context, Data, Effect, Layer } from "effect";

export class HashFailed extends Data.TaggedError("HashFailed")<{
  readonly cause: unknown;
}> {}

const toHex = (buffer: ArrayBuffer): string =>
  Array.from(new Uint8Array(buffer), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

export class Hasher extends Context.Service<
  Hasher,
  {
    sha256(input: string): Effect.Effect<string, HashFailed>;
  }
>()("app/Hasher") {
  static readonly layerBrowser = Layer.succeed(
    Hasher,
    Hasher.of({
      sha256: (input) =>
        Effect.tryPromise({
          try: async () => {
            const bytes = new TextEncoder().encode(input);
            const digest = await crypto.subtle.digest("SHA-256", bytes);
            return toHex(digest);
          },
          catch: (cause) => new HashFailed({ cause }),
        }).pipe(Effect.tapError((error) => Effect.logError(error.cause))),
    }),
  );
}
