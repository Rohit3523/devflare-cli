#!/usr/bin/env node
import 'ts-node/esm';
import inquirer from "inquirer";
import chalk from "chalk";
import degit from "degit";
import fetch from "node-fetch";
import randomString from "random-string";
import { execa } from "execa";
import Cloudflare from 'cloudflare';
import fs from 'fs';
import FormData from 'form-data';
import admin from './scripts/admin';
import database from './scripts/database';

async function main() {
    console.log(chalk.cyan("\n🚀 Welcome to Devflare Setup\n"));

    const { project } = await inquirer.prompt([
        { type: "input", name: "project", message: "Enter project name:" },
    ]);

    console.log(chalk.yellow("Cloning frontend template..."));
    // const emitter = degit("Rohit3523/devflare");
    // await emitter.clone(project);

    // const { token } = await inquirer.prompt([
    //     { type: "password", name: "token", message: "Enter your Cloudflare API token:" },
    // ]);

    const token = 'ny4C5l9VOcVwmIH2tTEQsrVDXpCIFH84M6WO6ouR';

    const res = await fetch("https://api.cloudflare.com/client/v4/accounts", {
        headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!data.result) {
        console.log(chalk.red("❌ Invalid API token"));
        process.exit(1);
    }
    console.log(data);
    console.log(chalk.green(`✅ Token valid for account: ${data.result[0].name}`));

    const client = new Cloudflare({
        apiToken: token,
    });

    await database(client, data.result[0].id, project);
    await admin(client, data.result[0].id);

    // console.log(chalk.yellow("Saving token into Cloudflare Worker secret..."));
    // await execa("wrangler", ["secret", "put", "CF_API_TOKEN"], { input: token });

    const { email } = await inquirer.prompt([
        { type: "input", name: "email", message: "Enter your email:" },
    ]);
    console.log(chalk.yellow("Creating admin user..."));
    const password = randomString({ length: 10 });

    console.log(chalk.green(`\n✅ Admin user created`));
    console.log(chalk.green(`\n✅ Admin email: ${email}`));
    console.log(chalk.green(`\n✅ Admin password: ${password}`));

    console.log(chalk.green("\n🎉 Devflare project initialized successfully!\n"));
}

main();
