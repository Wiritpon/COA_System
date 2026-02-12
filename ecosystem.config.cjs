module.exports = {
    apps: [
        {
            name: "fullstack-api",
            script: "src/index.ts",
            interpreter: "bun",
            env: {
                NODE_ENV: "development",
            }
        },
        {
            name: "fullstack-cron",
            script: "src/cron.ts",
            interpreter: "bun",
            env: {
                NODE_ENV: "development",
            }
        }
    ]
};
