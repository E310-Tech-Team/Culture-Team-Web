/**
 * A small SMTP server for the tests. It keeps the latest message for each address as a file in
 * `folder`, which is where the tests read the codes. Three kinds of address behave badly on purpose:
 *   nobody…   refused, as a real server does when there is no such mailbox
 *   full…     refused for now, as when a mailbox is full
 *   outage…   the connection drops, as it does when the mail server is down
 */
import { writeFileSync } from "node:fs";
import { createServer } from "node:net";
import path from "node:path";

export function startTestMailServer(port, host, folder) {
  const server = createServer((socket) => {
    const say = (line) => socket.write(`${line}\r\n`);
    let pending = "";
    let message = null;
    let recipient = "";

    const handle = (line) => {
      if (message !== null) {
        if (line !== ".") {
          message.push(line);
          return;
        }
        writeFileSync(path.join(folder, recipient), message.join("\n"));
        message = null;
        say("250 Kept");
        return;
      }
      const command = line.toUpperCase();
      if (command.startsWith("EHLO")) say("250-test\r\n250 AUTH PLAIN");
      else if (command.startsWith("AUTH")) say("235 Accepted");
      else if (command.startsWith("RCPT TO")) {
        recipient = /<([^>]+)>/.exec(line)?.[1] ?? "";
        if (recipient.startsWith("outage")) socket.destroy();
        else if (recipient.startsWith("full")) say("452 4.2.2 Mailbox full");
        else say(recipient.startsWith("nobody") ? "550 5.1.1 No such mailbox" : "250 Ok");
      } else if (command === "DATA") {
        message = [];
        say("354 Go ahead");
      } else if (command === "QUIT") socket.end("221 Bye\r\n");
      else say("250 Ok");
    };

    socket.on("error", () => {});
    socket.on("data", (chunk) => {
      pending += chunk;
      const lines = pending.split("\r\n");
      pending = lines.pop() ?? "";
      lines.forEach(handle);
    });
    say("220 test");
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => resolve(server));
  });
}
