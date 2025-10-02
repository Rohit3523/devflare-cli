"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cloudflare_1 = __importDefault(require("cloudflare"));
async function database(client, accountId) {
    try {
        let db;
        try {
            db = await client.d1.database.get("admin_users1", {
                account_id: accountId,
            });
        }
        catch (error) {
            if (!(error instanceof cloudflare_1.default.NotFoundError)) {
                throw error;
            }
            db = await client.d1.database.create({
                account_id: accountId,
                name: "admin_users1",
            });
        }
        // create table
        await client.d1.database.raw(db.uuid, {
            account_id: accountId,
            sql: "CREATE TABLE \"main\".\"users\"( \"id\" TEXT PRIMARY KEY, \"name\" TEXT)",
        });
    }
    catch (error) {
        console.log(error);
    }
}
exports.default = database;
