import { Button, Checkbox } from "effect/ui/kit";
import type { Filter, Todo } from "../Todo.ts";
import { CreateTodo } from "./commands.ts";
import { AppDef, AppMessage } from "./model.ts";
import { button, input, todoRow, ui } from "./styles.ts";

const FILTERS: ReadonlyArray<{ readonly value: Filter; readonly label: string }> =
  [
    { value: "all", label: "All" },
    { value: "active", label: "Active" },
    { value: "completed", label: "Completed" },
  ];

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

export const shortHash = (hash: string): string => hash.slice(0, 8);

const header = AppDef.fragment((h) =>
  h.header.class(ui.header()).children(
    h.h1.class(ui.title()).children("Todos"),
    h.p
      .class(ui.subtitle())
      .children("Synced across tabs via localStorage · SHA-256 via Web Crypto"),
  ),
);

const noticeBanner = AppDef.fragment((h, notice: string | null) =>
  notice === null
    ? null
    : h.p.attr("role", "status").class(ui.notice()).children(notice),
);

const draftForm = AppDef.fragment((h, draft: string) => {
  const isCreating = h.isRunning(CreateTodo);
  return h.form
    .class(ui.form())
    .on("submit", AppMessage.SubmittedDraft())
    .children(
      h.input
        .attrs({
          type: "text",
          placeholder: "What needs doing?",
          "aria-label": "New todo",
        })
        .class(input())
        .value(draft)
        .on("input", ({ value }) => AppMessage.UpdatedDraft({ value })),
      Button(h, {
        props: {
          type: "submit",
          disabled: isCreating,
          focusableWhenDisabled: true,
        },
      })
        .class(button())
        .children(isCreating ? "Hashing…" : "Add"),
    );
});

const filterBar = AppDef.fragment(
  (h, activeFilter: Filter, remainingCount: number) =>
    h.div.class(ui.spreadRow()).children(
      h.div.class(ui.row()).children(
        ...FILTERS.map(({ value, label }) =>
          Button(h, {
            onPress: AppMessage.SelectedFilter({ filter: value }),
          })
            .attr("aria-pressed", activeFilter === value ? "true" : "false")
            .class(
              button({
                variant: activeFilter === value ? "solid" : "outline",
                size: "sm",
              }),
            )
            .children(label),
        ),
      ),
      h.span
        .class(ui.subtitle())
        .children(
          `${remainingCount} ${remainingCount === 1 ? "item" : "items"} left`,
        ),
    ),
);

const todoItem = AppDef.fragment((h, todo: Todo) => {
  const row = todoRow({ completed: todo.completed });
  return h.li
    .key(todo.id)
    .class(row.item())
    .children(
      Checkbox(h, {
        key: todo.id,
        props: { checked: todo.completed },
        onEmit: {
          Toggled: ({ checked }) =>
            AppMessage.ToggledTodo({ id: todo.id, completed: checked }),
        },
        view: (checkbox) =>
          h.label
            .class(row.label())
            .children(
              checkbox
                .root(h.button.class(row.checkbox()))
                .children(
                  checkbox
                    .indicator(h.span.class(row.tick()))
                    .children(checkbox.checked ? "x" : ""),
                ),
              h.span.class(row.text()).children(todo.title),
            ),
      }),
      h.div.class(ui.row()).children(
        Button(h, {
          onPress: AppMessage.ClickedCopyHash({ hash: todo.hash }),
        })
          .attrs({
            title: `Copy sha256: ${todo.hash}`,
            "aria-label": `Copy SHA-256 hash for ${todo.title}`,
          })
          .class(button({ variant: "link", size: "inline" }))
          .children(shortHash(todo.hash)),
        Button(h, {
          onPress: AppMessage.ClickedDelete({ id: todo.id }),
        })
          .attr("aria-label", `Delete ${todo.title}`)
          .class(button({ size: "xs" }))
          .children("Delete"),
      ),
    );
});

const todoList = AppDef.fragment(
  (h, visibleTodos: ReadonlyArray<Todo>, totalCount: number) => {
    if (visibleTodos.length === 0) {
      const message =
        totalCount === 0 ? "No todos yet." : "No todos match this filter.";
      return h.p.class(ui.empty()).children(message);
    }

    return h.ul
      .class(ui.list())
      .children(...visibleTodos.map((todo) => todoItem(h, todo)));
  },
);

const completedFooter = AppDef.fragment((h, completedCount: number) => {
  if (completedCount === 0) return null;

  return h.div.class(ui.spreadRow()).children(
    h.span.class(ui.subtitle()).children(`${completedCount} completed`),
    Button(h, { onPress: AppMessage.ClickedClearCompleted() })
      .class(button({ size: "xs" }))
      .children("Clear completed"),
  );
});

export const appView = AppDef.view((h, model) => {
  const visibleTodos = model.todos.filter((todo) =>
    matchesFilter(todo, model.filter),
  );
  const remainingCount = model.todos.filter((todo) => !todo.completed).length;
  const completedCount = model.todos.length - remainingCount;

  return h.div.class(ui.page()).children(
    h.div.class(ui.container()).children(
      header(h),
      noticeBanner(h, model.notice),
      h.section.class(ui.box()).children(
        draftForm(h, model.draft),
        filterBar(h, model.filter, remainingCount),
        todoList(h, visibleTodos, model.todos.length),
        completedFooter(h, completedCount),
      ),
    ),
  );
});
