import http from "http";
import { createExressApllication } from "./app/index.js";
import { env } from "./env.js";

const main = () => {
  try {
    const server = http.createServer(createExressApllication());
    const PORT = env.PORT || 8000;

    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Error in main function:", error);
    process.exit(1);
  }
};

main();
