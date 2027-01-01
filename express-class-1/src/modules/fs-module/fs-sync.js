import fs from "node:fs";

// FS module methods provide karta hain
// Synchronous approch main thread ko block kr deta hain kuki agagr 1GB ka content ko write krna hain to jab tak pura write nhi krta tab tak baki dusra code nhi chalega

// 1. Write

// Hello world ko file.txt me write krega agar file exist krta hain to or agar file exist nhi krta hain to file create krte write krega
// agar pahale se hi file me data hain or agar humm writeFileSync use krke kuch data write krna chahta hain to wo data ko overrride kr dega
fs.writeFileSync("file.txt", "Hello World!");

// 2. Read

const data = fs.readFileSync("file.txt", "utf-8"); // file.txt ko read krke uska content return krega
console.log(data);

// 3. Append

// file.txt me "Welcome to Node.js!" ko append kr dega
fs.appendFileSync("file.txt", "\nWelcome to Node.js!");

// 4. File create krna

fs.mkdirSync("myFolder"); // myFolder naam ka folder create kr dega

// 1. myFolder created nhi hain or recusrsive nhi hain in that case myFolder khojega jo ki hain nhi to error dega
// 2. myFolder created hain or recusive nhi hain in that case myFolder khojega jo ki hain or inner folder create kr dega
// 3. myFolder created nhi hain or recursive true hain in that case myFolder khojega jo ki hain nhi to myFolder create kr dega or inner folder bhi create kr dega myFolder ke andar
fs.mkdirSync("myFolder/innerfolder", { recursive: true });

// 5. File delete krna

fs.unlinkSync("file.txt"); // file.txt ko delete kr dega

// 6 Rename

fs.renameSync("myFolder/innerfolder", "myFolder/newInnerFolder"); // myFolder ke andar innerfolder ko newInnerFolder me rename kr dega

// 7. Copy

fs.cpSync("myFolder/newInnerFolder", "myFolder/copiedInnerFolder", {
  recursive: true,
}); // myFolder ke andar newInnerFolder ko copiedInnerFolder me copy kr dega

// 8. Folder delete krna

fs.rmdirSync("myFolder/newInnerFolder", { recursive: true }); // myFolder ko delete kr dega chahe uske andar kuch bhi ho
