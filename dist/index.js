#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("ts-node/esm");
const inquirer_1 = __importDefault(require("inquirer"));
const chalk_1 = __importDefault(require("chalk"));
const node_fetch_1 = __importDefault(require("node-fetch"));
const random_string_1 = __importDefault(require("random-string"));
const cloudflare_1 = __importDefault(require("cloudflare"));
const admin_1 = __importDefault(require("./scripts/admin"));
const database_1 = __importDefault(require("./scripts/database"));
async function main() {
    console.log(chalk_1.default.cyan("\n🚀 Welcome to Devflare Setup\n"));
    const { project } = await inquirer_1.default.prompt([
        { type: "input", name: "project", message: "Enter project name:" },
    ]);
    console.log(chalk_1.default.yellow("Cloning frontend template..."));
    // const emitter = degit("Rohit3523/devflare");
    // await emitter.clone(project);
    // const { token } = await inquirer.prompt([
    //     { type: "password", name: "token", message: "Enter your Cloudflare API token:" },
    // ]);
    const token = 'ny4C5l9VOcVwmIH2tTEQsrVDXpCIFH84M6WO6ouR';
    const res = await (0, node_fetch_1.default)("https://api.cloudflare.com/client/v4/accounts", {
        headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!data.result) {
        console.log(chalk_1.default.red("❌ Invalid API token"));
        process.exit(1);
    }
    console.log(data);
    console.log(chalk_1.default.green(`✅ Token valid for account: ${data.result[0].name}`));
    const client = new cloudflare_1.default({
        apiToken: token,
    });
    await (0, database_1.default)(client, data.result[0].id);
    await (0, admin_1.default)(client, data.result[0].id);
    // console.log(chalk.yellow("Saving token into Cloudflare Worker secret..."));
    // await execa("wrangler", ["secret", "put", "CF_API_TOKEN"], { input: token });
    const { email } = await inquirer_1.default.prompt([
        { type: "input", name: "email", message: "Enter your email:" },
    ]);
    console.log(chalk_1.default.yellow("Creating admin user..."));
    const password = (0, random_string_1.default)({ length: 10 });
    console.log(chalk_1.default.green(`\n✅ Admin user created`));
    console.log(chalk_1.default.green(`\n✅ Admin email: ${email}`));
    console.log(chalk_1.default.green(`\n✅ Admin password: ${password}`));
    console.log(chalk_1.default.green("\n🎉 Devflare project initialized successfully!\n"));
}
main();
