import { createLogger, format, transports } from "winston";

const lineFormat = format.printf(({ level, message, timestamp }) => `${timestamp} ${level}: ${message}`);

/** One logger per worker process: console + a log file for the whole run */
export const log = createLogger({
    level: process.env.LOG_LEVEL ?? "info",
    format: format.combine(format.timestamp({ format: "HH:mm:ss.SSS" }), lineFormat),
    transports: [
        new transports.Console({
            format: format.combine(format.colorize(), format.timestamp({ format: "HH:mm:ss.SSS" }), lineFormat),
        }),
        new transports.File({ filename: "test-results/logs/run.log" }),
    ],
});
