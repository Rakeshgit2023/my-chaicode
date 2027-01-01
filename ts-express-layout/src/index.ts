// ye code sirf server create kr rha hain and wo server PORT:8080 pe available hoga
//Koi request jab krega client to wo request sirft 8080 port ke access hoga kaise wo request handle hoga wo esko nhi pta kuki ye server handler ka access express application ko diya hain (createServerApplication)

import http from "http";
import { env } from "./env.js";
import { createServerApplication } from "./app/index.js";
async function main() {
  try {
    const server = http.createServer(createServerApplication()); // http server create hua and us http ka handler express ko deligate kr diya through createServerApplication()
    const PORT: number = env.PORT ? +env.PORT : 8080;
    server.listen(PORT, () => {
      console.log(`server on running on port ${PORT}`);
    });
  } catch (error) {
    throw error;
  }
}
main();
