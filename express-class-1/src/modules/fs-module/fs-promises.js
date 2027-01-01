import fs from "node:fs/promises";
// FS module methods provide karta hain
// Promise based approch main thread ko block nhi krta hain kuki agagr 1GB ka content ko write krna hain to jab tak pura write nhi krta tab tak baki dusra code chalega

// 1. Read file
const data=await fs.readFile("file.txt","utf-8");
console.log(data);

// 2. Write file
await fs.writeFile("file.txt","Hello World!");