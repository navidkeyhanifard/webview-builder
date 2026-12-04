const express = require("express");
const axios = require("axios");
const { randomUUID } = require("crypto");
require("dotenv").config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPO = process.env.GITHUB_REPO || "navidkeyhanifard/webview-builder";
const GITHUB_WORKFLOW = process.env.GITHUB_WORKFLOW || "build-apk.yml";

app.disable("x-powered-by");
app.use(express.json({ limit: "64kb" }));
app.use(express.static("public"));

function validPackageName(value) {
    return /^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/.test(value);
}
function validHttpsUrl(value) {
    try { return new URL(value).protocol === "https:"; }
    catch { return false; }
}
function validate(input) {
    const errors = [];
    if (!input.appName || input.appName.length > 60) errors.push("appName");
    if (!validPackageName(input.packageName)) errors.push("packageName");
    if (!validHttpsUrl(input.websiteUrl)) errors.push("websiteUrl");
    if (!/^[0-9]+\.[0-9]+(?:\.[0-9]+)?$/.test(input.version)) errors.push("version");
    if (!Number.isInteger(input.versionCode) || input.versionCode < 1) errors.push("versionCode");
    if (input.iconUrl && !validHttpsUrl(input.iconUrl)) errors.push("iconUrl");
    if (!["inside", "external"].includes(input.openLinks)) errors.push("openLinks");
    return errors;
}

app.get("/health", (_req, res) => {
    res.json({ ok: true, service: "webview-builder-api", githubConfigured: Boolean(GITHUB_TOKEN) });
});

app.post("/build", async (req, res) => {
    const input = {
        appName: String(req.body.appName || "").trim(),
        version: String(req.body.version || "1.0.0").trim(),
        versionCode: Number(req.body.versionCode || 1),
        packageName: String(req.body.packageName || "").trim(),
        websiteUrl: String(req.body.websiteUrl || "").trim(),
        iconUrl: String(req.body.iconUrl || "").trim(),
        openLinks: req.body.openLinks || "inside"
    };

    const fields = validate(input);
    if (fields.length) return res.status(400).json({ error: "validation_failed", fields });
    if (!GITHUB_TOKEN) return res.status(503).json({ error: "build_provider_not_configured" });

    const buildId = randomUUID();
    try {
        await axios.post(
            `https://api.github.com/repos/${GITHUB_REPO}/actions/workflows/${GITHUB_WORKFLOW}/dispatches`,
            {
                ref: "main",
                inputs: {
                    app_name: input.appName,
                    version_name: input.version,
                    version_code: String(input.versionCode),
                    package_name: input.packageName,
                    website_url: input.websiteUrl,
                    icon_url: input.iconUrl,
                    open_links: input.openLinks === "external" ? "true" : "false"
                }
            },
            {
                headers: {
                    Authorization: `Bearer ${GITHUB_TOKEN}`,
                    Accept: "application/vnd.github+json",
                    "X-GitHub-Api-Version": "2022-11-28"
                },
                timeout: 15000
            }
        );
        res.status(202).json({
            buildId,
            status: "queued",
            workflow: `https://github.com/${GITHUB_REPO}/actions`
        });
    } catch (error) {
        console.error("build dispatch failed:", error.response?.data?.message || error.message);
        res.status(502).json({ error: "build_dispatch_failed" });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`webview-builder-api listening on ${PORT}`);
});
