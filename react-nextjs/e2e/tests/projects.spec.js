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

test( "offers test, stage and live in the Environment filter", { tag: "@DEMO-2048" }, async ( { projectsPage: $ } ) => {
    await $.openPage();
    await expect( $.envFilterBtnLoc ).toBeVisible();
    await $.envFilterBtnLoc.click();

    await expect( $.filterOptionLoc ).toHaveText( [ "test", "stage", "live" ] );
} );

test( "lists only projects of the chosen environment on every page", { tag: "@DEMO-2048" }, async ( { projectsPage: $, request } ) => {
    const name = `Hoth Base ${ Date.now() }`;

    // 11 live ones fill two pages, the newest project is test and comes first without the filter
    for ( let i = 0; i < 11; i++ ) {
        await request.post( "/api/v1/projects", { data: { name: `${ name } live ${ i }`, env: "live" } } );
    }
    await request.post( "/api/v1/projects", { data: { name: `${ name } test`, env: "test" } } );
    await $.openPage();
    await $.filterByEnv( "live" );

    // the table is empty while it loads, wait for the new rows
    await expect( $.rowLoc( `${ name } live 10` ) ).toBeVisible();
    await expect( $.rowLoc( `${ name } test` ) ).toBeHidden();
    await expect( $.envCellLoc.filter( { hasNotText: "live" } ) ).toHaveCount( 0 );

    await $.nextPageBtnLoc.click();

    await expect( $.rowLoc( `${ name } live 0` ) ).toBeVisible();
    await expect( $.envCellLoc.filter( { hasNotText: "live" } ) ).toHaveCount( 0 );
} );

test( "brings all projects back on reset", { tag: "@DEMO-2048" }, async ( { projectsPage: $, request } ) => {
    const name = `Echo Base ${ Date.now() }`;

    await request.post( "/api/v1/projects", { data: { name: `${ name } live`, env: "live" } } );
    await request.post( "/api/v1/projects", { data: { name: `${ name } test`, env: "test" } } );
    await $.openPage();
    await $.filterByEnv( "live" );
    await expect( $.rowLoc( `${ name } live` ) ).toBeVisible();
    await expect( $.rowLoc( `${ name } test` ) ).toBeHidden();

    await $.resetFilter();

    await expect( $.rowLoc( `${ name } test` ) ).toBeVisible();
} );
