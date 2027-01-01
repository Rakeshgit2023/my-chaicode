import {
  todoValidationSchema,
  type Todo,
} from "../../validation/todo.schema.js";
import type { Request, Response } from "express";
class TodoController {
  private _db: Todo[];
  constructor() {
    this._db = [];
  }
  public handleGetAllTodos(req: Request, res: Response) {
    const todos = this._db;
    return res.json({ todos });
  }
  public async handleInsertTodo(req: Request, res: Response) {
    try {
      const unvalidated = req.body;
      const validationResult =
        await todoValidationSchema.parseAsync(unvalidated); // unvalidated req ko parse krke validate kro todovalidationschema se agar validate ho gya to validationResult se valid data jayega nhi to error ayega
      this._db.push(validationResult);
      return res.status(201).json({ todo: validationResult });
    } catch (error) {
      return res.status(500).json({ error });
    }
  }
}
export default TodoController;
