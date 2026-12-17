import { test as baseTest, expect } from "@playwright/test";
import ProjectsPage from "./ProjectsPage.js";

export const test = baseTest.extend( {
    projectsPage: async ( { page }, use ) => {
        const model = new ProjectsPage( page );
        await use( model );
    },
} );

export { expect };
