import ProjectModel from "./Project";

test( "unknown sort column falls back to the default order", async () => {
  const query = jest.fn().mockResolvedValue( [] );

  await new ProjectModel( { query } ).findAll( { sortField: "id` DESC, SLEEP(5) -- " } );

  expect( query ).toHaveBeenLastCalledWith( expect.stringMatching( /ORDER by `id` DESC\s+LIMIT/ ) );
} );
