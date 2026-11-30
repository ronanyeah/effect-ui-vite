import { BrowserHost } from "@effect/ui/html";
import { Effect, Layer } from "effect";
import { App } from "./App";

const root = document.getElementById("root");

if (root === null) {
  console.error("Missing #root element");
} else {
  Layer.launch(BrowserHost.mount(App, {}, root)).pipe(Effect.runFork);
}
