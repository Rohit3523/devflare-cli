import chalk from "chalk";
import Cloudflare from "cloudflare";

const WORKER_NAME = "admin";
const SCRIPT_FILENAME = `${WORKER_NAME}.js`;

const scriptContent = `
    export default {
        async fetch(request, env, ctx) {
            return new Response(env.MESSAGE, { status: 200 });
        },
    }
`.trim();

async function admin(client: Cloudflare, accountId: string) {
    let worker;
    try {
        worker = await client.workers.beta.workers.get(WORKER_NAME, {
            account_id: accountId,
        });
    } catch (error) {
        if (!(error instanceof Cloudflare.NotFoundError)) {
            throw error;
        }

        worker = await client.workers.beta.workers.create({
            account_id: accountId,
            name: WORKER_NAME,
            subdomain: {
                enabled: true,
            },
            observability: {
                enabled: true,
            },
        });
    }

    const version = await client.workers.beta.workers.versions.create(
        worker.id,
        {
            account_id: accountId,
            main_module: SCRIPT_FILENAME,
            compatibility_date: new Date().toISOString().split("T")[0],
            bindings: [
                {
                    type: "plain_text",
                    name: "MESSAGE",
                    text: "Hello World!",
                },
            ],
            modules: [
                {
                    name: SCRIPT_FILENAME,
                    content_type: "application/javascript+module",
                    content_base64: Buffer.from(scriptContent).toString("base64"),
                },
            ],
        },
    );

    await client.workers.scripts.deployments.create(WORKER_NAME, {
        account_id: accountId,
        strategy: "percentage",
        versions: [
            {
                percentage: 100,
                version_id: version.id,
            },
        ],
    });
}

export default admin;