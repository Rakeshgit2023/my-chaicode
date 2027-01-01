import { z } from "zod";

export const todoValidationSchema = z.object({
  id: z.string().describe("Id of the todo"),
  title: z.string().describe("title of the todo"),
  description: z.string().optional().describe("description for the todo"),
  isCompleted: z
    .boolean()
    .default(false)
    .describe("if the todo is completed or not"),
});

export type Todo = z.infer<typeof todoValidationSchema>; // ye basically humko interface bna ke de dega with repect to todoValicationSchema

// export interface Itodo { // interfce me kuch type change hua to validationSchema me bhi krna prega bar bar
//   // Interface run time validation support nhi krta
//   id: string;
//   title: String;
//   description?: string;
//   isCompleted: boolean;
// }
