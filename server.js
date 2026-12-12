
const http = require("http");
const fs = require("fs");
const path = require("path");
const url = require("url");

const server = http.createServer(async (req, res) => {

    if (req.url === "/api/notes" && req.method === "GET") {

        const filePath = path.join(__dirname, "data", "notes.json");

        try {
            const notesData = await fs.promises.readFile(filePath, "utf8");

            res.writeHead(200, { "content-type": "application/json" });
            res.end(notesData);

        } catch (err) {
            console.log("Error:", err);

            res.writeHead(500, { "content-type": "application/json" });
            res.end(JSON.stringify({ message: "Failed to fetch notes" }));
        }

        return;
    }

    let body = [];

    if (req.url === "/api/notes" && req.method === "POST") {

        const filePath = path.join(__dirname, "data", "notes.json");

        req.on("data", (chunk) => {
            body.push(chunk);
        });

        req.on("end", async () => {

            const rawData = Buffer.concat(body).toString();

            let noteData;

            try {
                noteData = JSON.parse(rawData);
            } catch (err) {
                res.writeHead(400, { "content-type": "application/json" });
                res.end(JSON.stringify({ message: "Invalid JSON format" }));
                return;
            }

            if (
                !noteData ||
                typeof noteData.title !== "string" ||
                typeof noteData.content !== "string" ||
                !noteData.title.trim() ||
                !noteData.content.trim()
            ) {
                res.writeHead(400, { "content-type": "application/json" });
                res.end(JSON.stringify({
                    message: "Title and content are required"
                }));
                return;
            }

            try {

                const existingData = await fs.promises.readFile(filePath, "utf8");

                const notes = JSON.parse(existingData);

                const newNote = {
                    id: Date.now(),
                    title: noteData.title.trim(),
                    content: noteData.content.trim(),
                    createdAt: new Date(),
                };

                notes.push(newNote);

                await fs.promises.writeFile(
                    filePath,
                    JSON.stringify(notes, null, 2)
                );

                res.writeHead(201, { "content-type": "application/json" });
                res.end(JSON.stringify(newNote));

            } catch (err) {
                console.log("Error:", err);

                res.writeHead(500, { "content-type": "application/json" });
                res.end(JSON.stringify({ message: "Failed to create note" }));
            }

        });

        return;
    }

    

    if (req.url.startsWith("/api/notes") && req.method === "DELETE") {

        const filePath = path.join(__dirname, "data", "notes.json");

        const parsedUrl = url.parse(req.url, true);

        const id = parsedUrl.query.id;

        if (!id || !/^\d+$/.test(id)) {
            res.writeHead(400, { "content-type": "application/json" });
            res.end(JSON.stringify({ message: "Valid note ID is required" }));
            return;
        }

        try {

            const existingData = await fs.promises.readFile(filePath, "utf8");

            const notes = JSON.parse(existingData);

            const updatedNotes = notes.filter(
                (note) => note.id !== Number(id)
            );

            if (updatedNotes.length === notes.length) {
                res.writeHead(404, { "content-type": "application/json" });
                res.end(JSON.stringify({ message: "Note not found" }));
                return;
            }

            await fs.promises.writeFile(
                filePath,
                JSON.stringify(updatedNotes, null, 2)
            );

            res.writeHead(200, { "content-type": "application/json" });

            res.end(JSON.stringify({
                message: "Note deleted successfully"
            }));

        } catch (err) {
            console.log("Error:", err);

            res.writeHead(500, { "content-type": "application/json" });
            res.end(JSON.stringify({ message: "Failed to delete note" }));
        }

        return;
    }

    let fullPath = "";

    const pathname = url.parse(req.url).pathname;

    if (pathname === "/" || pathname === "/index.html") {
        fullPath = path.join(__dirname, "public", "index.html");
    } else if (pathname === "/style.css") {
        fullPath = path.join(__dirname, "public", "style.css");
    } else if (pathname === "/script.js") {
        fullPath = path.join(__dirname, "public", "script.js");
    }

    if (fullPath === "") {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("404 Not Found");
        return;
    }

    let contentType = "text/plain";

    const ext = path.extname(fullPath);

    if (ext === ".html") {
        contentType = "text/html";
    } else if (ext === ".css") {
        contentType = "text/css";
    } else if (ext === ".js") {
        contentType = "application/javascript";
    }

    fs.readFile(fullPath, (err, data) => {

        if (err) {
            console.log("Error:", err);

            res.writeHead(404, { "Content-Type": "text/plain" });
            res.end("404 Not Found");
            return;
        }

        res.writeHead(200, { "content-type": contentType });
        res.end(data);

    });

});


const filePath = path.join(__dirname, "data", "notes.json");

if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, "[]");
}

server.listen(3000, () => {
    console.log("server is running on port 3000");
});
