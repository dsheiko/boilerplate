import { test, expect } from "./base/fixtures.js";

const ENVS = [ "test", "stage", "live" ];

async function createProject( request, name, env ) {
    const res = await request.post( "/api/v1/projects", { data: { name, env } } );
    expect( res.ok() ).toBe( true );
}

// Creates a project in the environment, then 10 newer ones in the other two.
// The table shows the newest first, 10 per page, so without a filter the project is not on page 1
async function createProjectOffPage1( request, env ) {
    const id = Date.now(),
          name = `Death Star ${ id }`,
          otherEnvs = ENVS.filter( item => item !== env ),
          otherNames = [];

    await createProject( request, name, env );
    for ( let i = 0; i < 10; i++ ) {
        otherNames.push( `Tatooine ${ i } ${ id }` );
        await createProject( request, otherNames[ i ], otherEnvs[ i % 2 ] );
    }
    return { name, otherNames };
}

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

for ( const env of ENVS ) {
    test( `shows only ${ env } projects when filtered by ${ env }`, async ( { projectsPage: $, request } ) => {
        const { name } = await createProjectOffPage1( request, env );

        await $.openPage();
        await $.filterByEnv( env );

        // First, because the table is empty while it loads and the next check would pass on that
        await expect( $.rowLoc( name ) ).toBeVisible();
        await expect( $.otherEnvRowsLoc( env ) ).toHaveCount( 0 );
    } );
}

test( "shows all projects again when the environment filter is reset", async ( { projectsPage: $, request } ) => {
    const { name, otherNames } = await createProjectOffPage1( request, "stage" );

    await $.openPage();
    await $.filterByEnv( "stage" );
    await expect( $.rowLoc( name ) ).toBeVisible();

    await $.resetEnvFilter();

    // The last two are the newest test and live projects
    for ( const otherName of otherNames.slice( -2 ) ) {
        await expect( $.rowLoc( otherName ) ).toBeVisible();
    }
} );

test( "keeps the environment filter on the next page", async ( { projectsPage: $, request } ) => {
    const id = Date.now(),
          oldest = `Alderaan ${ id }`;

    // Without the filter page 2 would show the live project too
    await createProject( request, oldest, "stage" );
    await createProject( request, `Millennium Falcon ${ id }`, "live" );
    for ( let i = 0; i < 10; i++ ) {
        await createProject( request, `Death Star ${ i } ${ id }`, "stage" );
    }

    await $.openPage();
    await $.filterByEnv( "stage" );
    await $.pageBtnLoc( 2 ).click();

    await expect( $.rowLoc( oldest ) ).toBeVisible();
    await expect( $.otherEnvRowsLoc( "stage" ) ).toHaveCount( 0 );
} );
