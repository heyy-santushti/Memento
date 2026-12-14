/* jsdom lacks these; React Router needs them (tests only). */
const { TextEncoder, TextDecoder } = require("util");
Object.assign(global, { TextEncoder, TextDecoder });
