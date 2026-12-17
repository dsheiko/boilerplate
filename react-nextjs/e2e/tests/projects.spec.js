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

test( "offers test, stage and live in the Environment filter", { tag: "@DEMO-12" }, async ( { projectsPage: $ } ) => {
    await $.openPage();
    await expect( $.envFilterBtnLoc ).toBeVisible();
    await $.envFilterBtnLoc.click();

    await expect( $.filterOptionLoc ).toHaveText( [ "test", "stage", "live" ] );
} );

test( "lists only projects of the chosen environment on every page", { tag: "@DEMO-12" }, async ( { projectsPage: $, request } ) => {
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

test( "brings all projects back on reset", { tag: "@DEMO-12" }, async ( { projectsPage: $, request } ) => {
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

// the seed is random, so fill up the list until "<name> z" is the only project on its last page
async function leaveOneOnLastPage( request, name, env, filter = null ) {
    const qs = filter ? `?filter=${ encodeURIComponent( JSON.stringify( filter ) ) }` : "";
    const { total } = await ( await request.get( `/api/v1/projects${ qs }` ) ).json();
    // at least one, so the page before always has a project of ours
    const fillers = 10 - total % 10;

    // "Zzz <timestamp>" sorts our projects after the seed and earlier runs, "a" before "z" keeps the lone one last
    for ( let i = 0; i < fillers; i++ ) {
        await request.post( "/api/v1/projects", { data: { name: `${ name } a${ i }`, env } } );
    }
    await request.post( "/api/v1/projects", { data: { name: `${ name } z`, env } } );

    return {
        lastPage: Math.ceil( ( total + fillers + 1 ) / 10 ),
        lastFiller: `${ name } a${ fillers - 1 }`,
    };
}

test( "shows the page before when the only project on the last page is deleted", { tag: "@DEMO-21" }, async ( { projectsPage: $, request } ) => {
    const name = `Zzz ${ Date.now() } Endor`;
    const { lastPage, lastFiller } = await leaveOneOnLastPage( request, name, "test" );

    await $.openPage();
    await $.nameHeaderLoc.click();
    await $.pageBtnLoc( lastPage ).click();
    await $.rowLoc( `${ name } z` ).getByRole( "link", { name: "Delete" } ).click();
    await $.confirmYesBtnLoc.click();

    await expect( $.rowLoc( lastFiller ) ).toBeVisible();
} );

test( "shows the page before when the only project on the last filtered page moves to another environment", { tag: "@DEMO-21" }, async ( { projectsPage: $, request } ) => {
    const name = `Zzz ${ Date.now() } Jakku`;
    const { lastPage, lastFiller } = await leaveOneOnLastPage( request, name, "stage", { env: "stage" } );

    await $.openPage();
    await $.filterByEnv( "stage" );
    await $.nameHeaderLoc.click();
    await $.pageBtnLoc( lastPage ).click();
    await $.rowLoc( `${ name } z` ).getByRole( "link", { name: "Edit" } ).click();
    await $.envSelectLoc.click();
    await $.selectOptionLoc( "live" ).click();
    await $.submitBtnLoc.click();

    await expect( $.dialogLoc ).toBeHidden();
    await expect( $.rowLoc( lastFiller ) ).toBeVisible();
} );
