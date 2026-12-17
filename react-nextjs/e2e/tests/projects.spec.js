import { test, expect } from "./base/fixtures.js";

test( "renames a project", async ( { projectsPage: $, request } ) => {
    const name = `Kessel Run ${ Date.now() }`;

    await request.post( "/api/v1/projects", { data: { name, env: "test" } } );
    await $.openPage();
    await $.rowLoc( name ).getByRole( "link", { name: "Edit" } ).click();
    await $.nameInputLoc.fill( `${ name } done` );
    await $.submitBtnLoc.click();

    await expect( $.dialogLoc ).toBeHidden();
    await expect( $.rowLoc( `${ name } done` ) ).toBeVisible();
} );
