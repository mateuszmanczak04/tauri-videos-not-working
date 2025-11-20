import express from "express";
import cors from "cors";
import { join } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const app = express();

app.use(cors());
app.use(express.static(join(__dirname, "public")));

app.get("/", (req, res) => {
    res.sendFile(join(__dirname, "public", "index.html"));
});

app.use((req, res) => {
    res.status(404).send("Not Found");
});

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
