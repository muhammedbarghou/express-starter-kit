#!/usr/bin/env node

import { program } from "commander";

program.version("1.0.0");

program.parse(process.argv);

console.log("Hello from express-starter!");

