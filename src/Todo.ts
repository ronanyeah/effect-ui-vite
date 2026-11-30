import { Schema } from "effect";

export const Todo = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  completed: Schema.Boolean,
  hash: Schema.String,
});

export type Todo = typeof Todo.Type;

export const Filter = Schema.Literals(["all", "active", "completed"]);

export type Filter = typeof Filter.Type;
