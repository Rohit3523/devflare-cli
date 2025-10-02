import Cloudflare from "cloudflare";

async function database(client: Cloudflare, accountId: string, project: string) {
    try {
        const dbName = project.toLowerCase().replace(/\s/g, "_");
        let db: Cloudflare.D1Resource.D1;

        try {
            db = await client.d1.database.get(dbName, {
                account_id: accountId,
            });
        } catch (error) {
            if (!(error instanceof Cloudflare.NotFoundError)) {
                throw error;
            }

            db = await client.d1.database.create({
                account_id: accountId,
                name: dbName,
            });
        }

        if (!db.uuid) {
            throw new Error("Database UUID not found");
        }

        await client.d1.database.raw(db.uuid, {
            account_id: accountId,
            sql: `CREATE TABLE main.admin(id TEXT PRIMARY KEY, name TEXT, email TEXT, password TEXT, created_at TEXT, updated_at TEXT)`,
        });
    } catch (error) {
        console.log(error);
    }
}

export default database;