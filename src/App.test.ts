import { describe, it } from "node:test";
import { Effect, Layer, Stream } from "effect";
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing";
import { Checkbox, CheckboxEvents } from "effect/ui/kit";
import { Locator } from "effect/ui/testing";
import {
  AppMessage,
  AppNoDeps,
  CopyHash,
  CreateTodo,
  LoadTodos,
  SaveTodos,
} from "./App.ts";
import type { Todo } from "./Todo.ts";
import { TodoStorage } from "./services/TodoStorage.ts";

const milkTodo: Todo = {
  id: "todo-1",
  title: "Buy oat milk",
  completed: false,
  hash: "a7af68d5763eb358aeb83cf559b84766c109fa42d87645a5a402b0ba51792f72",
};

const pieTodo: Todo = {
  id: "todo-2",
  title: "Buy cherry pie",
  completed: true,
  hash: "757839ec67cb617ae61796a953172dd2cd9dc84731e4dd96b1a850cbf741da64",
};

const silentStorage = Layer.succeed(
  TodoStorage,
  TodoStorage.of({
    load: Effect.succeed([]),
    save: () => Effect.void,
    changes: Stream.empty,
  }),
);

const runScene = (body: (scene: HtmlScene.Steps<typeof AppNoDeps>) => void) =>
  Effect.gen(function* () {
    const scene = yield* HtmlScene.make(AppNoDeps, {});
    body(scene);
  }).pipe(Effect.provide(silentStorage), Effect.scoped, Effect.runSync);

await describe("App", async () => {
  await it("loads todos on mount and creates a new todo", () => {
    runScene((s) => {
      s.expectExact(LoadTodos.make())
        .resolve(LoadTodos, AppMessage.SucceededLoadTodos({ todos: [] }))
        .expect(Locator.text("No todos yet."))
        .toExist()
        .type(HtmlLocator.role("textbox", { name: "New todo" }), "Buy oat milk")
        .click(HtmlLocator.role("button", { name: "Add" }))
        .expectExact(CreateTodo.make({ title: "Buy oat milk" }))
        .resolve(CreateTodo, AppMessage.SucceededCreateTodo({ todo: milkTodo }))
        .expectExact(SaveTodos.make({ todos: [milkTodo] }))
        .resolve(SaveTodos, AppMessage.SucceededSaveTodos())
        .expect(Locator.text("Buy oat milk"))
        .toExist()
        .expect(Locator.text("a7af68d5"))
        .toExist()
        .expect(HtmlLocator.role("textbox", { name: "New todo" }))
        .toHaveValue("");
    });
  });

  await it("rejects an empty draft without issuing CreateTodo", () => {
    runScene((s) => {
      s.expectExact(LoadTodos.make())
        .resolve(LoadTodos, AppMessage.SucceededLoadTodos({ todos: [] }))
        .type(HtmlLocator.role("textbox", { name: "New todo" }), "   ")
        .click(HtmlLocator.role("button", { name: "Add" }))
        .expect(HtmlLocator.role("status"))
        .toHaveText("Enter a todo");
    });
  });

  await it("toggles, filters, and clears completed todos", () => {
    runScene((s) => {
      const completedMilk: Todo = { ...milkTodo, completed: true };

      s.expectExact(LoadTodos.make())
        .resolve(
          LoadTodos,
          AppMessage.SucceededLoadTodos({ todos: [milkTodo, pieTodo] }),
        )
        .expect(Locator.text("1 item left"))
        .toExist()
        .click(HtmlLocator.role("button", { name: "Active" }))
        .expect(Locator.text("Buy oat milk"))
        .toExist()
        .expect(Locator.text("Buy cherry pie"))
        .toBeAbsent()
        .childEmit(
          Checkbox,
          milkTodo.id,
          CheckboxEvents.Toggled({ checked: true }),
        )
        .expectExact(SaveTodos.make({ todos: [completedMilk, pieTodo] }))
        .resolve(SaveTodos, AppMessage.SucceededSaveTodos())
        .expect(Locator.text("No todos match this filter."))
        .toExist()
        .click(HtmlLocator.role("button", { name: "Clear completed" }))
        .expectExact(SaveTodos.make({ todos: [] }))
        .resolve(SaveTodos, AppMessage.SucceededSaveTodos())
        .expect(Locator.text("No todos yet."))
        .toExist();
    });
  });

  await it("copies a todo hash and reports clipboard errors", () => {
    runScene((s) => {
      s.expectExact(LoadTodos.make())
        .resolve(
          LoadTodos,
          AppMessage.SucceededLoadTodos({ todos: [milkTodo] }),
        )
        .click(
          HtmlLocator.role("button", {
            name: "Copy SHA-256 hash for Buy oat milk",
          }),
        )
        .expectExact(CopyHash.make({ hash: milkTodo.hash }))
        .resolve(CopyHash, AppMessage.SucceededCopyHash({ hash: milkTodo.hash }))
        .expect(HtmlLocator.role("status"))
        .toHaveText("Copied sha256: a7af68d5")
        .click(
          HtmlLocator.role("button", {
            name: "Copy SHA-256 hash for Buy oat milk",
          }),
        )
        .expectExact(CopyHash.make({ hash: milkTodo.hash }))
        .resolve(
          CopyHash,
          AppMessage.FailedCopyHash({ reason: "Couldn't copy to clipboard" }),
        )
        .expect(HtmlLocator.role("status"))
        .toHaveText("Couldn't copy to clipboard");
    });
  });
});
