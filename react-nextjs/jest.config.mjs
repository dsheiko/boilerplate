import nextJest from "next/jest.js";

export default nextJest( { dir: "./" } )( {
  testEnvironment: "node",
  testPathIgnorePatterns: [ "<rootDir>/e2e/" ],
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" }
} );
