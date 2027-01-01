import fs from "node:fs";
// FS module methods provide karta hain
// Asynchronous approch main thread ko block nhi krta hain kuki agagr 1GB ka content ko write krna hain to jab tak pura write nhi krta tab tak baki dusra code chalega

// 1. Write
fs.writeFile("file.txt", "Hello World!", (err) => {
  // ye callback hain or ye btayega agar file write krne me error ayega to error dega or agar write krna complete ho gya to bta dega successfully write ho gya hain
  if (err) {
    console.error(err);
  } else {
    console.log("File written successfully!");
  }
});

// 2. Read
fs.readFile("file.txt", "utf-8", (err, data) => {
  if (err) {
    console.error(err);
  } else {
    console.log(data);
  }
});

fs.readFile("file.txt", "utf-8", (err, data) => {
  if (err) {
    console.error(err);
  } else {
    fs.writeFile("a.txt", data + "\nWelcome to Node.js!", (err) => {
      if (err) {
        console.error(err);
      } else {
        fs.appendFile("a.txt", "\nWelcome to Node.js!", (err) => {
          if (err) {
            console.error(err);
          } else {
            fs.unlink("file.txt", (err) => {
              if (err) {
                console.error(err);
              } else {
                console.log("File deleted successfully!");
              }
            });
          }
        });
      }
    });
  }
});
