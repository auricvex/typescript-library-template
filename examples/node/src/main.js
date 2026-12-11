import { greet } from 'typescript-library-template';
import { greetFromEnv } from 'typescript-library-template/node';

console.log(greet('Ada').message);
console.log(greet('Ada', 'formal').message);
process.env.GREET_NAME ??= 'Grace';
console.log(greetFromEnv().message);
