import { test as baseTest, expect } from "@playwright/test";
import ProjectsPage from "./ProjectsPage.js";

export const test = baseTest.extend( {
    page: async ( { page }, use ) => {
        const delay = Number( process.env.API_DELAY ?? 0 );

        if ( delay ) {
            await page.route( "**/api/**", async ( route ) => {
                await new Promise( ( resolve ) => setTimeout( resolve, delay ) );
                await route.continue();
            } );
        }
        await use( page );
    },
    projectsPage: async ( { page }, use ) => {
        const model = new ProjectsPage( page );
        await use( model );
    },
} );

export { expect };
