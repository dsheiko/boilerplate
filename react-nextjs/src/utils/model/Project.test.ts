import ProjectModel from "./Project";

// Records the SQL instead of running it
const findAllSql = async ( sortField: string ): Promise<string> => {
  const queries: string[] = [],
        model = new ProjectModel( { query: async ( sql: string ) => {
          queries.push( sql );
          return [];
        } } );

  await model.findAll( { sortField, sortOrder: "ASC", current: 1, pageSize: 10 } );
  return queries.find( sql => sql.startsWith( "SELECT *" ) ) ?? "";
};

test( "DEMO-2055 keeps a crafted sortField out of the SQL", async () => {
  const sql = await findAllSql( "id` ASC, (SELECT SLEEP(5)) -- " );

  expect( sql ).not.toContain( "SLEEP" );
} );

test( "DEMO-2055 shows the newest projects first when sortField is not a column", async () => {
  const sql = await findAllSql( "budget" );

  expect( sql ).toContain( "ORDER by `id` DESC" );
} );
